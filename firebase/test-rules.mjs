// Tries to break the access rules. Start the emulators first (see docs/linking.md), then: node firebase/test-rules.mjs
import assert from 'node:assert/strict';
const DB = 'http://127.0.0.1:9000', NS = 'demo-tea-default-rtdb', AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x';
const user = async () => { const r = await (await fetch(AUTH, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' })).json(); return { id: r.localId, t: r.idToken }; };
const call = async (u, p, method = 'GET', body) => { const r = await fetch(`${DB}/${p}.json?ns=${NS}${u ? '&auth=' + u.t : ''}`, { method, body: body === undefined ? undefined : JSON.stringify(body) }); return { ok: r.ok, status: r.status, v: await r.json().catch(() => null) }; };
const T = { '.sv': 'timestamp' }, id = n => 'abcdefgh234567abcdefgh23'.slice(0, 24 - String(n).length).padEnd(24 - String(n).length, 'x') + n, hex = c => c.repeat(40);
let n = 0; const yes = async (w, x) => { assert.ok((await x).ok, 'should work: ' + w); n++; }, no = async (w, x) => { const r = await x; assert.ok(!r.ok, 'SHOULD BE REFUSED: ' + w + ' ' + JSON.stringify(r.v)); n++; };
const run = Date.now() % 1e6, F = id(run), G = id(run + 1), C = hex('a').slice(6) + String(run).padStart(6, '0'), [dad, kid, spy] = [await user(), await user(), await user()], doc = { t: T, v: 'c2VjcmV0' };

await no('nobody signed in reads', call(null, `families/${F}`));
await yes('first phone starts a family', call(dad, `families/${F}/members/${dad.id}`, 'PUT', { at: T, role: 'player' }));
await yes('spy starts another family', call(spy, `families/${G}/members/${spy.id}`, 'PUT', { at: T, role: 'player' }));
await yes('first phone saves', call(dad, `families/${F}/docs/app~settings`, 'PUT', doc));
for (const [w, p, m, b] of [['list all families', 'families'], ['list all codes', 'codes'], ['read the root', ''], ['read a family', `families/${F}`], ['read its records', `families/${F}/docs`], ['read its members', `families/${F}/members`], ['write a record', `families/${F}/docs/app~x`, 'PUT', doc], ['delete the family', `families/${F}`, 'DELETE'], ['replace the family', `families/${F}`, 'PUT', { members: { [spy.id]: { at: T } } }], ['remove a phone', `families/${F}/members/${dad.id}`, 'DELETE'], ['join without a code', `families/${F}/members/${spy.id}`, 'PUT', { at: T, role: 'family' }], ['join with a wrong code', `families/${F}/members/${spy.id}`, 'PUT', { at: T, role: 'family', code: hex('b') }], ['make a code for a family that is not theirs', `codes/${hex('c')}`, 'PUT', { fid: F, k: 'x', exp: Date.now() + 6e5 }]]) await no('stranger: ' + w, call(spy, p, m, b));
await yes('stranger makes a code for own family', call(spy, `codes/${hex('d').slice(6) + String(run).padStart(6, '0')}`, 'PUT', { fid: G, k: 'x', exp: Date.now() + 6e5 }));
await no("stranger uses that code on someone else's family", call(spy, `families/${F}/members/${spy.id}`, 'PUT', { at: T, role: 'family', code: hex('d').slice(6) + String(run).padStart(6, '0') }));
await no('a code that lasts for days', call(dad, `codes/${C}`, 'PUT', { fid: F, k: 'x', exp: Date.now() + 864e5 }));
await yes('first phone makes a code', call(dad, `codes/${C}`, 'PUT', { fid: F, k: 'x', exp: Date.now() + 2500 }));
await no('stranger deletes the code', call(spy, `codes/${C}`, 'DELETE')); await no('stranger changes the code', call(spy, `codes/${C}`, 'PUT', { fid: G, k: 'x', exp: Date.now() + 6e5 }));
await no('someone adds another person with the code', call(kid, `families/${F}/members/${spy.id}`, 'PUT', { at: T, role: 'family', code: C }));
await yes('second phone joins with the code', call(kid, `families/${F}/members/${kid.id}`, 'PUT', { at: T, role: 'family', code: C }));
await yes('second phone reads', call(kid, `families/${F}/docs`)); await yes('second phone writes', call(kid, `families/${F}/docs/tasks~a`, 'PUT', doc));
await no('odd record names', call(kid, `families/${F}/docs/evil~a`, 'PUT', doc)); await no('extra fields', call(kid, `families/${F}/docs/tasks~b`, 'PUT', { ...doc, x: 1 })); await no('a made-up time', call(kid, `families/${F}/docs/tasks~b`, 'PUT', { t: 9e15, v: 'x' })); await no('records that are not text', call(kid, `families/${F}/docs/tasks~b`, 'PUT', { t: T, v: { a: 1 } })); await no('huge records', call(kid, `families/${F}/docs/tasks~b`, 'PUT', { t: T, v: 'x'.repeat(1600000) }));
await new Promise(r => setTimeout(r, 2600)); const late = await user(); await no('joining with an old code', call(late, `families/${F}/members/${late.id}`, 'PUT', { at: T, role: 'family', code: C }));
await yes('second phone uses up the code', call(kid, `codes/${C}`, 'DELETE'));
await yes('first phone removes the second', call(dad, `families/${F}/members/${kid.id}`, 'DELETE')); await no('a removed phone reads', call(kid, `families/${F}/docs`)); await no('a removed phone writes', call(kid, `families/${F}/docs/tasks~a`, 'PUT', doc));
await yes('the family deletes everything', call(dad, `families/${F}`, 'DELETE')); assert.equal((await call(spy, `families/${G}/docs`)).ok, true);
console.log(`access rules: ${n} checks passed`);
