import test from 'node:test'; import assert from 'node:assert/strict';
import { tasksOn, stateOf, early, dueNow, week, report, months, monthsReport, postcards } from '../js/system/daily.js';
const at = (h, m = 0) => new Date(2026, 11, 23, h, m); // a Wednesday
const T = [{ id: 'a', kind: 'med', name: 'Blue pill', time: '08:00' }, { id: 'b', kind: 'walk', time: '17:00', days: [1, 3] }, { id: 'c', kind: 'doctor', time: '10:00', date: '2026-12-24' }, { id: 'd', kind: 'water', time: '' }];
test('only today’s tasks show, in time order', () => { assert.deepEqual(tasksOn(T, at(9)).map(t => t.id), ['a', 'b']); assert.deepEqual(tasksOn(T, new Date(2026, 11, 24)).map(t => t.id), ['a', 'c']); });
test('a task is later, now, then missed; done always wins', () => {
  assert.deepEqual([at(7, 59), at(8), at(9, 29), at(9, 30)].map(d => stateOf(T[0], {}, d)), ['later', 'now', 'now', 'missed']);
  assert.equal(stateOf(T[0], { a: 1 }, at(12)), 'done'); assert.equal(dueNow(T, { a: 1 }, at(8, 5)).length, 0); assert.equal(dueNow(T, {}, at(8, 5))[0].id, 'a');
});
const item = (g, r, x = {}) => ({ g, r, ms: 60000, ...x }), chat = item('chat', 'shared', { q: { en: 'Soup?', zh: '汤？' }, text: { en: 'Yes', zh: '好' } });
const S = [{ id: 's1', start: at(9).getTime(), trip: 'market', finished: true, mood: 3, items: [item('pay', 'first'), item('pay', 'first'), item('pay', 'first'), item('missing', 'hint'), item('missing', 'hint'), item('missing', 'first'), chat] }, { id: 's2', start: new Date(2026, 11, 1).getTime(), trip: 'park', finished: true, items: [item('pay', 'first')] }, { id: 's3', start: at(9, 30).getTime(), trip: 'home', items: [item('pay', 'skip')] }];
test('the weekly report counts only this week and explains itself', () => {
  const w = week(S, T, d => d === '2026-12-23' ? { a: 5 } : {}, at(12)); assert.deepEqual([w.days, w.trips, w.scored, w.alone, w.moods.length], [1, 1, 6, 4, 1]); assert.deepEqual([w.medDue, w.medDid], [7, 1]);
  const en = report(w, 'Dad', 'en'), zh = report(w, '爸', 'zh'); assert.match(en, /67% without help \(4 of 6\)/); assert.match(en, /Strongest: Numbers\. Needed most help: Memory/); assert.match(en, /Medicine ticked off: 1 of 7/); assert.match(en, /not a medical test/); assert.match(zh, /汤？ 好/); assert.doesNotMatch(en + zh, /undefined|NaN/);
});
test('tasks added today are not counted as missed last week', () => { const w = week([], [{ ...T[0], made: at(7).getTime() }], () => ({}), at(12)); assert.equal(w.medDue, 1); });
test('an empty week still makes a readable report', () => assert.match(report(week([], [], () => ({}), at(9)), 'Mum', 'en'), /0 of 7 days/));
test('only finished journeys give a postcard, newest first', () => { const p = postcards(S); assert.deepEqual(p.map(c => c.trip), ['market', 'park']); assert.equal(p[0].text.en, 'Yes'); });
test('medicine can be ticked up to an hour early, not sooner and not twice', () => { const t = T[0]; assert.deepEqual([at(6, 59), at(7), at(7, 59), at(8)].map(d => early(t, {}, d)), [false, true, true, false]); assert.equal(early(t, { a: 1 }, at(7, 30)), false); });
test('the monthly view counts each month by itself', () => {
  const one = (y, m, d, r) => ({ start: new Date(y, m, d, 9).getTime(), items: [item('pay', r)] }), ss = [one(2026, 11, 1, 'first'), one(2026, 11, 31, 'first'), one(2026, 10, 1, 'hint'), one(2026, 10, 30, 'first'), one(2026, 9, 31, 'first'), one(2026, 4, 3, 'first')];
  const ms = months(ss, [{ ...T[0], made: new Date(2026, 10, 29, 7).getTime() }], d => d === '2026-11-30' ? { a: 5 } : {}, at(12)); assert.deepEqual(ms.map(w => [w.y, w.m, w.days, w.alone, w.scored]), [[2026, 11, 1, 1, 1], [2026, 10, 2, 1, 2], [2026, 9, 1, 1, 1]]); assert.deepEqual([ms[1].medDid, ms[1].medDue], [1, 2]);
  const over = months([one(2026, 11, 5, 'first')], [], () => ({}), new Date(2027, 0, 10)); assert.deepEqual(over.map(w => [w.y, w.m]), [[2026, 11]]);
  const zh = monthsReport(ms, '爸', 'zh'), en = monthsReport(ms, 'Dad', 'en'); assert.match(zh, /2026年11月：玩了2天；自己答对50%（2题里1题）；吃药打勾：2次里1次。/); assert.match(en, /November 2026: played on 2 days; answered 50% without help/); assert.doesNotMatch(zh + en, /undefined|NaN/);
});
