// The rules of chess. Pieces are numbers: 1 pawn 2 knight 3 bishop 4 rook 5 queen 6 king, negative for black. Square 0 is a8.
// A move is one number: from | to << 7 | piece a pawn becomes << 14. See brain.js for what a game has to offer.
import { zob } from './zob.js';
export const cols = 8, rows = 8, KING = 6, stalemateLoses = false;
const N = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], O = [[1, 0], [-1, 0], [0, 1], [0, -1]], ALL = [...D, ...O];
const Z = zob(64, 6);
const back = [4, 2, 3, 5, 6, 3, 2, 4];
export const start = () => ({ b: [...back.map(x => -x), ...Array(8).fill(-1), ...Array(32).fill(0), ...Array(8).fill(1), ...back], t: 1, c: 15, e: -1, h: 0, z: 0 });

export function hit(b, q, by) { // is square q attacked by that side?
  const r = q >> 3, c = q & 7;
  for (const dc of [-1, 1]) { const y = r + by, x = c + dc; if (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === by) return true; }
  for (const [i, j] of N) { const y = r + i, x = c + j; if (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === 2 * by) return true; }
  for (let k = 0; k < 8; k++) { const [i, j] = ALL[k]; for (let y = r + i, x = c + j, n = 1; y >= 0 && y < 8 && x >= 0 && x < 8; y += i, x += j, n++) { const p = b[y * 8 + x] * by; if (!p) continue; if (p === 5 || p === (k < 4 ? 3 : 4) || n === 1 && p === 6) return true; break; } }
  return false;
}
export const check = (s, side = s.t) => { const k = s.b.indexOf(KING * side); return k < 0 || hit(s.b, k, -side); };

export function moves(s, onlyTakes) { // may leave the king in danger; `legal` in brain.js sorts that out
  const { b, t, c, e } = s, out = [];
  for (let q = 0; q < 64; q++) {
    const p = b[q] * t; if (p <= 0) continue; const r = q >> 3, f = q & 7;
    const add = (y, x) => { if (y < 0 || y > 7 || x < 0 || x > 7) return false; const v = b[y * 8 + x] * t; if (v > 0) return false; if (v < 0 || !onlyTakes) out.push(q | (y * 8 + x) << 7); return v === 0; };
    if (p === 1) {
      const y = r - t, last = y === 0 || y === 7, put = to => { if (last) for (const k of [5, 4, 3, 2]) out.push(q | to << 7 | k << 14); else out.push(q | to << 7); };
      if (!b[y * 8 + f] && (!onlyTakes || last)) { put(y * 8 + f); if (r === (t > 0 ? 6 : 1) && !b[(y - t) * 8 + f] && !onlyTakes) out.push(q | (y - t) * 8 + f << 7); }
      for (const x of [f - 1, f + 1]) if (x >= 0 && x < 8 && (b[y * 8 + x] * t < 0 || y * 8 + x === e)) put(y * 8 + x);
    } else if (p === 2) for (const [i, j] of N) add(r + i, f + j);
    else if (p === 6) {
      for (const [i, j] of ALL) add(r + i, f + j);
      const w = t > 0 ? 0 : 2; if (!onlyTakes && c >> w & 3 && !hit(b, q, -t)) {
        if (c >> w & 1 && !b[q + 1] && !b[q + 2] && !hit(b, q + 1, -t)) out.push(q | q + 2 << 7);
        if (c >> w & 2 && !b[q - 1] && !b[q - 2] && !b[q - 3] && !hit(b, q - 1, -t)) out.push(q | q - 2 << 7);
      }
    } else for (const [i, j] of p === 3 ? D : p === 4 ? O : ALL) for (let y = r + i, x = f + j; add(y, x); y += i, x += j);
  }
  return out;
}
const keep = q => ({ 60: 12, 63: 14, 56: 13, 4: 3, 7: 11, 0: 7 })[q] ?? 15; // which castling is still allowed once this square is touched
export function play(s, m) {
  const b = s.b.slice(), from = m & 127, to = m >> 7 & 127, k = m >> 14, p = b[from], a = p * s.t; let z = s.z ^ Z(from, p), e = -1;
  if (b[to]) z ^= Z(to, b[to]); const took = b[to];
  if (a === 1 && to === s.e) { const v = to + 8 * s.t; z ^= Z(v, b[v]); b[v] = 0; }
  if (a === 1 && Math.abs(to - from) === 16) e = (from + to) / 2;
  if (a === 6 && Math.abs(to - from) === 2) { const [x, y] = to > from ? [to + 1, to - 1] : [to - 2, to + 1]; z ^= Z(x, b[x]) ^ Z(y, b[x]); b[y] = b[x]; b[x] = 0; }
  b[from] = 0; b[to] = k ? k * s.t : p; z ^= Z(to, b[to]);
  return { b, t: -s.t, c: s.c & keep(from) & keep(to), e, h: took || a === 1 ? 0 : s.h + 1, z };
}
// Neither side has enough left to win
export const bare = s => { const left = s.b.filter(p => p && Math.abs(p) !== 6).map(Math.abs); return !left.length || left.length === 1 && (left[0] === 2 || left[0] === 3); };
export const quiet = 100;

export const worth = [0, 100, 320, 330, 500, 900, 0];
const mid = q => { const r = q >> 3, c = q & 7; return 3 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)) + .5; };
const place = (p, q, end) => { // q as white sees it: row 7 is home
  const r = q >> 3, c = q & 7, up = 7 - r;
  if (p === 1) return [0, 0, 4, 10, 22, 44, 80, 0][up] + (c > 1 && c < 6 && up > 1 && up < 5 ? 14 : 0) + (up === 1 && (c === 3 || c === 4) ? -16 : 0);
  if (p === 2) return mid(q) * 15 - 24 + (up === 0 ? -10 : 0); if (p === 3) return mid(q) * 7 - 8 + (up === 0 ? -10 : 0);
  if (p === 4) return up === 6 ? 16 : c === 3 || c === 4 ? 6 : 0; if (p === 5) return mid(q) * 3;
  return end ? mid(q) * 14 - 20 : up === 0 ? (c === 6 || c === 2 ? 34 : c === 7 || c === 1 ? 24 : 0) : -26 * up;
};
const PST = [0, 1].map(end => [...Array(7)].map((_, p) => [...Array(64)].map((_, q) => p ? worth[p] + place(p, q, end) : 0)));
export function score(s) { // good for the side to move when above 0
  let v = 0, big = 0; for (let q = 0; q < 64; q++) { const p = Math.abs(s.b[q]); if (p > 1 && p < 6) big += worth[p]; } const T = PST[big < 2600 ? 1 : 0];
  for (let q = 0; q < 64; q++) { const p = s.b[q]; if (p > 0) v += T[p][q]; else if (p < 0) v -= T[-p][q ^ 56]; }
  return v * s.t;
}
