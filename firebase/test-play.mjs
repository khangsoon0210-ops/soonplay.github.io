// Tries to break the rules for playing with other people. Start the emulators first (see docs/linking.md), then: node firebase/test-play.mjs
import assert from 'node:assert/strict';
const DB = 'http://127.0.0.1:9000', NS = 'demo-tea-default-rtdb', AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x';
const user = async () => { const r = await (await fetch(AUTH, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' })).json(); return { id: r.localId, t: r.idToken }; };
const call = async (u, p, method = 'GET', body) => { const r = await fetch(`${DB}/play/${p}.json?ns=${NS}${u ? '&auth=' + u.t : ''}`, { method, body: body === undefined ? undefined : JSON.stringify(body) }); return { ok: r.ok, v: await r.json().catch(() => null) }; };
let n = 0; const yes = async (w, x) => { const r = await x; assert.ok(r.ok, 'should work: ' + w + ' ' + JSON.stringify(r.v)); n++; return r.v; }, no = async (w, x) => { const r = await x; assert.ok(!r.ok, 'SHOULD BE REFUSED: ' + w + ' ' + JSON.stringify(r.v)); n++; };
const T = { '.sv': 'timestamp' }, run = Date.now().toString(36), room = k => (k + run).padEnd(24, 'x'), [ann, bob, spy] = [await user(), await user(), await user()], F = 'rooms/' + room('f'), O = 'rooms/' + room('o');
const move = (i, m = 100) => ({ i, m }), say = (u, m) => ({ u: u.id, t: T, m });

const me = { n: 3, a: 2, l: 'cook,music', g: 0, w: 0, s: T };
await yes('make a profile', call(ann, 'players/' + ann.id, 'PUT', me)); await yes('another person looks at it', call(bob, 'players/' + ann.id));
await no('nobody signed in looks', call(null, 'players/' + ann.id)); await no('list everyone', call(bob, 'players')); await no("change someone else's profile", call(bob, 'players/' + ann.id, 'PUT', me));
await no('a typed name', call(bob, 'players/' + bob.id, 'PUT', { ...me, n: 'call me 012-3456789' })); await no('extra fields', call(bob, 'players/' + bob.id, 'PUT', { ...me, phone: '1' })); await no('more wins than games', call(bob, 'players/' + bob.id, 'PUT', { ...me, w: 5 }));
await no('a new joining date', call(ann, `players/${ann.id}/s`, 'PUT', 5));

await yes('open a table for a friend', call(ann, F, 'PUT', { w: ann.id, k: 'chess', at: T })); await no("open a table in someone else's name", call(spy, 'rooms/' + room('s'), 'PUT', { w: ann.id, k: 'chess', at: T }));
await no('look before sitting down', call(bob, F)); await no('move before anyone came', call(ann, F + '/moves/m0', 'PUT', move(0))); await no('list the tables', call(spy, 'rooms'));
await no('play against yourself', call(ann, F + '/b', 'PUT', ann.id)); await no('sit someone else down', call(spy, F + '/b', 'PUT', bob.id)); await yes('friend sits down', call(bob, F + '/b', 'PUT', bob.id));
await no('a third person sits down', call(spy, F + '/b', 'PUT', spy.id)); await no('a third person looks', call(spy, F)); await yes('friend looks', call(bob, F)); await no('take the first seat', call(bob, F + '/w', 'PUT', bob.id));
await no('second player moves first', call(bob, F + '/moves/m0', 'PUT', move(0))); await yes('first move', call(ann, F + '/moves/m0', 'PUT', move(0))); await no('two moves in a row', call(ann, F + '/moves/m1', 'PUT', move(1)));
await no('change a move', call(ann, F + '/moves/m0', 'PUT', move(0, 7))); await no('take a move away', call(ann, F + '/moves/m0', 'DELETE')); await no('skip ahead', call(bob, F + '/moves/m3', 'PUT', move(3))); await no('wrong label', call(bob, F + '/moves/m1', 'PUT', move(3)));
await yes('second move', call(bob, F + '/moves/m1', 'PUT', move(1))); await no('a third person moves', call(spy, F + '/moves/m2', 'PUT', move(2)));
await yes('friends type, scrambled', call(ann, F + '/chat/a', 'PUT', say(ann, 'xc2VjcmV0'))); await yes('friends send a picture', call(bob, F + '/chat/b', 'PUT', say(bob, 'e1'))); await no('unscrambled text', call(ann, F + '/chat/c', 'PUT', say(ann, 'hello')));
await no("speak as the other person", call(ann, F + '/chat/d', 'PUT', say(bob, 'p1'))); await no('a third person speaks', call(spy, F + '/chat/e', 'PUT', say(spy, 'p1'))); await no('change what was said', call(ann, F + '/chat/a', 'PUT', say(ann, 'p1'))); await no('a very long message', call(ann, F + '/chat/f', 'PUT', say(ann, 'x'.repeat(1000))));
await yes('a name for friends', call(ann, `${F}/who/${ann.id}`, 'PUT', 'c2VjcmV0')); await no("a name for the other person", call(ann, `${F}/who/${bob.id}`, 'PUT', 'x')); await yes('still here', call(ann, `${F}/on/${ann.id}`, 'PUT', T)); await no('here in the future', call(ann, `${F}/on/${ann.id}`, 'PUT', 9e15));
await no('resign for the other person', call(ann, `${F}/bye/${bob.id}`, 'PUT', 2)); await yes('resign', call(ann, `${F}/bye/${ann.id}`, 'PUT', 2)); await no('move after the end', call(ann, F + '/moves/m2', 'PUT', move(2)));
await no('a third person clears the table', call(spy, F, 'DELETE')); await yes('clear the table', call(bob, F, 'DELETE'));

await yes('open a table for anyone', call(ann, O, 'PUT', { w: ann.id, k: 'xiangqi', at: T, o: true })); await no("wait at someone else's table", call(spy, 'lobby/chess', 'PUT', { u: spy.id, r: room('o'), t: T })); await call(ann, 'lobby/xiangqi', 'DELETE');
const slot = await call(bob, 'lobby/xiangqi'); if (slot.v) await new Promise(r => setTimeout(r, Math.max(0, slot.v.t + 41000 - Date.now())));
await yes('wait for someone', call(ann, 'lobby/xiangqi', 'PUT', { u: ann.id, r: room('o'), t: T })); await yes('someone finds the table', call(bob, 'lobby/xiangqi')); await no('push the other person out', call(spy, 'lobby/xiangqi', 'DELETE'));
await yes('stranger sits down', call(bob, O + '/b', 'PUT', bob.id)); await yes('and clears the waiting place', call(bob, 'lobby/xiangqi', 'DELETE'));
await yes('strangers send ready-made words', call(bob, O + '/chat/a', 'PUT', say(bob, 'p2'))); await no('strangers type', call(bob, O + '/chat/b', 'PUT', say(bob, 'xc2VjcmV0'))); await no('strangers type a phone number', call(bob, O + '/chat/c', 'PUT', say(bob, '0123456789'))); await no('strangers send a name', call(bob, `${O}/who/${bob.id}`, 'PUT', 'x'));
await no('strangers become friends', call(ann, O + '/o', 'DELETE')); await yes('report someone', call(ann, 'reports/r' + run, 'PUT', { by: ann.id, who: bob.id, why: 'rude', t: T })); await no('read the reports', call(bob, 'reports')); await no('report in another name', call(ann, 'reports/q' + run, 'PUT', { by: bob.id, who: ann.id, why: 'rude', t: T }));
await yes('clear it', call(ann, O, 'DELETE')); await yes('block someone', call(ann, `blocks/${ann.id}/${bob.id}`, 'PUT', true)); await no("block in another name", call(bob, `blocks/${ann.id}/${spy.id}`, 'PUT', true)); await no('see who blocked me', call(bob, 'blocks/' + ann.id));
await yes('open another table', call(ann, 'rooms/' + room('p'), 'PUT', { w: ann.id, k: 'chess', at: T })); await no('a blocked player sits down', call(bob, `rooms/${room('p')}/b`, 'PUT', bob.id)); await yes('someone else sits down', call(spy, `rooms/${room('p')}/b`, 'PUT', spy.id)); await yes('clear that too', call(ann, 'rooms/' + room('p'), 'DELETE')); await yes('forget the blocks', call(ann, 'blocks/' + ann.id, 'DELETE')); await yes('delete my profile', call(ann, 'players/' + ann.id, 'DELETE'));
console.log(`playing rules: ${n} checks passed`);
