// Saving on the phone: old records move over, a full phone never loses a small record silently.
import test from 'node:test'; import assert from 'node:assert/strict';
let room = Infinity, broken = false, cells = new Map(), oldRoom = Infinity, n = 0; const ls = new Map(), size = m => [...m].reduce((a, [k, v]) => a + k.length + JSON.stringify(v).length, 0);
// just enough of a browser: a localStorage and an IndexedDB that can run out of room
globalThis.self = globalThis; delete globalThis.BroadcastChannel;
globalThis.localStorage = { getItem: k => ls.get(k) ?? null, removeItem: k => { ls.delete(k); }, setItem: (k, v) => { if (v.length > oldRoom) throw new DOMException('full', 'QuotaExceededError'); ls.set(k, String(v)); } };
const later = f => setTimeout(f, 0), conn = () => ({ close() {}, transaction() {
  const t = {}, todo = [], req = r => ({ result: r });
  later(() => { const next = new Map(cells); todo.forEach(f => f(next)); if (size(next) > room && size(next) > size(cells)) { t.error = new DOMException('full', 'QuotaExceededError'); t.onabort(); } else { cells = next; t.oncomplete(); } });
  t.objectStore = () => ({ put: (v, k) => { const c = structuredClone(v); todo.push(m => m.set(k, c)); return req(k); }, delete: k => (todo.push(m => m.delete(k)), req()), clear: () => (todo.push(m => m.clear()), req()), openCursor: () => { const c = {}, e = [...cells]; queueMicrotask(function go() { const x = e.shift(); c.result = x ? { key: x[0], value: x[1], continue: go } : null; c.onsuccess(); }); return c; } }); return t;
} });
globalThis.indexedDB = { open() { const o = {}; later(() => { if (broken) { o.error = new Error('no'); o.onerror(); } else { o.result = conn(); o.onsuccess(); } }); return o; } };
const fresh = () => import('../js/system/disk.js?' + ++n), reset = () => { ls.clear(); cells = new Map(); room = oldRoom = Infinity; broken = false; };
const photo = 'x'.repeat(5000), tick = { med: 1 };

test('records from an older version are moved over once, and the old copy goes only after that', async () => {
  reset(); ls.set('teatime:v1', JSON.stringify({ 'app/settings': { who: 'dad' }, 'done/2026-12-24': tick })); const r = await (await fresh()).open();
  assert.deepEqual(r.docs.get('app/settings'), { who: 'dad' }); assert.deepEqual(cells.get('done/2026-12-24'), tick); assert.equal(ls.has('teatime:v1'), false); assert.equal(r.error, '');
  assert.deepEqual([...(await (await fresh()).open()).docs.keys()].sort(), ['app/settings', 'done/2026-12-24']);
});
test('if there is no room to move, everything stays where it was and can still be read', async () => {
  reset(); const old = JSON.stringify({ 'app/settings': { who: 'dad' }, 'notes/a': { photo } }); ls.set('teatime:v1', old); room = 100; const r = await (await fresh()).open();
  assert.equal(ls.get('teatime:v1'), old); assert.equal(r.docs.size, 2); assert.equal(r.error, '');
});
test('newer records are not replaced by an old copy that was left behind', async () => {
  reset(); cells.set('app/settings', { who: 'mum' }); ls.set('teatime:v1', JSON.stringify({ 'app/settings': { who: 'dad' } })); assert.equal((await (await fresh()).open()).docs.get('app/settings').who, 'mum');
});
test('records that exist but cannot be read are reported, not treated as a new phone', async () => { reset(); await (await fresh()).open(); broken = true; assert.equal((await (await fresh()).open()).error, 'lost'); });
test('where IndexedDB is blocked, a photo that does not fit does not stop the small records', async () => {
  reset(); broken = true; oldRoom = 900; const d = await fresh(); assert.equal((await d.open()).error, ''); await assert.rejects(d.write('notes/a', () => ({ photo })), { name: 'QuotaExceededError' });
  await d.write('done/2026-12-24', () => tick); assert.deepEqual(JSON.parse(ls.get('teatime:v1')), { 'done/2026-12-24': tick });
});
test('a medicine tick is kept when photos have filled the phone, and a lost one is never called saved', async () => {
  reset(); const S = await import('../js/system/store.js'); await S.open(); const wait = () => new Promise(r => setTimeout(r, 30));
  room = 12000; for (let i = 0; i < 4; i++) S.put('notes/' + i, { photo }); await wait(); assert.equal(S.store.error, 'full'); assert.ok(!S.saved('notes/3'));
  S.put('done/2026-12-24', tick); await wait(); assert.ok(S.saved('done/2026-12-24')); assert.deepEqual(cells.get('done/2026-12-24'), tick); assert.equal(S.store.error, 'full', 'the family is still told that a photo is missing');
  room = 0; S.put('done/2026-12-25', tick); await wait(); assert.ok(!S.saved('done/2026-12-25')); assert.equal(cells.has('done/2026-12-25'), false);
  room = 12000; S.del('notes/0'); S.del('notes/2'); await wait(); assert.equal(S.store.error, ''); assert.deepEqual(cells.get('done/2026-12-25'), tick, 'tried again once there is room'); assert.ok(cells.has('notes/3'));
  assert.equal(await S.arrive('notes/9', { photo }), false); assert.equal(await S.arrive('tasks/a', { time: '08:00' }), true);
});
