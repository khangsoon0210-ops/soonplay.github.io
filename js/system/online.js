// Playing with another person, through the same Firebase database as link.js but a separate nameless account.
// The rules in firebase/database.rules.json keep the order of moves, and stop strangers from typing anything.
//  - with a code (friends, family): the table is found with the code, and what they type is scrambled with it
//  - with a stranger: only ready-made words and pictures
import { SYNC } from '../config.js';
import * as S from './store.js';
import { http } from './link.js';
import { seal, unseal, useKey, randomId, newCode, fromCode, cleanCode, goodCode } from './seal.js';
import { WAYS } from '../content/people.js';

const KEY = 'teatime:play', NOW = { '.sv': 'timestamp' };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let P = load(), token = null; // { uid, refresh, blocked: [uid], game: the unfinished one }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* blocked: a new account next time */ } };
export const ready = () => !!(SYNC.apiKey && SYNC.db) && !!self.crypto?.subtle && !!self.EventSource;
// off | friends | all. The family decides; strangers only after they say so.
export const allowed = () => ready() ? WAYS.includes(S.settings().online) ? S.settings().online : 'friends' : 'off';
export const uid = () => P.uid;
export const unfinished = () => P.game || null;

async function sign() {
  if (!P.refresh) { const r = await http(`${SYNC.auth}/accounts:signUp?key=${SYNC.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' }); token = { id: r.idToken, till: Date.now() + (r.expiresIn - 300) * 1000 }; P.uid = r.localId; P.refresh = r.refreshToken; save(); }
  else if (!token || token.till < Date.now()) { const r = await http(`${SYNC.token}/token?key=${SYNC.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(P.refresh) }); token = { id: r.id_token, till: Date.now() + (r.expires_in - 300) * 1000 }; P.refresh = r.refresh_token || P.refresh; save(); }
}
const at = p => { const u = new URL(SYNC.db); u.pathname = `/play/${p}.json`; u.searchParams.set('auth', token.id); return u.href; };
export async function db(p, method = 'GET', body) { await sign(); return http(at(p), { method, body: body === undefined ? undefined : JSON.stringify(body) }); }

// Keeps a live copy of one place in the database and calls f with it after every change. Comes back by itself after a lost connection.
function put(tree, path, v) { const ks = path.split('/').filter(Boolean); if (!ks.length) return v; const root = tree && typeof tree === 'object' ? tree : {}; let o = root; for (const k of ks.slice(0, -1)) o = o[k] && typeof o[k] === 'object' ? o[k] : (o[k] = {}); if (v === null) delete o[ks.at(-1)]; else o[ks.at(-1)] = v; return root; }
export function watch(p, f, lost = () => {}) {
  let es, tree = null, dead = false, wait = 1000, t;
  const later = () => { es?.close(); if (dead) return; lost(true); clearTimeout(t); t = setTimeout(open, wait); wait = Math.min(wait * 2, 30000); };
  async function open() {
    try { await sign(); } catch { return later(); } if (dead) return; const s = es = new EventSource(at(p));
    const got = (k, e) => { if (dead || es !== s) return; const { path, data } = JSON.parse(e.data); if (k === 'put') tree = put(tree, path, data); else for (const x in data) tree = put(tree, `${path}/${x}`, data[x]); wait = 1000; lost(false); f(tree); };
    s.addEventListener('put', e => got('put', e)); s.addEventListener('patch', e => got('patch', e));
    s.addEventListener('auth_revoked', () => { token = null; later(); }); s.addEventListener('cancel', () => { es?.close(); if (!dead) f(null); }); s.onerror = later;
  }
  const back = () => { if (document.visibilityState === 'visible' && (!es || es.readyState === 2)) { wait = 1000; clearTimeout(t); open(); } };
  document.addEventListener('visibilitychange', back); addEventListener('online', back); open();
  return () => { dead = true; clearTimeout(t); es?.close(); document.removeEventListener('visibilitychange', back); removeEventListener('online', back); };
}

