// Keeps two or more phones of one family the same, through a Firebase Realtime Database (plain HTTPS, no library).
// Every phone keeps its own full copy and works without a connection; changes wait and are sent later.
// The newest saved change of a record wins. Videos stay on the phone they were added on.
import { SYNC } from '../config.js';
import * as S from './store.js';
import { seal, unseal, useKey, randomKey, randomId, newCode, fromCode, cleanCode, goodCode } from './seal.js';
const KEY = 'teatime:link', MIN = 60000, SKIP = /^videos\//;
export const link = { on: false, state: 'off', at: 0, phones: 0 }; // state: off | ok | wait
let L = null, key = null, token = null, es = null, busy = false, retry = 0, wait = 2000, coming = {}; // coming: the newest change of each record now being saved
export const canLink = () => !!(SYNC.apiKey && SYNC.db) && !S.store.shared && !!self.crypto?.subtle;
export const role = () => { try { return localStorage.getItem('teatime:role') || 'player'; } catch { return 'player'; } };
export const setRole = r => { try { localStorage.setItem('teatime:role', r); } catch {} };
export class LinkError extends Error { constructor(why) { super(why); this.why = why; } } // offline | code | server

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const save = () => { try { if (L) localStorage.setItem(KEY, JSON.stringify(L)); else localStorage.removeItem(KEY); } catch {} };
const tell = s => { link.state = s; if (s === 'ok') link.at = Date.now(); S.poke(); };
const name = p => p.replace('/', '~'), path = n => n.replace('~', '/');

export async function http(url, o = {}) {
  let r; try { r = await fetch(url, { ...o, signal: AbortSignal.timeout?.(20000) }); } catch { throw new LinkError('offline'); }
  if (!r.ok) { const e = new LinkError(r.status >= 500 ? 'offline' : 'server'); e.status = r.status; throw e; }
  return r.json();
}
// Each phone gets its own nameless account. No e-mail, no phone number.
async function sign(u) {
  if (!u?.refresh) { const r = await http(`${SYNC.auth}/accounts:signUp?key=${SYNC.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' }); token = { id: r.idToken, till: Date.now() + (r.expiresIn - 300) * 1000 }; return { uid: r.localId, refresh: r.refreshToken }; }
  if (!token || token.till < Date.now()) { const r = await http(`${SYNC.token}/token?key=${SYNC.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(u.refresh) }); token = { id: r.id_token, till: Date.now() + (r.expires_in - 300) * 1000 }; u.refresh = r.refresh_token || u.refresh; }
  return u;
}
const at = p => { const u = new URL(SYNC.db); u.pathname = '/' + p + '.json'; u.searchParams.set('auth', token.id); return u.href; };
const db = (p, method = 'GET', body) => http(at(p), { method, body: body === undefined ? undefined : JSON.stringify(body) });
const NOW = { '.sv': 'timestamp' };

