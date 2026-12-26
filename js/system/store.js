// All saved data goes through here: documents at "collection/id". Two places it can live:
//  - this device: disk.js. link.js can then keep the family's phones the same.
//  - shared: the preview host's database, when the page is opened there
import { DEFAULTS } from './nudge.js';
import { WHO } from '../content/who.js';
import * as disk from './disk.js';
const COLS = ['app', 'people', 'sessions', 'videos', 'tasks', 'done', 'notes'];
const docs = new Map(), subs = new Set(), pending = new Map(), unsaved = new Map();
export const store = { shared: false, ready: false, error: '', assets: null, onWrite: null };
const emit = () => subs.forEach(f => f());
export const onChange = f => (subs.add(f), () => subs.delete(f));
export const get = p => docs.get(p);
export const list = c => [...docs].filter(([k]) => k.startsWith(c + '/')).map(([k, v]) => ({ ...v, id: k.slice(c.length + 1) }));
// Fills the gaps: the name to use, and a first reminder message that fits the person.
export const settings = () => {
  const o = { ...DEFAULTS, ...docs.get('app/settings') }, call = o.call || o.dad || WHO[o.who || 'other'].call, me = o.who === 'me';
  return { ...o, call, phone: o.phone || o.dadPhone || '', msg: o.msg || (me ? { en: 'Tea is ready. Shall we have five minutes?', zh: '茶泡好了，休息五分钟吧？' } : { en: `${call.en}, can you help me with something? Just five minutes.`, zh: `${call.zh}，帮我一个忙好吗？五分钟就好。` }) };
};
export const sessions = () => list('sessions').sort((a, b) => a.start - b.start);
export const people = () => list('people').sort((a, b) => (a.made || 0) - (b.made || 0));
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

let backend;
const local = {
  async open() {
    const r = await disk.open((p, v) => { if (v === undefined) docs.delete(p); else docs.set(p, v); emit(); });
    for (const [k, v] of r.docs) docs.set(k, v); store.error = r.error;
  },
  // true once the record is safely on the phone. What failed is remembered, shown, and tried again when room is made.
  async put(p) {
    const was = unsaved.has(p);
    try { await disk.write(p, () => docs.get(p)); unsaved.delete(p); } catch (e) { unsaved.set(p, e?.name === 'QuotaExceededError' ? 'full' : 'save'); }
    const err = [...unsaved.values()][0] || '', known = !['', 'full', 'save'].includes(store.error); if (was !== unsaved.has(p) || !known && store.error !== err) { if (!known) store.error = err; emit(); }
    return !unsaved.has(p);
  },
  async del(p) { const ok = await this.put(p); if (ok) for (const q of [...unsaved.keys()]) await this.put(q); return ok; },
};
// Did this record really reach the phone (or the shared database)? Ask before promising "already taken".
export const saved = p => store.shared ? !['save', 'full', 'lost'].includes(store.error) : !unsaved.has(p) && !['storage', 'lost'].includes(store.error);
const shared = db => ({
  open: () => new Promise(done => {
    const seen = new Set(), late = setTimeout(() => { store.error = 'slow'; emit(); }, 10000);
    for (const c of COLS) {
      const q = c === 'sessions' ? db.collection(c).orderBy('start', 'desc').limit(120) : db.collection(c);
      q.onSnapshot(snap => {
        const have = new Set(snap.docs.map(d => c + '/' + d.id));
        for (const k of [...docs.keys()]) if (k.startsWith(c + '/') && !have.has(k) && !pending.has(k)) docs.delete(k);
        for (const d of snap.docs) if (!pending.has(c + '/' + d.id)) docs.set(c + '/' + d.id, d.data());
        if (!snap.metadata.fromCache) { seen.add(c); if (seen.size === COLS.length) { clearTimeout(late); if (store.error === 'slow') store.error = ''; done(); } }
        emit();
      }, () => { clearTimeout(late); store.error = 'lost'; emit(); });
    }
  }),
  // one write at a time per document; the newest value wins
  async put(p, v) {
    const busy = pending.has(p); pending.set(p, v); if (busy) return;
    for (let tries = 0; ;) {
      const cur = pending.get(p);
      try { await (cur === null ? db.doc(p).delete() : db.doc(p).set(cur)); tries = 0; if (store.error === 'save') { store.error = ''; emit(); } }
      catch (e) { if (e?.code === 'unavailable' && tries++ < 3) { await new Promise(r => setTimeout(r, 800 + Math.random() * 1500)); continue; } store.error = e?.code === 'quota_exceeded' ? 'full' : 'save'; pending.delete(p); emit(); return; }
      if (pending.get(p) === cur) { pending.delete(p); return; }
    }
  },
  del(p) { return this.put(p, null); },
});

