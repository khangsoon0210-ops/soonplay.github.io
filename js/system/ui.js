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
  today: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5', film: 'M3 5h18v14H3zM10 9l5 3-5 3z', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.500v5M8 14.500v5', next: 'M5 12h13M12 5l7 7-7 7', undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', cup: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2',
};
export const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
export const telHref = n => 'tel:' + String(n).replace(/[^\d+*#]/g, '');

// The teacup: tea rises as he answers (level 0..1).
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
