// Drawing helpers shared by the animated stories.
import { shape } from './picture.js';
import { B, opt } from './kit.js';
import { WHO } from './who.js';

export const COL = { red: ['#d23b2a', 'Red', '红色'], blue: ['#2563b8', 'Blue', '蓝色'], yellow: ['#f0b81c', 'Yellow', '黄色'], green: ['#2f8a4c', 'Green', '绿色'] };
export const col = k => opt(B(COL[k][1], COL[k][2])), swatch = k => ({ ...col(k), color: COL[k][0] });
export const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
export const between = (t, a, b) => (t - a) / (b - a);

// a person seen from the side; (x,y) is the ground under the feet
export function person(x, y, { coat, hat, hair = '#3a2a22', legs = '#41495a', walk = 0, dir = 1, arm = 0, dress, bun, small }) {
  const s = Math.sin(walk * 7) * (walk ? 11 : 0);
  return `<g transform="translate(${x.toFixed(1)} ${y}) scale(${dir * (small || 1)} ${small || 1})"><ellipse cx="0" cy="1" rx="22" ry="4" fill="#000" opacity=".16"/>
  <path d="M-4-42L${-5 - s} -2M4-42L${5 + s} -2" stroke="${legs}" stroke-width="9" stroke-linecap="round"/><path d="M${-9 - s} 0h12M${1 + s} 0h12" stroke="#2b211c" stroke-width="6" stroke-linecap="round"/>
  <path d="M-15-${dress ? 26 : 38}Q-17-84 0-86Q17-84 15-${dress ? 26 : 38}Z" fill="${coat}"/><path d="M4-${dress ? 26 : 38}Q14-60 6-85Q18-82 15-${dress ? 26 : 38}Z" fill="#000" opacity=".12"/>
  <g transform="rotate(${-arm} 2 -76)"><path d="M2-76L10-46" stroke="${coat}" stroke-width="10" stroke-linecap="round"/><circle cx="11" cy="-43" r="5" fill="#f0c19c"/></g>
  <circle cx="1" cy="-101" r="15" fill="#f0c19c"/><path d="M-14-101Q-16-118 1-118Q13-118 15-108Q4-112-3-106Q-6-98-10-94Z" fill="${hair}"/>${bun ? `<circle cx="-15" cy="-110" r="7.5" fill="${hair}"/><path d="M-14-104Q-15-92-11-88L-6-94Z" fill="${hair}"/>` : ''}<circle cx="8" cy="-101" r="1.8" fill="#2b211c"/><path d="M7-94q4 2 6 0" stroke="#a8553d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${hat ? `<path d="M-16-109Q-15-128 1-128Q17-128 17-109Z" fill="${hat}"/><path d="M-22-108h46" stroke="${hat}" stroke-width="6" stroke-linecap="round"/><path d="M-16-112h32" stroke="#000" opacity=".2" stroke-width="3"/>` : ''}</g>`;
}
export const heroOf = who => { const f = WHO[who]?.g === 'f'; return { hair: '#cfc9c2', coat: f ? '#a5446a' : '#40597a', ...(f ? { dress: 1, bun: 1 } : {}) }; };
export const animal = (x, y, k, t) => {
  const c = k === 'cat' ? '#e08a35' : k === 'dog' ? '#8a5a3a' : '#fff', l = Math.sin(t * 16) * 7;
  if (k === 'hen') return `<g transform="translate(${x.toFixed(1)} ${y})"><path d="M-2-8l${l / 2} 8M4-8l${-l / 2} 8" stroke="#e39a1d" stroke-width="3"/><path d="M-20-26Q-14-8 4-8Q18-10 16-32Q8-24-6-26Q-14-28-20-36Z" fill="${c}" stroke="#7a675a" stroke-width="1.5"/><circle cx="16" cy="-34" r="7" fill="${c}" stroke="#7a675a" stroke-width="1.5"/><path d="M12-41l3-6 3 5 4-3v6z" fill="#d23b2a"/><path d="M22-35l8 3-8 2z" fill="#e39a1d"/><circle cx="18" cy="-35" r="1.5"/></g>`;
  return `<g transform="translate(${x.toFixed(1)} ${y})"><path d="M-18-14L${-20 - l} 0M-10-14L${-10 + l} 0M12-14L${12 - l} 0M19-14L${21 + l} 0" stroke="${c}" stroke-width="5" stroke-linecap="round"/><rect x="-22" y="-28" width="46" height="17" rx="8.5" fill="${c}"/><path d="M-20-22Q-36-${k === 'cat' ? 34 : 26}-32-${k === 'cat' ? 48 : 38}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="29" cy="-33" r="11" fill="${c}"/>${k === 'cat' ? `<path d="M20-40l2-12 8 7zM30-44l7-8 2 12z" fill="${c}"/>` : `<path d="M22-42q-9 4-6 18 7 0 9-9z" fill="#5f3c26"/><rect x="34" y="-34" width="12" height="9" rx="4" fill="${c}"/>`}<circle cx="33" cy="-35" r="1.8"/></g>`;
};
export const frame = (id, sky, body) => `<svg viewBox="0 0 480 300" role="img" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="480" height="300" fill="url(#${id})"/>${body}</svg>`;
export const num = (n, unit) => B(`${n}`, `${n}${unit}`);
export const near = (n, unit) => [n + 1, n - 1, n + 2, n + 3].filter(x => x > 0).map(x => opt(num(x, unit)));
export const pic = (x, y, e, size = 30, rot = 0) => { const [body, box] = shape(e), k = size * 1.15; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) translate(${(-k / 2).toFixed(1)} ${(-size * .92).toFixed(1)}) scale(${(k / box).toFixed(3)})">${body}</g>`; };
