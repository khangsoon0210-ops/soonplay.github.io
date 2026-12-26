// The family's side: did they play, how did it go, reminders, family facts, and the games themselves.
// P holds the right words for this person: he/she/they/you, 他/她/TA/你.
import { $, $$, esc, L, T, lang, setLang, icon, telHref, face, enter } from './ui.js';
import * as S from './store.js';
import * as N from './nudge.js';
import { GAMES, SKILLS, TRIPS, SCORED, tryOne } from '../content/index.js';
import { pronoun, LOVES, WORK, WHO } from '../content/who.js';
import { play } from './player.js';
import { hush, wake } from './sound.js';
import { mood, wear, art } from './art.js';
import { KINDS, tasksOn, stateOf, week, report, months, monthsReport } from './daily.js';
import { canRecord, recording, voice, playVoice, startRecord, stopRecord } from './voice.js';
import { unlock } from './pin.js';
import { panel, bind } from './linkui.js';
import { link, role } from './link.js';
import { native, onPhone, share, canSave, saveFile } from './phone.js';
import { careVoice, careRing, hearIt, bindCare } from './care.js';
import { BOARDS, boardPic } from './board.js';
import { ready as online, allowed, forget } from './online.js';
import { pics } from '../content/picture.js';
import { feedbackButton, bindFeedback } from './feedback.js';
import { askAgain, bindAgain, policyButton, bindPolicy } from './privacy.js';
import { RELATIONS, PETS } from '../content/memory.js';
import { MONTHS } from '../content/daily.js';

const TABS = [['today', 'today', 'Today', '今天'], ['remind', 'bell', 'Plan', '安排'], ['facts', 'people', 'Family', '家人'], ['games', 'film', 'Games', '游戏'], ['setup', 'gear', 'Set up', '设置']];
const STEPS = () => [
  [L('Soft banner', '轻轻提醒'), L('A small message and one quiet chime.', '一条小消息，一声轻响。')], [L('Your photo and message', '你的照片和留言'), voice() ? L('Your recorded voice.', '播放你录的声音。') : L('Your words, read aloud.', `把你写的话念给${P.ta}听。`)],
  [L('Full-screen ring', '全屏响铃'), L('Rings for 30 seconds. "Later" brings it back once.', '响 30 秒。按"等一下"，过一会再响一次。')], [L(`You call ${P.him}`, `你打给${P.ta}`), L('This screen tells you it is time to phone.', `这里会提醒你打电话给${P.ta}。`)],
  [L('Stay-here time', '专注时间'), L(`Fills ${P.his} screen until one easy question is done, or the time runs out. Calls always work.`, `占满${P.ta}的画面，答完一题或时间到就结束。随时可以打电话。`)]];
let host, tab, off, offPhone, timer, dirty = false, videoOpen = null, P = pronoun(), stopTry = null;
const name = () => T(S.settings().call), clock = t => new Date(t).toLocaleTimeString(lang() === 'zh' ? 'zh-CN' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
const cap = x => x[0].toUpperCase() + x.slice(1), me = () => S.settings().who === 'me';
const typing = () => host.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);

