import { settings } from './store.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let forced = '';
try { forced = localStorage.getItem('teatime:lang') || ''; } catch {}
export const lang = () => forced || settings().lang;
export function setLang(l) { forced = l; try { localStorage.setItem('teatime:lang', l); } catch {} document.documentElement.lang = l === 'zh' ? 'zh-Hans' : 'en'; }
export const L = (en, zh) => lang() === 'zh' ? zh : en;
export const T = b => b ? b[lang()] ?? b.en : '';
const P = {
  sound: 'M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12', phone: 'M6 3h4l2 5-2.5 1.8a12 12 0 0 0 5 5L16.2 12.3 21 14.500v4A2.5 2.5 0 0 1 18.5 21 15.5 15.5 0 0 1 3 5.5 2.5 2.5 0 0 1 6 3z',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4', close: 'M6 6l12 12M18 6L6 18', check: 'M4 12.500l5.5 5.500L20 7', people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-2a7 7 0 0 1 14 0v2M16 3.500a4 4 0 0 1 0 7M18.5 13.500A7 7 0 0 1 22 19v2',
  bulb: 'M9 18h6M10 21.500h4M8.500 15a6.500 6.500 0 1 1 7 0v0H8.500z', today: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5', film: 'M3 5h18v14H3zM10 9l5 3-5 3z', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.500v5M8 14.500v5', back: 'M15 5l-7 7 7 7', heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z', share: 'M12 15V4M8 8l4-4 4 4M5 12v8h14v-8', save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-7h8v7', next: 'M5 12h13M12 5l7 7-7 7', undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', cup: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2',
};
export const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
export const telHref = n => 'tel:' + String(n).replace(/[^\d+*#]/g, '');

// Shaky hands tap twice. When the first tap brings a new screen, the second must not press whatever is there now.
let changed = 0, tapped = { t: -1e4, x: 0, y: 0 };
export const fresh = () => { changed = performance.now(); };
self.document?.addEventListener('click', e => {
  const t = performance.now(), again = t - tapped.t < 380 && changed >= tapped.t && Math.hypot(e.clientX - tapped.x, e.clientY - tapped.y) < 44 && (e.clientX || e.clientY);
  if (again) { e.preventDefault(); e.stopImmediatePropagation(); } else tapped = { t, x: e.clientX, y: e.clientY };
}, true);

// A new screen settles in gently. Only for a real change of screen: redraws in place must not move under a finger.
export function enter(el) { fresh(); el.removeAttribute('data-enter'); void el.offsetWidth; el.dataset.enter = '1'; clearTimeout(enter.t); enter.t = setTimeout(() => el.removeAttribute('data-enter'), 700); }

// The teacup: tea rises with each answer (level 0..1).
export const cup = (level = 0, steam = false) => {
  const y = 176 - level * 92;
  return `<svg class="cup" viewBox="0 0 320 250" aria-hidden="true"><defs><clipPath id="in"><path d="M62 78H246Q242 160 204 186H104Q66 160 62 78Z"/></clipPath></defs>
  <ellipse cx="156" cy="228" rx="138" ry="15" fill="var(--shade)"/><ellipse cx="154" cy="216" rx="122" ry="15" fill="#fff"/><path d="M32 216q122 30 244 0q-20 22-122 22T32 216z" fill="#dfe6ea"/><path d="M62 212q92 16 184 0" stroke="#c1281d" stroke-width="3" fill="none"/>
  <path d="M242 96q52-10 52 30t-64 40" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"/><path d="M248 106q32-6 34 20t-46 32" fill="none" stroke="#dfe6ea" stroke-width="4"/>
  <path d="M52 66H256Q254 172 208 204H100Q54 172 52 66Z" fill="#fff"/><g clip-path="url(#in)"><rect x="50" y="70" width="210" height="130" fill="#eef2f3"/><rect class="tea" x="50" y="${y}" width="210" height="140" fill="#b4541a"/><rect class="tea" x="50" y="${y}" width="210" height="9" fill="#d98236"/></g>
  <path d="M52 66H256l-1 12H53z" fill="#c1281d"/><path d="M218 78h26q-4 82-38 112h-18q26-34 30-112z" fill="#fff" opacity=".35"/>
  <g fill="none" stroke="#c1281d" stroke-width="3.5" stroke-linecap="round"><path d="M112 206h84"/></g>
  ${steam ? `<g class="steam" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M112 48q14-13 0-24t0-22"/><path d="M154 44q14-13 0-24t0-22"/><path d="M196 48q14-13 0-24t0-22"/></g>` : ''}</svg>`;
};

// A simple portrait for the set-up tiles.
export const face = (g, k = '') => {
  const old = /grand|gong|po/.test(k), hair = old ? '#d9d4cd' : '#5a4a42', f = g === 'f', top = { m: '#40597a', f: '#a5446a', n: '#2f8a4c', y: '#b4541a' }[g];
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><path d="M14 100Q16 72 50 72T86 100Z" fill="${top}"/>${f ? `<circle cx="50" cy="15" r="11" fill="${hair}"/><path d="M22 58Q16 18 50 18T78 58Q74 68 68 66H32Q26 68 22 58Z" fill="${hair}"/>` : ''}<path d="M42 62h16v14q-8 7-16 0z" fill="#e2ab84"/><ellipse cx="50" cy="47" rx="22" ry="25" fill="#f0c19c"/>${f ? `<path d="M28 42Q32 24 50 24T72 42Q58 40 50 31Q42 40 28 42Z" fill="${hair}"/>` : g === 'm' && old ? `<path d="M27 48Q24 30 34 27Q28 38 31 48ZM73 48Q76 30 66 27Q72 38 69 48Z" fill="${hair}"/>` : `<path d="M27 44Q24 20 50 20T73 44Q68 34 60 32Q44 36 34 31Q30 36 27 44Z" fill="${hair}"/>`}
  ${old ? '<g fill="none" stroke="#2a1a10" stroke-width="2.2"><circle cx="41" cy="47" r="7"/><circle cx="59" cy="47" r="7"/><path d="M48 47h4"/></g>' : ''}<circle cx="41" cy="47" r="2.3" fill="#2a1a10"/><circle cx="59" cy="47" r="2.3" fill="#2a1a10"/><path d="M42 59q8 7 16 0" fill="none" stroke="#a8553d" stroke-width="2.6" stroke-linecap="round"/></svg>`;
};
