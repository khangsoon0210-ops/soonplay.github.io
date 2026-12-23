import test from 'node:test'; import assert from 'node:assert/strict';
import * as N from '../js/system/nudge.js';
const M = 60000, s = { ...N.DEFAULTS, maxStep: 5, gapMin: 10, stayMin: 3 }, t0 = new Date(2026, 11, 23, 10).getTime();
test('climbs one step per wait, then always ends', () => {
  let n = N.start(null, t0, 'family'); const steps = [];
  for (let m = 0; m < 120; m++) { n = N.tick(n, t0 + m * M, s); steps.push(n.status === 'active' ? n.step : 0); }
  assert.deepEqual([steps[9], steps[10], steps[20], steps[30], steps[40], steps[42], steps[43]], [1, 2, 3, 4, 5, 5, 0]); assert.equal(n.status, 'ended');
});
test('never goes past the step the family chose', () => { let n = N.start(null, t0, 'x'); for (let m = 0; m < 200; m++) n = N.tick(n, t0 + m * M, { ...s, maxStep: 2 }); assert.equal(n.log.length, 2); });
test('playing stops it at once; older play does not', () => { const n = N.start(null, t0, 'x'); assert.equal(N.tick(n, t0 + M, s, t0 - 5), n); assert.equal(N.tick(n, t0 + M, s, t0 + 5).status, 'done'); });
test('"Later" hides it; the ring comes back once halfway', () => {
  let n = N.next(N.next(N.start(null, t0, 'x'), t0, s), t0, s); assert.ok(N.showing(n, t0, s)); n = N.snooze(n, t0);
  assert.ok(!N.showing(n, t0 + 4 * M, s)); assert.ok(N.showing(n, t0 + 5 * M, s));
});
test('set times fire once, only near the time, and not if he already played', () => {
  const k = N.due(null, t0 + M, s, false); assert.equal(k, '2026-12-23 10:00');
  assert.equal(N.due({ status: 'done', fired: [k] }, t0 + 2 * M, s, false), null); assert.equal(N.due(null, t0 + M, s, true), null); assert.equal(N.due(null, t0 + 61 * M, s, false), null); assert.equal(N.due(null, t0 - M, s, false), null);
});
