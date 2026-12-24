import test from 'node:test'; import assert from 'node:assert/strict';
import { buildSession, levelOf, GAMES, TRIPS, SKILLS, tripsFor, nextTrip, easyOne } from '../js/content/index.js';
import { seeded } from '../js/content/kit.js'; import { SCENES, heroOf } from '../js/content/scenes.js'; import { WORK, LOVES, WHO } from '../js/content/who.js'; import { HOBBY, JOB } from '../js/content/know.js';
const now = new Date(2026, 11, 23, 10), people = [
  { id: 'a', kind: 'person', name: 'Mei', relation: 'daughter', month: 3, day: 31, year: 1990, phone: '012-345 6789', photo: 'x' },
  { id: 'b', kind: 'pet', name: 'Lucky', relation: 'dog', year: 2020 }, { id: 'c', kind: 'person', name: '' }, { id: 'd', kind: 'person', name: 'Wei', relation: 'wife', month: 12 }];
const both = b => b && typeof b.en === 'string' && typeof b.zh === 'string' && b.en && b.zh && !/undefined|NaN|_/.test((b.en + b.zh).replace(/___/g, ''));
function check(r) {
  const at = r.id + ' lv' + r.level; assert.ok(both(r.ask), at); for (const k of ['big', 'lead', 'hint', 'done']) if (r[k]) assert.ok(both(r[k]), at + k);
  if (['choice', 'look'].includes(r.kind)) { assert.equal(r.options.filter(o => o.ok).length, 1, at); assert.ok(r.options.length >= 2, at); assert.ok(r.hint && r.done, at);
    const k = r.options.map(o => (o.label || o.t.zh) + '|' + (o.label || o.t.en)); assert.equal(new Set(k).size, k.length, at + ' duplicate answers ' + k); }
  if (r.kind === 'look') { const gone = r.options.find(o => o.ok).t; assert.ok(r.look.some(x => x.t === gone) && !r.after.some(x => x.t === gone)); assert.ok(!r.options.some(o => !o.ok && r.after.some(x => x.t === o.t)), at); }
  if (r.kind === 'find') assert.ok(r.grid.filter(x => x.ok).length >= 2 && r.grid.some(x => !x.ok), at);
  if (r.kind === 'sort') assert.deepEqual([...new Set(r.items.map(i => i.bin))].sort(), [0, 1]);
  if (r.kind === 'trail') assert.deepEqual(r.nodes.map(n => n.n).sort((a, b) => a - b), r.nodes.map((_, i) => i));
  if (r.kind === 'watch') for (const s of r.stops) { check({ ...s, kind: 'choice' }); assert.ok(s.t <= r.end && s.from < (s.to || s.t), at + s.id); }
  if (r.kind === 'pay') { let left = r.price; for (const n of [...r.notes].reverse()) left %= n; assert.equal(left, 0); }
  if (r.kind === 'order') assert.equal(new Set(r.cards.map(c => c.n)).size, r.steps.length);
  if (r.kind === 'dial') assert.match(r.digits, /^\d{6,}$/);
}
test('every game gives one clear right answer, in both languages, at every level', () => {
  for (const lang of ['en', 'zh']) for (const g in GAMES) for (const level of [1, 2, 3]) for (let i = 0; i < 150; i++) {
    const r = GAMES[g].make({ people, videos: [], lang, cur: '$', now, level, seen: new Set(), rng: seeded(i * 97 + level), work: Object.keys(WORK)[i % 10], loves: [], who: 'mum' });
    for (const x of [r].flat()) check({ ...x, level });
  }
});
test('every job, hobby, skill and person is wired up', () => { assert.deepEqual(Object.keys(JOB).sort(), Object.keys(WORK).sort()); assert.deepEqual(Object.keys(HOBBY).sort(), Object.keys(LOVES).sort()); for (const g in GAMES) assert.ok(SKILLS[GAMES[g].skill] || g === 'chat'); for (const w in WHO) assert.ok(both(WHO[w].t) && both(WHO[w].call)); });
test('every outing works at every length, asks later about what it showed, and ends with a chat', () => {
  for (const trip in TRIPS) for (const [length, min] of [[4, 4], [7, 7], [10, 10]]) for (let i = 0; i < 25; i++) {
    const s = buildSession({ trip, people: i % 2 ? people : [], work: 'teacher', loves: ['cook'], length, now, lang: i % 3 ? 'zh' : 'en', rng: seeded(i) });
    assert.ok(s.length >= min && s.length <= min + 1, trip + s.length); assert.equal(s.at(-1).kind, 'opinion'); s.forEach(check); assert.ok(s.every(r => r.lead));
    s.forEach((r, k) => { if (r.kind === 'note') assert.ok(s.findIndex(q => q.id === r.id + '-q') > k + 1, trip); });
    assert.equal(new Set(s.map(r => r.id)).size, s.length, trip + ' repeats a question');
  }
});
test('games the family switched off never appear', () => { const off = ['pay', 'watch', 'shop', 'family', 'today']; for (const trip in TRIPS) for (let i = 0; i < 20; i++) assert.ok(buildSession({ trip, people, off, work: 'shop', now, rng: seeded(i) }).every(r => !off.includes(r.g))); });
test('the outing changes from day to day, and the old job needs a job', () => { assert.ok(!tripsFor({}).includes('work')); const ss = []; for (let i = 0; i < 8; i++) ss.push({ start: i + 1, trip: nextTrip({ work: 'farm' }, ss) }); assert.equal(new Set(ss.map(s => s.trip)).size, 8); assert.notEqual(nextTrip({}, [], 0), nextTrip({}, [], 1)); });
test('ages count whether the birthday has passed', () => {
  const age = (p, d) => { for (let i = 0; i < 200; i++) { const r = GAMES.family.make({ people: [{ id: 'p', kind: 'person', name: 'X', ...p }], lang: 'en', level: 1, seen: new Set(), rng: seeded(i), now: d }); if (r.id.startsWith('fam-age')) return r.options.find(o => o.ok).t.en; } };
  assert.equal(age({ month: 12, day: 24, year: 2000 }, now), '25'); assert.equal(age({ month: 12, day: 23, year: 2000 }, now), '26');
});
test('difficulty rises after 3 alone, falls after 2 with help', () => {
  const s = rs => [{ start: 1, items: rs.map(r => ({ g: 'pay', r })) }];
  assert.equal(levelOf('pay', s(['first', 'first'])), 1); assert.equal(levelOf('pay', s(['first', 'first', 'skip', 'first'])), 2); assert.equal(levelOf('pay', s(['first', 'first', 'first', 'hint', 'together'])), 1);
});
test('scenes draw at every moment without broken numbers', () => { for (const k in SCENES) for (let i = 0; i < 9; i++) { const s = SCENES[k](seeded(i), 1 + i % 3, heroOf(i % 2 ? 'mum' : 'dad')); for (let t = 0; t <= s.end; t += .37) assert.doesNotMatch(s.draw(t), /NaN|undefined/, k); } });
test('the unlocking question is easy', () => assert.equal(easyOne({ lang: 'zh' })[0].options.length, 2));
test('family questions never have two right answers or a day that does not exist', async () => {
  const { family } = await import('../js/content/memory.js'), { seeded } = await import('../js/content/kit.js'), now = new Date(2026, 11, 24), run = (people, f) => { for (let i = 0; i < 400; i++) for (const lang of ['zh', 'en']) { const q = family({ people, lang, level: 3, seen: new Set(), rng: seeded(i), now }); if (q) f(q); } };
  run([{ id: 'a', kind: 'pet', name: '来福', relation: 'dog' }, { id: 'b', kind: 'pet', name: '旺财', relation: 'dog' }], q => { if (q.id.startsWith('fam-petname')) assert.ok(q.options.every(o => o.ok || !['来福', '旺财'].includes(o.t.zh)), q.id); });
  run([{ id: 'c', kind: 'person', name: '小美', relation: 'daughter', month: 1, day: 31 }], q => { if (q.id.startsWith('fam-date')) for (const o of q.options) { const [, m, d] = o.t.zh.match(/(\d+)月(\d+)日/).map(Number); assert.ok(d <= new Date(2024, m, 0).getDate(), o.t.zh); } });
});
test('dates on the bill read properly', async () => {
  const { read } = await import('../js/content/extra.js'), { seeded } = await import('../js/content/kit.js'); let all = '';
  for (let i = 0; i < 300; i++) { const q = read({ level: 2, rng: seeded(i), seen: new Set(), lang: 'en', cur: 'RM', want: 'bill' }); all += q.svg + q.ask.en; }
  assert.match(all, /21st/); assert.match(all, /22nd/); assert.match(all, /23rd/); assert.match(all, /12th/); assert.match(all, /11th/); assert.doesNotMatch(all, /21th|22th|23th|11st|12nd|13rd/);
});