// ---- joining ----
export async function startFamily() {
  const u = await sign(null), fid = randomId(), k = randomKey();
  await db(`families/${fid}/members/${u.uid}`, 'PUT', { at: NOW, role: 'player' });
  L = { ...u, fid, k, seen: {}, dirty: Object.fromEntries(S.paths().filter(p => !SKIP.test(p)).map(p => [p, 1])) }; setRole('player'); save(); await begin();
}
export async function makeCode() {
  await sign(L); const code = newCode(), c = await fromCode(code);
  await db('codes/' + c.id, 'PUT', { fid: L.fid, k: await seal(c.key, L.k, 'pair'), exp: Date.now() + 15 * MIN }); return code;
}
export async function join(text) {
  const code = cleanCode(text); if (!goodCode(code)) throw new LinkError('code');
  const c = await fromCode(code), u = await sign(null), row = await db('codes/' + c.id); if (!row || row.exp < Date.now()) throw new LinkError('code');
  let k; try { k = await unseal(c.key, row.k, 'pair'); } catch { throw new LinkError('code'); }
  await db(`families/${row.fid}/members/${u.uid}`, 'PUT', { at: NOW, role: 'family', code: c.id });
  db('codes/' + c.id, 'DELETE').catch(() => {});       // a code works once
  await S.clear(); L = { ...u, fid: row.fid, k, seen: {}, dirty: {} }; setRole('family'); save(); await begin(true);
}
export async function leave(erase) {
  if (L) { await sign(L); if (!erase) erase = Object.keys(await db(`families/${L.fid}/members`) || {}).length < 2; if (erase) /* the last phone takes the online copy with it: nobody could read it any more */ await db(`families/${L.fid}`, 'DELETE'); else await db(`families/${L.fid}/members/${L.uid}`, 'DELETE'); }
  forget();
}
// The nameless account goes too. Best effort: without a connection it stays behind, tied to nothing.
function forget() { if (token) http(`${SYNC.auth}/accounts:delete?key=${SYNC.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: token.id }) }).catch(() => {}); stop(); L = null; key = null; token = null; save(); link.on = false; tell('off'); }

// ---- staying the same ----
export async function openLink() { L = load(); if (!L || !canLink()) { L = null; return; } await begin(); }
async function begin(first) {
  key = await useKey(L.k); link.on = true; S.store.onWrite = wrote; tell('wait'); addEventListener('online', again); document.addEventListener('visibilitychange', again);
  if (first) { await sign(L); await takeAll(await db(`families/${L.fid}/docs`)); tell('ok'); }
  listen(); push();
}
const again = () => { if (link.on && document.visibilityState === 'visible') { wait = 2000; if (!es || es.readyState === 2) listen(); push(); } };
function stop() { es?.close(); es = null; coming = {}; clearTimeout(retry); S.store.onWrite = null; removeEventListener('online', again); document.removeEventListener('visibilitychange', again); }
const later = () => { clearTimeout(retry); retry = setTimeout(() => { listen(); push(); }, wait); wait = Math.min(wait * 2, 5 * MIN); };

async function listen() {
  es?.close(); es = null; const me = L; if (!me) return;
  try { await sign(me); save(); } catch (e) { tell('wait'); if (e.status === 400) return; return later(); }
  if (L !== me) return;
  const s = es = new EventSource(at(`families/${me.fid}/docs`)), gone = () => { s.close(); if (es === s) es = null; };
  s.addEventListener('put', async e => { const { path: p, data } = JSON.parse(e.data); wait = 2000; if (p === '/') await takeAll(data); else { const n = p.split('/')[1]; if (p.split('/').length === 2) await take(n, data); } if (L === me) tell('ok'); });
  s.addEventListener('patch', async e => { const { path: p, data } = JSON.parse(e.data); if (p === '/') for (const n in data) await take(n, data[n]); });
  s.addEventListener('auth_revoked', () => { token = null; gone(); later(); });
  s.addEventListener('cancel', () => { gone(); check(); });
  s.onerror = () => { gone(); tell('wait'); check(); };
}
// Were we removed from the family, or is it just the connection?
async function check() { try { await sign(L); const m = await db(`families/${L.fid}/members`); link.phones = Object.keys(m || {}).length; later(); } catch (e) { if (e.status === 401 || e.status === 403) { if (token?.fresh) return forget(); token = null; try { await sign(L); token.fresh = true; } catch {} } later(); } }
async function takeAll(all) { for (const n in all || {}) await take(n, all[n]); db(`families/${L?.fid}/members`).then(m => { link.phones = Object.keys(m || {}).length; S.poke(); }).catch(() => {}); }
async function take(n, row) {
  const p = path(n); if (!L || !row || L.dirty[p] || (L.seen[p] || 0) >= row.t || (coming[p] || 0) > row.t) return; // ours is newer, or we have it
  coming[p] = row.t;
  try { const v = row.d ? null : await unseal(key, row.v, L.fid + n); if (!L || L.dirty[p] || coming[p] !== row.t) return; const me = L; if (await S.arrive(p, v) && L === me) { L.seen[p] = Math.max(L.seen[p] || 0, row.t); save(); } /* not saved: it is asked for again next time */ } catch { /* damaged or not ours: leave our copy alone */ }
}
function wrote(p) { if (!L || SKIP.test(p)) return; L.dirty[p] = (L.dirty[p] || 0) + 1; save(); clearTimeout(wrote.t); wrote.t = setTimeout(push, 300); }
async function push() {
  if (busy || !L) return; busy = true; const me = L;
  try {
    for (let p; L === me && (p = Object.keys(me.dirty)[0]);) {
      await sign(me); const n = name(p), was = me.dirty[p], v = S.get(p);
      const r = await db(`families/${me.fid}/docs/${n}`, 'PUT', v === undefined ? { t: NOW, d: true } : { t: NOW, v: await seal(key, v, me.fid + n) });
      me.seen[p] = r.t; if (me.dirty[p] === was) delete me.dirty[p]; save();
    }
    if (L === me) tell('ok');
  } catch (e) { if (L === me) { tell('wait'); if (e.status === 401 || e.status === 403) check(); else later(); } } finally { busy = false; }
}
export const waiting = () => L ? Object.keys(L.dirty).length : 0;