export async function open() {
  const use = n => Promise.race([self.claude.use(n), new Promise(r => setTimeout(r, 12000, null))]).catch(() => null);
  const db = self.claude?.use ? await use('db') : null;
  store.shared = !!db; backend = db ? shared(db) : local;
  if (db) use('assets').then(a => { store.assets = a; emit(); });
  await backend.open(); store.ready = true; emit();
}
export function put(p, v) { if (!store.ready) return; const c = JSON.parse(JSON.stringify(v)); docs.set(p, c); backend.put(p, c); store.onWrite?.(p); emit(); }
export function del(p) { if (!store.ready) return; docs.delete(p); backend.del(p); store.onWrite?.(p); emit(); }
// ---- for link.js: changes that came from another phone ----
export const paths = () => [...docs.keys()];
// Resolves to true when there is nothing left to do for it: saved, or not something we keep.
export async function arrive(p, v) { if (!/^(app|people|sessions|tasks|done|notes)\/[\w-]{1,60}$/.test(p)) return true; if (v === null) docs.delete(p); else if (v && typeof v === 'object' && !Array.isArray(v)) docs.set(p, v); else return true; emit(); return v === null ? local.del(p) : local.put(p); }
export async function clear() { docs.clear(); unsaved.clear(); await disk.wipe(); emit(); }
// Everything on this phone, videos and choices too. Only for a phone that is not linked.
export async function erase() {
  await clear(); await idb('readwrite', s => s.clear()).catch(() => {});
  for (const k of ['teatime:lang', 'teatime:role', 'teatime:link', 'teatime:board-chess', 'teatime:board-xiangqi']) try { localStorage.removeItem(k); } catch { /* blocked */ }
}
export const poke = () => emit();
// Everything except videos, as one file the family can keep or move to another phone.
export const backup = () => JSON.stringify({ app: 'tea-time', v: 1, at: Date.now(), docs: Object.fromEntries([...docs].filter(([k]) => !k.startsWith('videos/') && k !== 'app/nudge')) });
export function restore(text) {
  const o = JSON.parse(text); if (o?.app !== 'tea-time' || typeof o.docs !== 'object') throw new Error('not a backup');
  const ok = Object.entries(o.docs).filter(([k, v]) => /^(app|people|sessions|tasks|done|notes)\/[\w.-]{1,60}$/.test(k) && v && typeof v === 'object' && !Array.isArray(v));
  for (const [k, v] of ok) put(k, v); return ok.length;
}
export const saveSettings = patch => put('app/settings', { ...docs.get('app/settings'), ...patch });

// ---- photos and videos ----
export const canUpload = () => !store.shared || !!store.assets;
const idb = (mode, f) => new Promise((ok, no) => {
  const o = indexedDB.open('teatime-files', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onerror = () => no(o.error);
  o.onsuccess = () => { const r = f(o.result.transaction('f', mode).objectStore('f')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); };
});
export async function savePhoto(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 640 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  if (!store.shared) return c.toDataURL('image/jpeg', .8);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .82));
  return '/_blob/' + (await store.assets.upload(blob)).id;
}
export async function saveVideo(file) {
  if (store.shared) return '/_blob/' + (await store.assets.upload(file)).id;
  const k = newId(); await idb('readwrite', s => s.put(file, k)); return 'idb:' + k;
}
export async function videoUrl(src) { return src.startsWith('idb:') ? URL.createObjectURL(await idb('readonly', s => s.get(src.slice(4)))) : src; }
export const safeSrc = s => /^(data:image\/(jpeg|png|webp);|\/_blob\/[\w.-]+$|idb:\w+$|blob:)/.test(s || '') ? s : '';
