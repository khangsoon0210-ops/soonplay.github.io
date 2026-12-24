// Where records live on this phone: one entry per record in IndexedDB, so a big photo can never stop a small record
// (a medicine tick, a play record) from being saved. A write counts as saved only once the phone says so.
// Before version 6 everything was one localStorage entry of about 5 MB, full after some 60 photos. It is moved over once.
// Where IndexedDB is blocked, that old place is still used, one record at a time.
const OLD = 'teatime:v1', MOVED = 'teatime:moved', BOX = 'docs';
let db = null, kept = {}, other = () => {}, chan = null;
const nap = ms => new Promise(r => setTimeout(r, ms));
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* blocked */ } return null; };

const connect = () => new Promise((ok, no) => {
  const o = indexedDB.open('teatime', 1); o.onupgradeneeded = () => o.result.createObjectStore(BOX); o.onerror = () => no(o.error); o.onblocked = () => no(new Error('blocked'));
  o.onsuccess = () => { const d = o.result; d.onclose = () => { if (db === d) db = null; }; d.onversionchange = () => { d.close(); if (db === d) db = null; }; ok(d); };
});
const run = (mode, f) => new Promise((ok, no) => {
  const t = db.transaction(BOX, mode, { durability: 'strict' }); let r; t.oncomplete = () => ok(r?.result); t.onabort = () => no(t.error || new Error('aborted')); r = f(t.objectStore(BOX));
});
const all = async () => { const out = new Map(); await run('readonly', s => { const c = s.openCursor(); c.onsuccess = () => { const x = c.result; if (x) { out.set(x.key, x.value); x.continue(); } }; }); return out; };

// Gives back every record, and whether something is wrong: '' | 'storage' (nothing can be saved) | 'lost' (records exist but cannot be read now)
export async function open(onOther = () => {}) {
  other = onOther; const text = ls(OLD); let old = {};
  try { old = JSON.parse(text || '{}') || {}; } catch { /* damaged */ }
  for (let i = 0; i < 3 && !db; i++) try { db = await connect(); } catch { await nap(300); }
  if (db) try {
    const have = await all(), move = Object.entries(old).filter(([k]) => !have.has(k));   // what is already there is newer
    if (move.length) await run('readwrite', s => { let r; for (const [k, v] of move) r = s.put(v, k); return r; });
    ls(MOVED, '1'); if (text) ls(OLD, null);                                               // only after the copy is safe
    if (self.AndroidApp) navigator.storage?.persist?.().catch(() => {});
    try { chan = new BroadcastChannel('teatime'); chan.onmessage = e => other(e.data.p, e.data.v); chan.unref?.(); } catch { /* one page only */ }
    return { docs: new Map([...have, ...move]), error: '' };
  } catch { db?.close(); db = null; }
  kept = old; let error = ls(MOVED) ? 'lost' : ''; try { localStorage.setItem('teatime:try', '1'); localStorage.removeItem('teatime:try'); } catch (e) { if (e?.name !== 'QuotaExceededError') error ||= 'storage'; }
  self.addEventListener?.('storage', e => { if (e.key !== OLD) return; const was = kept; try { kept = JSON.parse(e.newValue || '{}'); } catch { return; } for (const k of new Set([...Object.keys(was), ...Object.keys(kept)])) if (JSON.stringify(was[k]) !== JSON.stringify(kept[k])) other(k, kept[k]); });
  return { docs: new Map(Object.entries(old)), error };
}

const viaOld = change => { const next = change({ ...kept }); localStorage.setItem(OLD, JSON.stringify(next)); kept = next; };
// `now()` gives the record as it is at that moment (undefined = remove it), so a second try never brings back an older one.
export async function write(p, now) {
  if (!db && !ls(MOVED)) { const v = now(); return viaOld(o => { if (v === undefined) delete o[p]; else o[p] = v; return o; }); }
  let v; const go = () => run('readwrite', s => { v = now(); return v === undefined ? s.delete(p) : s.put(v, p); });
  try { db ||= await connect(); await go(); } catch (e) { if (e?.name === 'QuotaExceededError') throw e; db = null; db = await connect(); await go(); } // the phone may have closed it
  chan?.postMessage({ p, v });
}
export async function wipe() { if (!db && !ls(MOVED)) return viaOld(() => ({})); db ||= await connect(); await run('readwrite', s => s.clear()); }