// ---- who I am: picks from lists, see content/people.js ----
export const me = () => { const p = S.get('app/player') || {}; return { n: p.n ?? -1, a: p.a ?? 0, l: p.l || [], g: p.g || 0, w: p.w || 0, name: p.name || '' }; };
export const saveMe = x => S.put('app/player', { ...me(), ...x });
export async function sendMe() { const m = me(); await sign(); const old = await db('players/' + P.uid); await db('players/' + P.uid, 'PUT', { n: Math.max(0, m.n), a: m.a, l: m.l.join(','), g: m.g, w: m.w, s: old?.s || NOW }); }
export const look = id => db('players/' + id);
// Deletes the online profile and the nameless account.
export async function forget() {
  if (P.refresh) try { await sign(); await db('players/' + P.uid, 'DELETE'); await db('blocks/' + P.uid, 'DELETE').catch(() => {}); await http(`${SYNC.auth}/accounts:delete?key=${SYNC.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: token.id }) }); } catch { /* offline: tied to nothing and nobody */ }
  P = {}; token = null; try { localStorage.removeItem(KEY); } catch { /* blocked */ }
}

// ---- finding each other ----
const remember = g => { P.game = g; save(); };
export function endGame() { delete P.game; save(); }
export async function openTable(kind) { // a table for a friend: they need the code
  await sendMe(); const code = newCode(), c = await fromCode(code, 'tea-time/play/v1'), g = { id: c.id, kind, side: 1, key: c.raw };
  await db('rooms/' + g.id, 'PUT', { w: P.uid, k: kind, at: NOW }); return { code, g };
}
export async function sitDown(text) {
  const code = cleanCode(text); if (!goodCode(code)) return null; await sendMe(); const c = await fromCode(code, 'tea-time/play/v1');
  try { await db(`rooms/${c.id}/b`, 'PUT', P.uid); } catch (e) { if (e.why === 'offline') throw e; return null; } // no such table, or taken
  const r = await db('rooms/' + c.id); const g = { id: c.id, kind: r.k, side: -1, key: c.raw }; remember(g); return g;
}
// Waits until someone sits down. Returns a way to give up.
export function waitFor(g, found, gone) { let done = false; const stop = watch('rooms/' + g.id, r => { if (done) return; if (r?.b) { done = true; stop(); remember(g); found(g); } else if (!r) { done = true; stop(); gone(); } }); return drop => { if (done) return; done = true; stop(); if (drop) db('rooms/' + g.id, 'DELETE').catch(() => {}); }; }
// A stranger: sit down with whoever is waiting, else wait there ourselves.
export function findSomeone(kind, found, failed) {
  let dead = false, mine = null, stop = null, t; const tried = new Set();
  const round = async () => {
    try {
      const slot = await db('lobby/' + kind); if (dead) return;
      if (slot && slot.u !== P.uid && !tried.has(slot.r) && !(P.blocked || []).includes(slot.u) && Date.now() - slot.t < 25000) { // older than that: they closed the app
        tried.add(slot.r); try { await db(`rooms/${slot.r}/b`, 'PUT', P.uid); await db('lobby/' + kind, 'DELETE').catch(() => {}); if (dead) return void db('rooms/' + slot.r, 'DELETE').catch(() => {}); clear(true); const g = { id: slot.r, kind, side: -1 }; remember(g); return found(g); } catch (e) { if (e.why === 'offline') throw e; } // someone was quicker
      }
      if (!mine) { mine = { id: randomId(), kind, side: 1 }; await db('rooms/' + mine.id, 'PUT', { w: P.uid, k: kind, at: NOW, o: true }); if (dead) return clear(true); stop = waitFor(mine, g => { if (!dead) { clear(false); found(g); } }, () => {}); }
      if (!slot || slot.u === P.uid || Date.now() - slot.t > 42000) await db('lobby/' + kind, 'PUT', { u: P.uid, r: mine.id, t: NOW }).catch(e => { if (e.why === 'offline') throw e; });
      t = setTimeout(round, slot && slot.u !== P.uid ? 4000 : 12000);
    } catch (e) { if (!dead) { clear(true); failed(e); } }
  };
  function clear(drop) { if (dead) return; dead = true; clearTimeout(t); stop?.(drop); if (mine) db('lobby/' + kind).then(s => { if (s?.u === P.uid) return db('lobby/' + kind, 'DELETE'); }).catch(() => {}); }
  sendMe().then(round, e => { if (!dead) failed(e); }); return () => clear(true);
}

// ---- at the table ----
// on: { start(moves, other), move(m, n), said({ mine, pic, word, text }), away(bool), bye(how), lost(bool), gone() }
export function sitAt(g, on) {
  let first = true, played = 0, heard = new Set(), dead = false, key = null, last = 0, away = false, over = false, chain = Promise.resolve(), sent = 0, known = '', told = false; /* told: the other person knows we are done */ const R = 'rooms/' + g.id;
  const count = r => { let n = 0; while (r.moves?.['m' + n]) n++; return n; }, joined = Date.now();
  async function got(r) {
    if (dead) return; if (!r || !r.b) { if (!over) on.gone(); return; } const other = r.w === P.uid ? r.b : r.w, n = count(r);
    if (first) {
      first = false; played = n; if (g.key) key = await useKey(g.key); let name = '';
      if (key && r.who?.[other]) name = await unseal(key, r.who[other], g.id + other).catch(() => '');
      const card = await look(other).catch(() => null); if (dead) return; known = name; on.start([...Array(n)].map((_, i) => r.moves['m' + i].m), { ...card, id: other, name });
      if (key && me().name) db(`${R}/who/${P.uid}`, 'PUT', await seal(key, me().name, g.id + P.uid)).catch(() => {});
    }
    if (key && !known && r.who?.[other]) { known = await unseal(key, r.who[other], g.id + other).catch(() => ''); if (known) on.named?.(known); }
    for (; played < n; played++) { const x = r.moves['m' + played]; if ((x.i % 2 ? -1 : 1) !== g.side) on.move(x.m, x.i); }
    for (const [k, c] of Object.entries(r.chat || {}).sort((a, b) => a[1].t - b[1].t)) {
      if (heard.has(k)) continue; heard.add(k); const old = c.t < joined - 5000; let x = { mine: c.u === P.uid, old };
      if (/^[pe]\d/.test(c.m)) x[c.m[0] === 'p' ? 'word' : 'pic'] = +c.m.slice(1); else { if (!key) continue; try { x.text = String(await unseal(key, c.m.slice(1), g.id)).slice(0, 200); } catch { continue; } }
      if (!dead) on.said(x);
    }
    last = r.on?.[other] || r.at; if (r.bye?.[other] && !over) { over = true; on.bye(r.bye[other]); }
  }
  const stop = watch(R, r => { const copy = structuredClone(r); chain = chain.then(() => got(copy)).catch(e => console.error('table', e)); }, x => on.lost(x));
  const beat = () => { if (document.visibilityState === 'visible') db(`${R}/on/${P.uid}`, 'PUT', NOW).catch(() => {}); const a = !over && Date.now() - Math.max(last, joined) > 70000; if (a !== away) { away = a; on.away(a); } };
  const timer = setInterval(beat, 25000); setTimeout(beat, 800);
  const say = m => db(`${R}/chat/${(Date.now().toString(36) + randomId(6))}`, 'PUT', { u: P.uid, t: NOW, m });
  return {
    friend: !!g.key,
    // tried again until it is there: a move must never be lost
    async play(m, n) { for (let w = 800; !dead; w = Math.min(w * 2, 15000)) try { await db(`${R}/moves/m${n}`, 'PUT', { i: n, m }); return; } catch (e) { if (e.why !== 'offline') { const x = await db(`${R}/moves/m${n}`).catch(() => null); if (x?.m === m || over) return; } on.lost(true); await new Promise(r => setTimeout(r, w)); } },
    word: i => say('p' + i), pic: i => say('e' + i),
    async text(t) { if (!key || Date.now() - sent < 700) return false; sent = Date.now(); await say('x' + await seal(key, t.slice(0, 200), g.id)); return true; },
    resign() { over = told = true; return db(`${R}/bye/${P.uid}`, 'PUT', 2); },
    async report(who, why) { P.blocked = [...new Set([...(P.blocked || []), who])].slice(-200); save(); await db(`blocks/${P.uid}/${who}`, 'PUT', true).catch(() => {}); /* the server keeps them away from our tables */ if (why) await db('reports/' + Date.now().toString(36) + randomId(6), 'PUT', { by: P.uid, who, why, t: NOW }); },
    // done with the game: whoever leaves last clears the table, and the words with it
    async leave(finished) { dead = true; clearInterval(timer); stop(); if (!finished) return; endGame(); try { if (!told) await db(`${R}/bye/${P.uid}`, 'PUT', 1).catch(() => {}); const r = await db(R); if (r && Object.keys(r.bye || {}).length > 1) await db(R, 'DELETE'); } catch { /* already gone */ } },
    finished() { over = true; },
  };
}