export function mountFamily(el, t) {
  host = el; host.className = 'fam-side'; tab = TABS.some(x => x[0] === t) ? t : 'today'; stopTry = null; draw(); scrollTo(0, 0); enter(host);
  const again = () => { if (typing()) dirty = true; else draw(); }; off = S.onChange(again); offPhone = onPhone(again); host.onfocusout = () => setTimeout(() => { if (dirty && !typing()) { dirty = false; draw(); } }, 50);
  timer = setInterval(() => { if (tab === 'today' && !typing()) draw(); }, 30000);
  return () => { off(); offPhone(); clearInterval(timer); stopTry?.(); hush(); };
}
function draw() {
  if (stopTry) return; P = pronoun(S.settings().who);
  const y = scrollY, foc = document.activeElement?.id, w = warn();
  host.innerHTML = `<header class="top"><div class="wrap"><b>${face(WHO[S.settings().who]?.g || 'n', S.settings().who)} ${me() ? L('Tea time', '喝茶时间') : esc(name())}</b><span class="grow"></span><button class="ghost" id="lang">${L('中文', 'English')}</button>${link.on && role() === 'family' ? '' : `<a class="play" href="#tea">${icon('cup')} ${L('Game side', '游戏画面')}</a>`}</div>
    </header><nav class="tabs">${TABS.map(([k, i, en, zh]) => `<a href="#family-${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(i)}<span>${L(en, zh)}</span></a>`).join('')}</nav>
    ${w.includes('calm') ? '' : w}<div class="wrap page">${({ today: pToday, remind: pRemind, facts: pFacts, games: pGames, setup: pSetup })[tab]()}<div class="fbrow">${feedbackButton()}</div>${w.includes('calm') ? w : ''}</div>`;
  $('#lang').onclick = () => { setLang(lang() === 'zh' ? 'en' : 'zh'); draw(); };
  ({ today: bToday, remind: bRemind, facts: bFacts, games: bGames, setup: bSetup })[tab](); bindCare(); bindPolicy(); bindAgain(); bindFeedback();
  if (foc) document.getElementById(foc)?.focus({ preventScroll: true }); scrollTo(0, y);
}
const warn = () => {
  const m = { full: L('Storage is full, so new changes are not saved. Remove some photos or videos.', '空间满了，新的修改没有存到。请删掉一些照片或影片。'), save: S.store.shared ? L('The last change was not saved. Check the connection and try again.', '刚才的修改没有保存，请检查网络再试。') : L('The last change was not saved. Close the app and open it again.', '刚才的修改没有存到，请关掉应用再打开。'), lost: L('The connection was lost. Reopen the page.', '连接断了，请重新打开。'), slow: L('Cannot reach the saved data yet.', '暂时连不上资料。'), storage: L('This browser is blocking saved data.', '这个浏览器不让保存资料。') }[S.store.error];
  return m ? `<p class="warn">${m}</p>` : S.store.shared || link.on && link.state === 'ok' ? '' : link.on ? `<p class="warn soft">${L('No connection right now. Changes will be sent later.', '暂时没有网络，修改会稍后发送。')}</p>` : `<p class="warn soft calm">${L('Everything is saved on this phone only.', '资料只存在这台手机。')}</p>`;
};

// ---- Today ----
const dayOf = t => N.dayKey(new Date(t));
function days(n = 14) {
  const all = S.sessions(); return [...Array(n)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); const k = N.dayKey(d), it = all.filter(s => dayOf(s.start) === k).flatMap(s => s.items || []);
    return { d, k, first: it.filter(x => x.r === 'first').length, hint: it.filter(x => x.r === 'hint').length, together: it.filter(x => x.r === 'together').length, skip: it.filter(x => x.r === 'skip').length, n: it.filter(x => x.r !== 'read').length, ms: it.reduce((a, x) => a + (x.ms || 0), 0) }; });
}
function pToday() {
  const D = days(), t = D.at(-1), s = S.settings(), nn = S.get('app/nudge'), n = N.stale(nn, Date.now(), s) ? { ...nn, status: 'ended', endedAt: nn.stepAt } : nn, live = n?.status === 'active', seen = S.get('app/presence')?.openedAt, mins = Math.max(1, Math.round(t.ms / 60000)), ans = t.first + t.hint + t.together, who = me() ? L('you', '你') : esc(name());
  const last = S.sessions().filter(x => x.items?.some(i => i.r !== 'read')).at(-1), max = Math.max(4, ...D.map(d => d.first + d.hint + d.together)), played = D.filter(d => d.n).length;
  const by = Object.keys(SKILLS).map(g => { const it = S.sessions().filter(x => x.start > Date.now() - 14 * 864e5).flatMap(x => x.items || []).filter(i => GAMES[i.g]?.skill === g && SCORED.includes(i.r)); return { g, n: it.length, ok: it.filter(i => i.r === 'first').length }; }).filter(x => x.n).sort((a, b) => b.ok / b.n - a.ok / a.n);
  const talk = S.sessions().flatMap(x => (x.items || []).filter(i => i.r === 'shared' && i.q).map(i => ({ ...i, at: x.last }))).slice(-4).reverse();
  const tables = Object.keys(BOARDS).filter(k => S.sessions().some(x => dayOf(x.start) === t.k && x.items?.some(i => i.g === k))).map(k => BOARDS[k]() + (S.sessions().some(x => dayOf(x.start) === t.k && x.items?.some(i => i.g === k && i.p)) ? L(' with a person', '（跟真人）') : ''));
  const trip = TRIPS[S.sessions().filter(x => dayOf(x.start) === t.k && x.items?.length).at(-1)?.trip];
  const notes = S.list('notes').sort((a, b) => b.at - a.at).slice(0, 4), tasks = tasksOn(S.list('tasks'), new Date()), done = S.get('done/' + t.k) || {}, moods = S.sessions().filter(x => x.mood && x.start > Date.now() - 14 * 864e5).slice(-10);
  return `${askAgain()}<section class="hero ${t.n ? 'yes' : ''}"><div class="who2">${face(WHO[s.who]?.g || 'n', s.who)}<div class="wk" role="img" aria-label="${L(`Played on ${D.slice(-7).filter(d => d.n).length} of the last 7 days`, `最近7天玩了${D.slice(-7).filter(d => d.n).length}天`)}">${D.slice(-7).map(d => `<span class="${d.n ? 'on' : ''}">${icon('cup')}<small>${d.d.toLocaleDateString(lang() === 'zh' ? 'zh-CN' : 'en-GB', { weekday: 'narrow' })}</small></span>`).join('')}</div></div><div><h1>${t.n ? L(`${cap(who)} played today`, `${who}今天玩过了`) : L(`${cap(who)} ${P.has} not played yet today`, `${who}今天还没玩`)}</h1>
    <p>${t.n ? (ans ? L(`${mins} min. ${t.first} of ${ans} answered on ${P.his} own, ${t.hint + t.together} with help.`, `${mins} 分钟。${ans} 题里，自己答对 ${t.first} 题，有提示 ${t.hint + t.together} 题。`) : L(`${mins} min.`, `${mins} 分钟。`)) : last ? L(`Last time: ${new Date(last.last).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}, ${clock(last.last)}.`, `上次：${new Date(last.last).toLocaleDateString('zh-CN', { weekday: 'long', day: 'numeric', month: 'long' })} ${clock(last.last)}。`) : L('Nothing recorded yet.', '还没有记录。')}
    ${tables.length ? L(`Played today: ${tables.join(', ')}.`, `今天下了：${tables.join('、')}。`) : ''}
    ${trip ? L(`Today's outing: ${trip.name.en}.`, `今天玩的是：${trip.name.zh}。`) : ''}
    ${seen ? L(`${P.He} last opened the app at ${clock(seen)}${dayOf(seen) === N.dayKey(new Date()) ? '' : ' on ' + new Date(seen).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`, `${P.ta}最近一次打开：${dayOf(seen) === N.dayKey(new Date()) ? '今天' : new Date(seen).toLocaleDateString('zh-CN', { day: 'numeric', month: 'long' })} ${clock(seen)}。`) : ''}</p></div>
    ${live ? '' : `<button class="main" id="remind">${icon('bell')} ${L(`Remind ${P.him} now`, `现在提醒${P.ta}`)}</button>`}</section>
  ${careVoice()}${careRing()}
  ${n && (live || Date.now() - (n.endedAt || 0) < 36e5) ? `<section class="live ${n.step === 4 && live ? 'act' : ''}"><h2>${live ? (n.step === 4 ? L(`Time to call ${P.him}`, `该打给${P.ta}了`) : L(`Reminding ${P.him} now`, `正在提醒${P.ta}`)) : n.status === 'done' ? L(`The reminder worked: ${P.he} played`, `提醒有效，${P.ta}玩了`) : n.status === 'ended' ? L(`The reminder finished. ${P.He} did not play this time.`, `提醒结束了，这次${P.ta}没有玩。`) : L('Reminder stopped', '提醒已停止')}</h2>
    <ol class="ladder">${STEPS().slice(0, s.maxStep).map(([a], i) => { const l = n.log.find(x => x.step === i + 1); return `<li class="${l ? 'on' : ''} ${live && n.step === i + 1 ? 'now' : ''}"><b>${i + 1}</b><span>${a}</span><small>${l ? clock(l.at) : ''}</small></li>`; }).join('')}</ol>
    ${n.snoozed && live ? `<p>${L(`${P.He} tapped "Later" at`, `${P.ta}按了"等一下":`)} ${clock(n.snoozed)}</p>` : ''}
    ${live ? `<div class="row">${n.step === 4 && s.phone ? `<a class="main" href="${esc(telHref(s.phone))}">${icon('phone')} ${L('Call', '打给')} ${esc(s.phone)}</a>` : ''}${n.step < s.maxStep ? `<button class="second" id="up">${L('Next step now', '马上进入下一步')}</button>` : ''}<button class="second" id="halt">${L('Stop reminding', '停止提醒')}</button></div><p class="small">${L('The reminder shows on this phone while the game side is open.', '打开游戏画面时，提醒会出现在这台手机上。')}</p>` : ''}</section>` : ''}
  ${me() ? '' : `<section class="send"><h2>${L(`Send something to ${esc(name())}`, `发给${esc(name())}`)}</h2><p>${L('A photo or a few words. It appears large on the home screen, and is read aloud.', '一张照片，或一句话。会大大地显示在主页，还会念出来。')}</p>
    <div class="row"><label class="grow" for="nt"><span class="vh">${L('Message', '留言')}</span><input id="nt" maxlength="120" value="${esc(draft.text)}" placeholder="${L('The little one says hello!', '宝宝说：想你了！')}"></label></div><div class="row">${draft.photo ? `<img class="thumb" src="${S.safeSrc(draft.photo)}" alt="">` : ''}${upload('np', draft.photo ? L('Change photo', '换照片') : L('Add a photo', '加照片'), 'image/*')}<button class="main" id="nsend">${L('Send', '发送')}</button></div>
    ${notes.length ? `<ul class="sent">${notes.map(n => `<li>${S.safeSrc(n.photo) ? `<img src="${S.safeSrc(n.photo)}" alt="">` : ''}<span>${esc(n.text || L('Photo', '照片'))}</span><em class="${n.heart ? 'h' : ''}">${n.heart ? `${icon('heart')} ${clock(n.heart)}` : L('Not answered yet', '还没回')}</em><button class="ghost del" data-nd="${n.id}" aria-label="${L('Remove', '删除')}">${icon('close')}</button></li>`).join('')}</ul>` : ''}</section>`}
  ${tasks.length ? `<section><h2>${L("Today's list", '今天的事')}</h2><ul class="ticks">${tasks.map(x => { const st = stateOf(x, done, new Date()); return `<li class="${st}">${art(x.kind)}<b>${esc(x.name || T((KINDS[x.kind] || KINDS.other)[1]))}</b><span>${esc(x.time)}</span><em>${st === 'done' ? `${icon('check')} ${clock(done[x.id])}` : st === 'later' ? L('Later', '还没到') : st === 'now' ? L('Waiting', '等待中') : L('Not ticked', '没打勾')}</em></li>`; }).join('')}</ul></section>` : ''}
  <section><h2>${played ? L(`${P.He} played on ${played} of the last 14 days`, `最近 14 天，${P.ta}玩了 ${played} 天`) : L(`${P.His} first two weeks will show here`, '头两个星期的情况会显示在这里')}</h2>
    <div class="legend"><span><i class="c1"></i>${L(`On ${P.his} own`, '自己答对')}</span><span><i class="c2"></i>${L('After a hint', '提示后答对')}</span><span><i class="c3"></i>${L('Together', '一起完成')}</span></div>
    <div class="chart" role="group" aria-label="${L('Answers per day', '每天答题数')}"><div class="ax"><span>${max}</span><span>0</span></div>${D.map((d, i) => { const lab = d.d.toLocaleDateString(lang() === 'zh' ? 'zh-CN' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), tip = d.n ? L(`${d.first} on ${P.his} own, ${d.hint} after a hint, ${d.together} together`, `自己 ${d.first}，提示 ${d.hint}，一起 ${d.together}`) : L('Did not play', '没有玩');
      return `<button class="col" data-tip="${esc(lab)}: ${tip}" aria-label="${esc(lab)}: ${tip}"><span class="bar">${[['c3', d.together], ['c2', d.hint], ['c1', d.first]].filter(x => x[1]).map(([c, v]) => `<i class="${c}" style="height:${v / max * 100}%"></i>`).join('')}</span><small class="${i % 2 ? '' : 'alt'}">${d.d.getDate()}</small></button>`; }).join('')}</div><p class="tip" id="tip" aria-live="polite">${L('Tap a day to see the numbers.', '按某一天看数字。')}</p>
    ${played ? `<details><summary>${L('Show as a table', '用表格看')}</summary><div class="scroll"><table><tr><th>${L('Day', '日期')}</th><th>${L(`On ${P.his} own`, '自己')}</th><th>${L('Hint', '提示')}</th><th>${L('Together', '一起')}</th></tr>${D.filter(d => d.n).map(d => `<tr><td>${d.d.getDate()}/${d.d.getMonth() + 1}</td><td>${d.first}</td><td>${d.hint}</td><td>${d.together}</td></tr>`).join('')}</table></div></details>` : ''}</section>
  ${by.length ? `<section><h2>${L(`Answered on ${P.his} own, by skill`, '各种能力，自己答对的比例')}</h2><div class="rows">${by.map(b => `<div><span>${esc(T(SKILLS[b.g]))}</span><span class="track"><i style="width:${b.ok / b.n * 100}%"></i></span><b>${b.ok}/${b.n}</b></div>`).join('')}</div><p class="small">${L('This is a play record, not a medical test. Questions get harder after good days, so a dip can be normal. If you see a real change in daily life, tell a doctor.', `这只是游戏记录，不是医学检查。${P.ta}答得好，题目会变难，所以偶尔下降很正常。如果日常生活有明显变化，请告诉医生。`)}</p></section>` : ''}
  ${moods.length ? `<section><h2>${L('Mood after playing', '玩完的心情')}</h2><div class="moodrow">${moods.map(x => `<span>${mood([1, 2, 3].includes(x.mood) ? x.mood : 2)}<small>${new Date(x.start).getDate()}/${new Date(x.start).getMonth() + 1}</small></span>`).join('')}</div></section>` : ''}
  ${talk.length ? `<section><h2>${L('Something to talk about', '可以聊的话题')}</h2><ul class="talk">${talk.map(i => `<li><span>${esc(T(i.q))}</span><b>${pics(esc(T(i.text)))}</b></li>`).join('')}</ul></section>` : ''}
  ${last ? `<section class="rep"><h2>${L('Weekly report', '每周报告')}</h2><p>${L('Send it to brothers, sisters or the doctor.', '可以发给兄弟姐妹，或者给医生看。')}</p><pre id="rep">${esc(repText())}</pre><button class="main" id="share">${icon('share')} ${native ? L('Send', '发送') : L('Copy', '复制')}</button></section>` : ''}${pMonths()}`;
}
const half = () => months(S.sessions(), S.list('tasks'), d => S.get('done/' + d), new Date());
function pMonths() {
  const ms = half(); if (!ms.length) return ''; const pc = w => w.scored ? `${Math.round(w.alone / w.scored * 100)}%` : '—';
  return `<section class="rep"><h2>${L('The last six months', '最近半年')}</h2><p>${L('For a doctor: slow changes show better by the month than by the day.', '给医生看：慢慢的变化，按月看比按天看清楚。')}</p><div class="scroll"><table><tr><th>${L('Month', '月份')}</th><th>${L('Days played', '玩了几天')}</th><th>${L(`On ${P.his} own`, '自己答对')}</th><th>${L('Medicine ticked', '吃药打勾')}</th></tr>${ms.map(w => `<tr><td style="white-space:nowrap">${L(`${MONTHS[w.m].en.slice(0, 3)} ${w.y}`, `${w.y}年${w.m + 1}月`)}</td><td>${w.days}</td><td>${pc(w)}</td><td>${w.medDue ? `${w.medDid}/${w.medDue}` : '—'}</td></tr>`).join('')}</table></div><button class="second" id="share6">${icon('share')} ${native ? L('Send', '发送') : L('Copy', '复制')}</button></section>`;
}
const sender = () => S.settings().callName || L('Your family', '家人');
const repText = () => report(week(S.sessions(), S.list('tasks'), d => S.get('done/' + d), new Date()), me() ? L('My', '我') : name(), lang());
let draft = { text: '', photo: '' };
function bToday() {
  if ($('#nsend')) {
    $('#nt').oninput = e => { draft.text = e.target.value; }; upl('np', S.savePhoto, src => { draft.photo = src; document.activeElement?.blur(); draw(); });
    $('#nsend').onclick = () => { if (!draft.text.trim() && !draft.photo) return $('#nt').focus(); const n = { text: draft.text.trim(), photo: draft.photo, by: sender(), at: Date.now() }; draft = { text: '', photo: '' }; S.put('notes/' + S.newId(), n); };
    $$('[data-nd]').forEach(b => b.onclick = () => S.del('notes/' + b.dataset.nd));
  }
  for (const [id, text] of [['#share', repText], ['#share6', () => monthsReport(half(), me() ? L('Me', '我') : name(), lang())]]) if ($(id)) $(id).onclick = async e => { const b = e.currentTarget, x = await share(text()); if (x !== 'shared') b.textContent = x === 'copied' ? L('Copied', '已复制') : L('Copying is not allowed here', '这里不能复制'); };
  const go = f => () => S.put('app/nudge', f(S.get('app/nudge'), Date.now(), S.settings()));
  if ($('#remind')) $('#remind').onclick = () => S.put('app/nudge', N.start(S.get('app/nudge'), Date.now(), 'family'));
  if ($('#up')) $('#up').onclick = go(N.next); if ($('#halt')) $('#halt').onclick = go((n, t) => N.stop(n, t));
  $$('.col').forEach(c => { c.onpointerenter = c.onfocus = c.onclick = () => { $('#tip').textContent = c.dataset.tip; }; });
}

// ---- form helpers: every field saves by itself ----
const field = (id, label, val, attr = '') => `<label for="${id}"><span>${label}</span><input id="${id}" value="${esc(val)}" ${attr}></label>`;
const select = (id, label, val, opts) => `<label for="${id}"><span>${label}</span><select id="${id}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const on = (id, f) => { const e = document.getElementById(id); if (e) e.onchange = () => f(e.type === 'checkbox' ? e.checked : e.value.trim(), e); };

// ---- Reminders ----
const WD = () => lang() === 'zh' ? ['日', '一', '二', '三', '四', '五', '六'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
function pTasks() {
  const ts = S.list('tasks').sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  return `<h1>${L('Medicine and daily tasks', '吃药和每天的事')}</h1><p class="intro">${L('These show on the home screen when it is time, and can be ticked off. You see what was done.', '时间到了会出现在主页，做完可以打勾，你这里看得到。')}</p>
  ${careRing()}
  <div class="row">${Object.entries(KINDS).map(([k, [e, t]]) => `<button class="second chip" data-add="${k}">${art(k)} ${T(t)}</button>`).join('')}</div>
  <div class="tasks">${ts.map(t => `<article>${art(t.kind)}${field('tn-' + t.id, L('What', '做什么'), t.name || '', `placeholder="${esc(T((KINDS[t.kind] || KINDS.other)[1]))}" maxlength="40"`)}${field('tt-' + t.id, L('Time', '时间'), t.time || '', 'type="time"')}
    <div class="wd" role="group" aria-label="${L('Days', '星期')}">${WD().map((d, i) => `<button data-wd="${t.id}:${i}" aria-pressed="${!t.date && (!t.days?.length || t.days.includes(i))}">${d}</button>`).join('')}</div>${field('td-' + t.id, L('Only on this date', '只在这一天'), t.date || '', 'type="date"')}<button class="ghost del" id="tr-${t.id}">${L('Remove', '删除')}</button></article>`).join('')}</div>
  <p class="small">${L('A tick means the button was pressed, not that the medicine was swallowed. For important medicine, please check in person or by phone.', '打勾只代表按了按钮，不代表真的吃了药。重要的药，请当面或打电话确认。')}</p>`;
}
function bTasks() {
  $$('[data-add]').forEach(b => b.onclick = () => { const id = S.newId(), k = b.dataset.add; S.put('tasks/' + id, { kind: k, name: '', time: { med: '08:00', meal: '12:00', water: '15:00', walk: '17:00' }[k] || '10:00', days: [], date: '', made: Date.now() }); document.getElementById('tn-' + id)?.focus(); });
  const set = (i, x) => { const { id, ...cur } = S.list('tasks').find(t => t.id === i) || {}; if (id) S.put('tasks/' + i, { ...cur, ...x }); };
  for (const t of S.list('tasks')) { on('tn-' + t.id, v => set(t.id, { name: v })); on('tt-' + t.id, v => set(t.id, { time: v })); on('td-' + t.id, v => set(t.id, { date: v })); const d = document.getElementById('tr-' + t.id); if (d) d.onclick = () => { if (d.dataset.sure) S.del('tasks/' + t.id); else { d.dataset.sure = 1; d.textContent = L('Tap again to remove', '再按一次就删除'); } }; }
  $$('[data-wd]').forEach(b => b.onclick = () => { const [i, w] = b.dataset.wd.split(':'), t = S.list('tasks').find(x => x.id === i), all = [0, 1, 2, 3, 4, 5, 6]; if (!t) return; const cur = t.days?.length ? t.days : all, nx = cur.includes(+w) ? cur.filter(x => x !== +w) : [...cur, +w].sort(); if (nx.length) set(i, { date: '', days: nx.length === 7 ? [] : nx }); });
}
function pRemind() {
  const s = S.settings(), safe = s.callPhone && s.emergency;
  return `${pTasks()}<h2 class="big2">${L('Reminders to play', '提醒玩游戏')}</h2><p class="intro">${L(`It moves up one step only if ${P.he} ${P.has} not played. It always stops the moment a game starts.`, `${P.ta}没有玩，才会进入下一步。一开始玩，提醒马上停。`)}</p>
  <fieldset class="steps5">${STEPS().map(([a, b], i) => `<label class="${s.maxStep === i + 1 ? 'pick' : ''} ${i < s.maxStep ? 'in' : ''}"><input type="radio" name="max" value="${i + 1}" ${s.maxStep === i + 1 ? 'checked' : ''} ${i === 4 && !safe ? 'disabled' : ''}><b>${i + 1}</b><span><strong>${a}</strong>${b}${i === 4 && !safe ? `<em>${L('First add a family number and an emergency number in Set up.', '请先在"设置"里填好家人电话和紧急电话。')}</em>` : ''}</span></label>`).join('')}</fieldset>
  <p class="small">${native ? L('When the app is closed, steps 1 to 3 ring as phone notifications. Steps 4 and 5 need the app open. The phone itself is never locked.', '应用关着时，第 1 到 3 步会用手机通知来响。第 4、5 步要打开应用。手机本身不会锁住。') : L('Here, reminders show only while the page is open. The Android app can ring when closed.', '网页要开着，提醒才会出现。安卓应用关着也能响。')}</p>
  <section><h2>${L('When', '时间')}</h2><div class="grid">${[0, 1, 2].map(i => field('time' + i, L(`Time ${i + 1}`, `时间 ${i + 1}`), s.times[i] || '', 'type="time"')).join('')}
  ${select('gap', L('Wait between steps', '每一步间隔'), s.gapMin, [[.5, L('30 seconds (to try it out)', '30 秒(试试看)')], [5, L('5 minutes', '5 分钟')], [10, L('10 minutes', '10 分钟')], [20, L('20 minutes', '20 分钟')], [30, L('30 minutes', '30 分钟')]])}${select('stay', L('Longest stay-here time', '专注时间最长'), s.stayMin, [[1, L('1 minute', '1 分钟')], [3, L('3 minutes', '3 分钟')], [5, L('5 minutes', '5 分钟')]])}</div>
  </section><section><h2>${L('What the reminder says', '提醒要说的话')}</h2><p>${L('Asking for help often works better than saying "go and play".', `请${P.ta}帮忙，通常比叫${P.ta}去玩更有用。`)}</p><div class="grid two">${field('msgzh', '中文', s.msg.zh)}${field('msgen', 'English', s.msg.en)}</div>
  </section><section><h2>${L('Or say it in your own voice', '或者，用你自己的声音说')}</h2><p>${L('A voice they love works better than any alarm. Up to 15 seconds.', '熟悉的声音，比什么铃声都管用。最长 15 秒。')}</p>
  <div class="row">${canRecord() ? `<button class="${recording() ? 'main' : 'second'}" id="rec">${recording() ? L('Recording… tap to stop', '录音中……按一下停止') : voice() ? L('Record again', '重新录') : L('Record', '开始录音')}</button>` : `<span class="small">${L('Recording works in the Android app.', '录音功能请用安卓应用。')}</span>`}${voice() && !recording() ? `<button class="second" id="hear">${icon('sound')} ${L('Listen', '听一听')}</button><button class="ghost del" id="novoice">${L('Remove', '删除')}</button>` : ''}<span id="recm" role="status"></span></div>
  <div class="photoline">${S.safeSrc(s.facePhoto) ? `<img src="${S.safeSrc(s.facePhoto)}" alt="">` : ''}${upload('face', s.facePhoto ? L('Change photo', '换照片') : L('Add your photo', '加你的照片'), 'image/*')}</div></section>`;
}
const upload = (id, text, accept) => S.canUpload() ? `<label class="second file" for="${id}">${text}<input id="${id}" type="file" accept="${accept}"></label>` : `<span class="small">${L('Photos and videos can be added by the page owner only.', '只有页面主人可以上传照片和影片。')}</span>`;
const upl = (id, save, then) => { const e = document.getElementById(id); if (e) e.onchange = async () => { const f = e.files[0]; if (!f) return; const l = e.closest('.file'); l.firstChild.textContent = L('Saving…', '保存中……'); try { then(await save(f), f); } catch (x) { l.firstChild.textContent = L('That did not work. Try another file.', '没有成功，请换一个文件。') + (x?.message && S.store.shared ? ` (${x.message})` : ''); } }; };
function bRemind() {
  bTasks(); const say = t => { if ($('#recm')) $('#recm').textContent = t; };
  if ($('#rec')) $('#rec').onclick = async () => { if (recording()) return stopRecord(); try { await startRecord(ok => { draw(); say(ok ? L('Saved.', '录好了。') : L('That did not work. Please try again.', '没有录成功，请再试一次。')); }); draw(); } catch { say(L('The microphone is not allowed. Allow it in the phone settings.', '麦克风没有打开，请到手机设置里允许。')); } };
  if ($('#hear')) $('#hear').onclick = playVoice; if ($('#novoice')) $('#novoice').onclick = () => S.del('app/voice');
  const save = S.saveSettings; $$('[name=max]').forEach(r => r.onchange = () => { document.activeElement.blur(); save({ maxStep: +r.value }); });
  const times = () => save({ times: [0, 1, 2].map(i => $('#time' + i).value).filter(Boolean).sort() }); [0, 1, 2].forEach(i => on('time' + i, times));
  on('gap', v => save({ gapMin: +v })); on('stay', v => save({ stayMin: +v })); on('msgzh', v => save({ msgOwn: true, msg: { ...S.settings().msg, zh: v } })); on('msgen', v => save({ msgOwn: true, msg: { ...S.settings().msg, en: v } }));
  upl('face', S.savePhoto, src => save({ facePhoto: src }));
}

// ---- Family facts ----
const SAMPLE = [{ kind: 'person', name: '小美', relation: 'daughter', month: 5, day: 12, year: 1992, phone: '555-0123' }, { kind: 'person', name: '阿杰', relation: 'son', month: 9, day: 3, year: 1995, phone: '555-0188' }, { kind: 'person', name: '乐乐', relation: 'grandson', month: 1, day: 20, year: 2019 }, { kind: 'pet', name: '来福', relation: 'dog', month: 8, year: 2017 }];
function pFacts() {
  const ps = S.people(), sample = ps.some(p => p.sample);
  return `<h1>${L('Family and pets', '最亲的人和宠物')}</h1><p class="intro">${L('Fill in what you know; leave the rest blank. The app only asks about what is here. Leave out anyone who would be painful to be asked about.', `知道的就填，不知道的留空，只会问这里有的内容。会让${P.ta}难过的人，就不要放进来。`)}</p>
  <div class="row"><button class="main" id="addp">${L('Add a person', '加一位家人')}</button><button class="second" id="adda">${L('Add a pet', '加一只宠物')}</button>${!ps.length ? `<button class="second" id="sample">${L('Try with a made-up family', '先用虚构的一家人试试')}</button>` : ''}${sample ? `<button class="second" id="unsample">${L('Remove the made-up family', '删掉虚构的一家人')}</button>` : ''}</div>
  ${ps.length ? '' : `<section class="empty"><span class="trio">${face('f', 'grandma')}${face('m')}${face('f')}</span><p>${L('Names, birthdays and photos turn into questions about the people they love.', '名字、生日和照片，会变成关于亲人的题目。')}</p></section>`}<div class="cards">${ps.map(p => { const pet = p.kind === 'pet', i = p.id, R = pet ? PETS : RELATIONS; return `<article data-id="${i}"><div class="photoline">${S.safeSrc(p.photo) ? `<img src="${S.safeSrc(p.photo)}" alt="">` : ''}${upload('ph-' + i, p.photo ? L('Change photo', '换照片') : L('Add photo', '加照片'), 'image/*')}${p.sample ? `<small>${L('Made up', '虚构')}</small>` : ''}</div>
    ${field('nm-' + i, L('Name', '名字'), p.name || '')}${select('rl-' + i, pet ? L('Animal', '动物') : L(`Who is this to ${name()}?`, `是${name()}的……`), p.relation, [['', '—'], ...Object.entries(R).map(([k, v]) => [k, T(v)])])}
    <div class="three">${select('mo-' + i, L('Birth month', '出生月'), p.month, [['', '—'], ...MONTHS.map((m, j) => [j + 1, T(m)])])}${select('dy-' + i, L('Day', '日'), p.day, [['', '—'], ...[...Array(31)].map((_, j) => [j + 1, j + 1])])}${field('yr-' + i, L('Year', '年'), p.year || '', 'inputmode="numeric" maxlength="4"')}</div>
    ${pet ? '' : field('tl-' + i, L('Phone', '电话'), p.phone || '', 'type="tel"')}<button class="ghost del" id="rm-${i}">${L('Remove', '删除')}</button></article>`; }).join('')}</div>`;
}
function bFacts() {
  const add = (kind, x = {}) => { const id = S.newId(); S.put('people/' + id, { kind, name: '', made: Date.now() + Math.random(), ...x }); return id; };
  $('#addp').onclick = () => { const i = add('person'); $('#nm-' + i)?.focus(); }; $('#adda').onclick = () => { const i = add('pet'); $('#nm-' + i)?.focus(); };
  if ($('#sample')) $('#sample').onclick = () => SAMPLE.forEach((p, i) => add(p.kind, { ...p, sample: true, made: i })); if ($('#unsample')) $('#unsample').onclick = () => S.people().filter(p => p.sample).forEach(p => S.del('people/' + p.id));
  for (const p of S.people()) {
    const i = p.id, set = x => { const { id, ...cur } = S.people().find(q => q.id === i) || {}; S.put('people/' + i, { ...cur, ...x }); }, n = v => +v || null;
    on('nm-' + i, v => set({ name: v })); on('rl-' + i, v => set({ relation: v })); on('mo-' + i, v => set({ month: n(v) })); on('dy-' + i, v => set({ day: n(v) })); on('yr-' + i, v => set({ year: v > 1900 && v <= new Date().getFullYear() ? +v : null })); on('tl-' + i, v => set({ phone: v }));
    upl('ph-' + i, S.savePhoto, src => set({ photo: src })); const d = $('#rm-' + i); d.onclick = () => { if (d.dataset.sure) S.del('people/' + i); else { d.dataset.sure = 1; d.textContent = L('Tap again to remove', '再按一次就删除'); } };
  }
}

// ---- Games: try each one, or switch it off ----
let level = 1;
function pGames() {
  const s = S.settings();
  return `<h1>${L('All the games', '所有游戏')}</h1><p class="intro">${L('Try any of them yourself; it is not recorded. Switch off one that upsets or bores.', '每个都可以自己试玩，不会留下记录。会让人不高兴或觉得闷的，就关掉。')}</p>
  <div class="seg" role="group" aria-label="${L('Level', '难度')}">${[[1, L('Easy', '简单')], [2, L('Medium', '中等')], [3, L('Hard', '难')]].map(([v, t]) => `<button data-lv="${v}" aria-pressed="${level === v}">${t}</button>`).join('')}</div>
  <ul class="games">${Object.entries(GAMES).map(([g, x]) => `<li class="${s.off.includes(g) ? 'offed' : ''}"><span class="pic">${pics(x.pic)}</span><div><b>${T(x.name)}</b><small>${T(SKILLS[x.skill]) || L('No right or wrong', '没有对错')}</small></div><button class="second" data-try="${g}">${L('Try', '试玩')}</button><label class="sw"><input type="checkbox" id="on-${g}" ${s.off.includes(g) ? '' : 'checked'} aria-label="${L('Use', '使用')} ${T(x.name)}"></label></li>`).join('')}</ul>
  <h2>${L('Board games with the cat', '跟猫咪下棋')}</h2><p>${L('Chess and Chinese chess, against the phone. There is a way back from every move.', '国际象棋和象棋，跟手机下，随时可以悔棋。')}</p><ul class="games">${Object.keys(BOARDS).map(g => `<li class="${s.off.includes(g) ? 'offed' : ''}">${boardPic(g)}<div><b>${BOARDS[g]()}</b><small>${T(SKILLS.thinking)}</small></div><label class="sw"><input type="checkbox" id="on-${g}" ${s.off.includes(g) ? '' : 'checked'} aria-label="${L('Use', '使用')} ${BOARDS[g]()}"></label></li>`).join('')}</ul>
  <h2>${L('The outings', '喝茶时的小旅程')}</h2><p>${L('Each sitting is one of these. The player is the main character, and a different one comes up each time.', '每次喝茶是其中一个。玩的人就是主角，每次换一个。')}</p><ul class="trips">${Object.values(TRIPS).map(t => `<li><span class="pic">${pics(t.pic)}</span>${T(t.name)}</li>`).join('')}</ul>
  ${pVideos()}`;
}
function bGames() {
  $$('[data-lv]').forEach(b => b.onclick = () => { level = +b.dataset.lv; draw(); });
  for (const g of [...Object.keys(GAMES), ...Object.keys(BOARDS)]) on('on-' + g, v => S.saveSettings({ off: v ? S.settings().off.filter(x => x !== g) : [...S.settings().off, g] }));
  $$('[data-try]').forEach(b => b.onclick = () => {
    const s = S.settings(), y = scrollY, g = b.dataset.try, end = () => { stopTry?.(); stopTry = null; host.className = 'fam-side'; document.documentElement.dataset.side = 'fam'; wear(host); draw(); scrollTo(0, y); };
    const rounds = tryOne(g, level, { people: S.people(), videos: S.list('videos'), lang: lang(), cur: s.cur, who: s.who, loves: s.loves, work: s.work || 'home' });
    if (!rounds.length) { b.textContent = L('Add family first', '先填家人'); return; }
    wake(); host.className = 'tea-side'; document.documentElement.dataset.side = 'tea'; stopTry = play(host, rounds, { onItem() {}, onEnd: end, onQuit: end });
  });
  bVideos();
}

// ---- Family videos ----
function pVideos() {
  const V = S.list('videos');
  return `<h2>${L('Turn a family video into a game', '把家里的影片变成游戏')}</h2><p class="intro">${L('Add a short clip, play it, and stop where you want to ask something. The game will pause there and ask.', '加一段短片，播放，在想提问的地方停下来。玩的时候，就会在那里停下来提问。')}</p>
  <div class="row">${upload('vid', L('Add a video', '加影片'), 'video/*')}<span class="small">${S.store.shared ? L('Up to 32 MB: about 30 seconds from a phone.', '最大 32 MB，手机拍大约 30 秒。') : ''}</span></div>
  <div class="cards wide">${V.map(v => `<article><div class="row"><b class="grow">${esc(v.title)}</b><small>${L(`${v.stops?.length || 0} questions`, `${v.stops?.length || 0} 个问题`)}</small></div>${videoOpen === v.id ? `<video id="ed" controls playsinline></video><button class="main" id="stopq">${L('Ask a question here', '在这里提问')}</button>` : `<button class="second" id="op-${v.id}">${L('Open and add questions', '打开，加问题')}</button>`}
    ${(v.stops || []).map((q, j) => `<div class="q"><small>${L('Stops at', '停在')} ${q.t.toFixed(1)}s</small>${field(`q-${v.id}-${j}`, L('Question', '问题'), q.q)}${field(`a-${v.id}-${j}`, L('Right answer', '正确答案'), q.a)}<div class="two2">${field(`w0-${v.id}-${j}`, L('Another choice', '别的选项'), q.wrong?.[0] || '')}${field(`w1-${v.id}-${j}`, L('Another choice', '别的选项'), q.wrong?.[1] || '')}</div><button class="ghost del" id="dq-${v.id}-${j}">${L('Remove question', '删除问题')}</button></div>`).join('')}<button class="ghost del" id="dv-${v.id}">${L('Remove video', '删除影片')}</button></article>`).join('')}</div>`;
}
function bVideos() {
  upl('vid', S.saveVideo, (src, f) => { const id = S.newId(); videoOpen = id; S.put('videos/' + id, { title: f.name.replace(/\.\w+$/, '').slice(0, 60), src, stops: [] }); });
  for (const v of S.list('videos')) {
    const set = x => { const { id, ...cur } = S.list('videos').find(q => q.id === v.id); S.put('videos/' + v.id, { ...cur, ...x }); }, stops = () => structuredClone(S.get('videos/' + v.id).stops || []);
    if ($('#op-' + v.id)) $('#op-' + v.id).onclick = () => { videoOpen = v.id; draw(); };
    if (videoOpen === v.id) { const e = $('#ed'); S.videoUrl(v.src).then(u => { e.src = u; if (bVideos.at) e.currentTime = bVideos.at; }).catch(() => {}); $('#stopq').onclick = () => { e.pause(); bVideos.at = e.currentTime; set({ stops: [...stops(), { t: Math.max(.5, e.currentTime), q: '', a: '', wrong: ['', ''] }] }); $(`#q-${v.id}-${stops().length - 1}`)?.focus(); }; }
    (v.stops || []).forEach((q, j) => { const ed = f => { const a = stops(); f(a[j]); set({ stops: a }); }, k = `${v.id}-${j}`; on('q-' + k, x => ed(o => o.q = x)); on('a-' + k, x => ed(o => o.a = x)); on('w0-' + k, x => ed(o => o.wrong[0] = x)); on('w1-' + k, x => ed(o => o.wrong[1] = x)); $('#dq-' + k).onclick = () => set({ stops: stops().filter((_, m) => m !== j) }); });
    const d = $('#dv-' + v.id); d.onclick = () => { if (d.dataset.sure) S.del('videos/' + v.id); else { d.dataset.sure = 1; d.textContent = L('Tap again to remove', '再按一次就删除'); } };
  }
}

// ---- Set up ----
function pSetup() {
  const s = S.settings();
  return `<h1>${L('Set up', '设置')}</h1><section><h2>${L('About the player', '关于玩的人')}</h2><div class="grid">${field('dzh', L('Name in Chinese', '中文称呼'), s.call.zh)}${field('den', L('Name in English', '英文称呼'), s.call.en)}${field('dph', L(`${P.His} phone number`, `${P.ta}的电话`), s.phone, 'type="tel"')}${select('lng', L(`${P.His} language`, `${P.ta}用的语言`), s.lang, [['zh', '中文'], ['en', 'English']])}</div>
  <div class="row"><a class="second" href="#start">${L('Change who plays, hobbies or work', '更改玩的人、爱好或工作')}</a><span>${[...s.loves.map(k => LOVES[k]), WORK[s.work]].filter(Boolean).map(([p, t]) => `${pics(p)} ${esc(T(t))}`).join(' · ')}</span></div>
  </section><section><h2>${L('Calls that always work on the game side', '游戏画面里，随时可以打的电话')}</h2><div class="grid">${field('cn', L('Who to call first', '第一个打给谁'), s.callName)}${field('cp', L('Their number', '电话号码'), s.callPhone, 'type="tel"')}${field('em', L('Emergency number in your country', '你们国家的紧急电话'), s.emergency, 'type="tel" placeholder="999 / 995 / 112 / 120"')}</div>
  </section><section><h2>${L('Tea time', '喝茶时间')}</h2><div class="grid">${select('len', L('How long', '长度'), s.length, [[4, L('Short: 4 rounds', '短：4 题')], [7, L('Normal: 7 rounds', '一般：7 题')], [10, L('Long: 10 rounds', '长：10 题')]])}${select('siz', L('Text size on the game side', '游戏画面的字体'), s.size, [[1, L('Large', '大')], [1.12, L('Larger', '更大')], [1.25, L('Largest', '最大')]])}${select('cur', L('Money', '钱币'), s.cur, [['$', '$'], ['RM', 'RM'], ['S$', 'S$'], ['¥', '¥'], ['NT$', 'NT$'], ['HK$', 'HK$'], ['£', '£']])}<label class="check" for="vo"><input id="vo" type="checkbox" ${s.voice ? 'checked' : ''}><span>${L('Read questions aloud', '把题目念出来')}</span></label><label class="check" for="so"><input id="so" type="checkbox" ${s.sound ? 'checked' : ''}><span>${L('Soft sounds', '轻柔的音效')}</span></label></div>
  ${careVoice()}${s.voice ? `<div class="row">${hearIt()}</div>` : ''}
  </section><section class="linkbox">${panel()}</section>
  ${online() ? `<section><h2>${L('Chess with other people', '跟别人下棋')}</h2><p>${L(`With a code, ${P.he} can play and type with people you both know. With strangers there is no typing: only ready-made words and pictures. Nobody sees a real name, a photo or a phone number.`, `用号码，可以跟认识的人下棋、打字聊天。跟陌生人不能打字，只能发现成的话和图画。没有人看得到真名、照片或电话。`)}</p><div class="grid">${select('online', L('Who may play', '可以跟谁下'), allowed(), [['off', L('Nobody, only the cat', '不开放，只跟猫咪')], ['friends', L('People with a code', '有号码的亲友')], ['all', L('Anyone, without typing', '所有人，陌生人不能打字')]])}</div></section>` : ''}
  <section><h2>${L('Family PIN', '家人密码')}</h2><p>${L('Four digits to open this side, so it is not opened by accident.', '打开这一边要输入四位数字，免得不小心按进来。')}</p><div class="grid">${field('pin', L('PIN (leave empty for none)', '密码（不需要就留空）'), s.pin || '', 'inputmode="numeric" maxlength="4" autocomplete="off"')}</div><p class="small" id="pinm" role="status">${s.pin && !s.callPhone ? L('Add a first-call number above. You can use it if you forget the PIN.', '请在上面填第一个电话，忘记密码时可以用它打开。') : ''}</p>
  </section><section><h2>${L('Backup', '备份')}</h2><p>${L('One file with the family facts, photos, tasks and records. Use it to move to another phone. Videos are not included. Keep it private.', '一个文件，包括家人资料、照片、安排和记录，换手机时用。不包括影片。请自己收好。')}</p><div class="row">${canSave() ? `<button class="second" id="bk">${icon('save')} ${L('Save a backup', '保存备份')}</button>` : ''}<label class="second file" for="rs">${L('Load a backup', '读取备份')}<input id="rs" type="file" accept=".json,application/json"></label><span id="bkm" role="status"></span></div>
  </section><section><h2>${L('What is stored', '存了什么')}</h2><p>${link.on ? L('Your linked phones share a scrambled copy online that only they can read. You can delete it above at any time.', '已连接的手机，在网上共享一份加密的资料，只有它们看得懂。随时可以在上面删除。') : S.store.shared ? L('Family facts, photos, videos and play records are saved with this private page. Anyone you share the page with can see them.', '家人资料、照片、影片和游戏记录，都存在这个私人页面里。你把页面分享给谁，谁就看得到。') : L('Everything stays on this device. Clearing the app data removes it.', '所有资料只存在这台设备，清除应用资料就没了。')} ${L('It records only play inside this app: no location, calls or other apps.', `只记录${P.ta}在这里做的事，不记录位置、通话或其他应用。`)}</p>
  <div class="row">${policyButton()}</div></section>
  ${S.store.shared ? '' : `<section><h2>${L('Delete everything', '删除全部资料')}</h2><p>${link.on ? L('Unlink this phone above first.', '请先在上面断开这台手机。') : L('Removes the names, photos, videos, tasks, messages and records from this phone. This cannot be undone, so save a backup first if you may want them again.', '删掉这台手机上的名字、照片、影片、安排、留言和记录。删了就找不回来，以后还想要的话，请先保存备份。')}</p>${link.on ? '' : `<div class="row"><button class="ghost del" id="wipe">${L('Delete everything on this phone', '删除这台手机上的全部资料')}</button></div>`}</section>`}`;
}
function bSetup() {
  bind(draw);
  const save = S.saveSettings, call = x => save({ call: { ...S.settings().call, ...x } });
  on('dzh', v => v && call({ zh: v })); on('den', v => v && call({ en: v })); on('dph', v => save({ phone: v })); on('lng', v => save({ lang: v })); on('cn', v => save({ callName: v }));
  const guard = x => { const s = { ...S.settings(), ...x }; save({ ...x, ...(s.maxStep === 5 && !(s.callPhone && s.emergency) ? { maxStep: 4 } : {}) }); };
  on('cp', v => guard({ callPhone: v })); on('em', v => guard({ emergency: v })); on('len', v => save({ length: +v })); on('cur', v => save({ cur: v })); on('siz', v => save({ size: +v })); on('online', v => save({ online: v })); on('vo', v => save({ voice: v })); on('so', v => save({ sound: v }));
  on('pin', v => { if (v && !/^\d{4}$/.test(v)) { $('#pinm').textContent = L('Please use exactly 4 digits.', '请输入刚好四个数字。'); return; } if (v) unlock(); save({ pin: v }); });
  if ($('#wipe')) $('#wipe').onclick = async e => { const b = e.currentTarget; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = L('Really delete all of it? Tap again', '真的全部删除？再按一次'); return; } b.disabled = true; await Promise.race([forget(), new Promise(r => setTimeout(r, 6000))]); await S.erase(); location.hash = 'start'; };
  if ($('#bk')) $('#bk').onclick = () => saveFile(`tea-time-${N.dayKey(new Date())}.json`, S.backup());
  $('#rs').onchange = async e => { const f = e.target.files[0]; if (!f) return; let m; try { const n = S.restore(await f.text()); m = L(`Loaded ${n} items.`, `读取了 ${n} 项。`); } catch { m = L('This is not a Tea time backup.', '这不是喝茶时间的备份文件。'); } $('#bkm').textContent = m; };
}
