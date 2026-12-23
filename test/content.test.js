import test from 'node:test'; import assert from 'node:assert/strict';
import { buildSession, levelOf, GAMES, easyOne } from '../js/content/index.js';
import { seeded } from '../js/content/kit.js'; import { SCENES } from '../js/content/scenes.js';
const now = new Date(2026, 11, 23, 10), people = [
  { id: 'a', kind: 'person', name: 'Mei', relation: 'daughter', month: 3, day: 31, year: 1990, phone: '012-345 6789', photo: 'x' },
  { id: 'b', kind: 'pet', name: 'Lucky', relation: 'dog', year: 2020 }, { id: 'c', kind: 'person', name: '' }, { id: 'd', kind: 'person', name: 'Wei', relation: 'wife', month: 12 }];
const both = b => b && typeof b.en === 'string' && typeof b.zh === 'string' && !/undefined|NaN/.test(b.en + b.zh);
function check(r) {
  const at = r.id + ' lv' + r.level; assert.ok(both(r.ask), at);
  if (r.big) assert.ok(both(r.big), at);
  if (r.kind === 'choice') { assert.equal(r.options.filter(o => o.ok).length, 1, at); assert.ok(r.options.length >= 2, at); assert.ok(both(r.hint) && both(r.done), at);
    const k = r.options.map(o => (o.label || o.t.zh) + '|' + (o.label || o.t.en)); assert.equal(new Set(k).size, k.length, at + ' duplicate answers ' + k); }
  if (r.kind === 'watch') for (const s of r.stops) { check({ ...s, kind: 'choice' }); assert.ok(s.t <= r.end && s.from < s.t); }
  if (r.kind === 'pay') { let left = r.price; for (const n of [...r.notes].reverse()) left %= n; assert.equal(left, 0); }
  if (r.kind === 'order') assert.equal(new Set(r.cards.map(c => c.n)).size, r.steps.length);
  if (r.kind === 'dial') assert.match(r.digits, /^\d{6,}$/);
}
test('every game gives one clear right answer, in both languages, at every level', () => {
  for (const lang of ['en', 'zh']) for (const g in GAMES) for (const level of [1, 2, 3]) for (let i = 0; i < 150; i++) {
    const r = GAMES[g].make({ people, videos: [], lang, cur: '$', now, level, seen: new Set(), rng: seeded(i * 97 + level) });
    for (const x of [r].flat()) check({ ...x, level });
  }
});
test('a sitting has the right length, the message comes before its question, and it ends without a test', () => {
  for (const length of [4, 7, 10]) for (let i = 0; i < 60; i++) {
    const s = buildSession({ people: i % 2 ? people : [], length, now, lang: 'zh', rng: seeded(i) }); assert.equal(s.length, length); assert.ok(s.every(Boolean)); assert.equal(s.at(-1).kind, 'opinion');
    const n = s.findIndex(r => r.kind === 'note'); if (length > 4) assert.ok(s.findIndex(r => r.id === s[n].id + '-q') > n + 1);
    assert.equal(s.some(r => r.g === 'family'), length > 4 && i % 2 === 1);
  }
});
test('ages count whether the birthday has passed', () => {
  const age = (p, d) => { for (let i = 0; i < 200; i++) { const r = GAMES.family.make({ people: [{ id: 'p', kind: 'person', name: 'X', ...p }], lang: 'en', level: 1, seen: new Set(), rng: seeded(i), now: d }); if (r.id.startsWith('fam-age')) return r.options.find(o => o.ok).t.en; } };
  assert.equal(age({ month: 12, day: 24, year: 2000 }, now), '25'); assert.equal(age({ month: 12, day: 23, year: 2000 }, now), '26');
});
test('difficulty rises after 3 alone, falls after 2 with help', () => {
  const s = rs => [{ start: 1, items: rs.map(r => ({ g: 'pay', r })) }];
  assert.equal(levelOf('pay', s(['first', 'first'])), 1); assert.equal(levelOf('pay', s(['first', 'first', 'skip', 'first'])), 2); assert.equal(levelOf('pay', s(['first', 'first', 'first', 'hint', 'together'])), 1);
});
test('scenes draw at every moment without broken numbers', () => { for (const k in SCENES) for (let i = 0; i < 10; i++) { const s = SCENES[k](seeded(i), 1 + i % 3); for (let t = 0; t <= s.end; t += .37) assert.doesNotMatch(s.draw(t), /NaN|undefined/); } });
test('the unlocking question is easy', () => assert.equal(easyOne({ lang: 'zh' })[0].options.length, 2));
