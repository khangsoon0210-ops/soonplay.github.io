// Today's list (medicine, meals, walks) and the family's weekly report. Plain functions, so they can be tested.
import { B } from '../content/kit.js';
import { GAMES, SKILLS, SCORED, TRIPS } from '../content/index.js';
import { dayKey } from './nudge.js';

export const KINDS = { med: ['💊', B('Medicine', '吃药')], meal: ['🍚', B('Meal', '吃饭')], water: ['💧', B('Drink water', '喝水')], walk: ['🚶', B('Walk', '散步')], doctor: ['🩺', B('Doctor', '看医生')], call: ['📞', B('Phone call', '打电话')], other: ['⭐', B('Something else', '其他')] };
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3), at = d => d.getHours() * 60 + d.getMinutes();

// A task with a date happens once; otherwise on the chosen weekdays, or every day when none is chosen.
export const tasksOn = (tasks, d) => tasks.filter(t => /^\d\d:\d\d$/.test(t.time || '') && (t.date ? t.date === dayKey(d) : !t.days?.length || t.days.includes(d.getDay()))).sort((a, b) => a.time.localeCompare(b.time));
// done · now (due, up to 90 minutes late) · later · missed
export function stateOf(t, done, now) {
  if (done?.[t.id]) return 'done';
  const late = at(now) - mins(t.time);
  return late < 0 ? 'later' : late < 90 ? 'now' : 'missed';
}
// Up to an hour early it can already be ticked, so nobody is told to take it a second time.
export const early = (t, done, now) => { const wait = mins(t.time) - at(now); return !done?.[t.id] && wait > 0 && wait <= 60; };
export const dueNow = (tasks, done, now) => tasksOn(tasks, now).filter(t => stateOf(t, done, now) === 'now');

export function week(sessions, tasks, doneOf, now, n = 7) {
  const from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - n + 1);
  const ss = sessions.filter(s => s.start >= from.getTime() && s.items?.some(i => i.r !== 'read')), items = ss.flatMap(s => s.items), scored = items.filter(i => SCORED.includes(i.r));
  const skills = Object.keys(SKILLS).map(k => { const it = scored.filter(i => GAMES[i.g]?.skill === k); return { k, n: it.length, ok: it.filter(i => i.r === 'first').length }; }).filter(x => x.n);
  let due = 0, did = 0, medDue = 0, medDid = 0;
  for (let i = 0; i < n; i++) { const d = new Date(from); d.setDate(d.getDate() + i); const done = doneOf(dayKey(d)) || {}, today = dayKey(d) === dayKey(now);
    for (const t of tasksOn(tasks, d)) { if (t.made && t.made > d.getTime() + 864e5) continue; const st = done[t.id] ? 'done' : today ? stateOf(t, done, now) : 'missed'; if (st === 'later' || st === 'now') continue; due++; if (st === 'done') did++; if (t.kind === 'med') { medDue++; if (st === 'done') medDid++; } } }
  return { days: new Set(ss.map(s => dayKey(new Date(s.start)))).size, of: n, trips: ss.filter(s => s.finished).length, minutes: Math.round(items.reduce((a, i) => a + (i.ms || 0), 0) / 60000), scored: scored.length, alone: scored.filter(i => i.r === 'first').length, skills, moods: ss.map(s => s.mood).filter(Boolean), due, did, medDue, medDid, said: items.filter(i => i.r === 'shared' && i.text).slice(-3), last: ss.at(-1)?.trip };
}
// Month by month, for a doctor: newest first, only months with something in them.
export function months(sessions, tasks, doneOf, now, n = 6) {
  return [...Array(n)].map((_, i) => {
    const last = i ? new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59) : now;
    return { y: last.getFullYear(), m: last.getMonth(), ...week(sessions.filter(s => s.start <= +last), tasks, doneOf, last, last.getDate()) };
  }).filter(w => w.days || w.medDid);
}
export function report(w, name, lang) {
  const zh = lang === 'zh', L = (a, b) => zh ? b : a, T = b => b[lang], pc = (a, b) => `${Math.round(a / b * 100)}%`, out = [L(`${name}'s week with Tea time`, `${name}这周的喝茶时间`), ''];
  out.push(L(`Played on ${w.days} of ${w.of} days, ${w.minutes} minutes in all.`, `${w.of}天里玩了${w.days}天，一共${w.minutes}分钟。`));
  if (w.scored) out.push(L(`Answered ${pc(w.alone, w.scored)} without help (${w.alone} of ${w.scored}).`, `自己答对${pc(w.alone, w.scored)}（${w.scored}题里${w.alone}题）。`));
  const s = w.skills.filter(x => x.n >= 3).sort((a, b) => b.ok / b.n - a.ok / a.n);
  if (s.length > 1) out.push(L(`Strongest: ${T(SKILLS[s[0].k])}. Needed most help: ${T(SKILLS[s.at(-1).k])}.`, `最拿手：${T(SKILLS[s[0].k])}。最需要帮忙：${T(SKILLS[s.at(-1).k])}。`));
  if (w.moods.length) { const c = k => w.moods.filter(m => m === k).length; out.push(L(`Mood after playing: good ${c(3)}, so-so ${c(2)}, low ${c(1)}.`, `玩后的心情：好${c(3)}次，一般${c(2)}次，不太好${c(1)}次。`)); }
  if (w.medDue) out.push(L(`Medicine ticked off: ${w.medDid} of ${w.medDue}.`, `吃药打勾：${w.medDue}次里${w.medDid}次。`));
  if (w.said.length) out.push('', L('Things said over tea:', '喝茶时说的话：'), ...w.said.map(i => `· ${T(i.q)} ${T(i.text)}`));
  out.push('', L('This is a play record, not a medical test.', '这是游戏记录，不是医学检查。'));
  return out.join('\n');
}
export function monthsReport(ms, name, lang) {
  const zh = lang === 'zh', L = (a, b) => zh ? b : a, when = w => L(new Date(w.y, w.m, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), `${w.y}年${w.m + 1}月`);
  return [L(`${name}: month by month with Tea time`, `${name}：每个月的喝茶时间`), '', ...ms.map(w => [L(`${when(w)}: played on ${w.days} days`, `${when(w)}：玩了${w.days}天`), w.scored ? L(`answered ${Math.round(w.alone / w.scored * 100)}% without help (${w.alone} of ${w.scored})`, `自己答对${Math.round(w.alone / w.scored * 100)}%（${w.scored}题里${w.alone}题）`) : '', w.medDue ? L(`medicine ticked off ${w.medDid} of ${w.medDue}`, `吃药打勾：${w.medDue}次里${w.medDid}次`) : ''].filter(Boolean).join(L('; ', '；')) + L('.', '。')), '', L('This is a play record, not a medical test. Questions get harder after good days.', '这是游戏记录，不是医学检查。答得好，题目会变难。')].join('\n');
}
// The newest message from the family that has not been answered yet, for a week.
export const freshNote = (notes, now) => notes.filter(n => !n.heart && now - n.at < 7 * 864e5 && (n.text || n.photo)).sort((a, b) => b.at - a.at)[0];
// Finished journeys, newest first: the postcard album.
export const postcards = sessions => sessions.filter(s => s.finished && TRIPS[s.trip]).sort((a, b) => b.start - a.start).map(s => { const c = (s.items || []).filter(i => i.r === 'shared' && i.text).at(-1); return { id: s.id, trip: s.trip, at: s.start, q: c?.q, text: c?.text, mood: s.mood }; });
