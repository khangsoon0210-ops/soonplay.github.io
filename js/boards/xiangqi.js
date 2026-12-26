// The rules of 象棋. Pieces: 1 兵 2 炮 3 马 4 相 5 仕 6 车 7 帅, negative for black. Square 0 is black's left corner, 9 to a row.
import { zob } from './zob.js';
export const cols = 9, rows = 10, KING = 7, stalemateLoses = true;
const O = [[1, 0], [-1, 0], [0, 1], [0, -1]], D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], Z = zob(90, 7);
export function start() {
  const b = Array(90).fill(0), back = [6, 3, 4, 5, 7, 5, 4, 3, 6];
  back.forEach((p, c) => { b[c] = -p; b[81 + c] = p; }); for (const c of [1, 7]) { b[18 + c] = -2; b[63 + c] = 2; } for (let c = 0; c < 9; c += 2) { b[27 + c] = -1; b[54 + c] = 1; }
  return { b, t: 1, h: 0, z: 0 };
}
export function moves(s, onlyTakes) {
  const { b, t } = s, out = [], home = r => t > 0 ? r >= 5 : r <= 4, palace = (r, c) => c >= 3 && c <= 5 && (t > 0 ? r >= 7 && r < 10 : r >= 0 && r <= 2);
  for (let q = 0; q < 90; q++) {
    const p = b[q] * t; if (p <= 0) continue; const r = Math.floor(q / 9), c = q % 9;
    const at = (y, x) => y >= 0 && y < 10 && x >= 0 && x < 9 ? b[y * 9 + x] * t : NaN, add = (y, x) => { const v = at(y, x); if (v < 0 || v === 0 && !onlyTakes) out.push(q | y * 9 + x << 7); };
    if (p === 1) { add(r - t, c); if (!home(r)) { add(r, c - 1); add(r, c + 1); } }
    else if (p === 3) { for (const [i, j] of O) if (at(r + i, c + j) === 0) for (const k of [-1, 1]) add(r + i * 2 + (i ? 0 : k), c + j * 2 + (j ? 0 : k)); } // a piece beside it blocks the horse
    else if (p === 4) { for (const [i, j] of D) if (home(r + i * 2) && at(r + i, c + j) === 0) add(r + i * 2, c + j * 2); }
    else if (p === 5) { for (const [i, j] of D) if (palace(r + i, c + j)) add(r + i, c + j); }
    else if (p === 7) {
      for (const [i, j] of O) if (palace(r + i, c + j)) add(r + i, c + j);
      for (let y = r - t; y >= 0 && y < 10; y -= t) { const v = at(y, c); if (v) { if (v === -7) out.push(q | y * 9 + c << 7); break; } } // the two kings may never face each other
    } else for (const [i, j] of O) { // chariot and cannon
      let y = r + i, x = c + j; while (at(y, x) === 0) { if (!onlyTakes) out.push(q | y * 9 + x << 7); y += i; x += j; }
      if (p === 6) { if (at(y, x) < 0) out.push(q | y * 9 + x << 7); } else if (at(y, x)) { y += i; x += j; while (at(y, x) === 0) { y += i; x += j; } if (at(y, x) < 0) out.push(q | y * 9 + x << 7); }
    }
  }
  return out;
}
export const check = (s, side = s.t) => { const k = s.b.indexOf(KING * side); return k < 0 || moves({ ...s, t: -side }, true).some(m => (m >> 7 & 127) === k); };
export function play(s, m) {
  const b = s.b.slice(), from = m & 127, to = m >> 7 & 127, p = b[from], took = b[to]; let z = s.z ^ Z(from, p) ^ Z(to, p); if (took) z ^= Z(to, took);
  b[from] = 0; b[to] = p; return { b, t: -s.t, h: took ? 0 : s.h + 1, z };
}
export const bare = s => !s.b.some(p => [1, 2, 3, 6].includes(Math.abs(p)));
export const quiet = 120;

export const worth = [0, 100, 450, 400, 200, 200, 900, 0];
const place = (p, r, c) => { // as red sees it: row 9 is home
  const up = 9 - r, side = Math.abs(c - 4);
  if (p === 1) return up < 5 ? (up === 3 ? 0 : 6) + (c === 4 ? 8 : 0) : up === 9 ? 40 : 80 + (4 - side) * 9 + (up > 6 ? 20 : 0);
  if (p === 2) return (side === 0 ? 24 : 0) + (up === 2 && side === 0 ? 16 : 0) + (up === 0 ? -8 : 0);
  if (p === 3) return (up > 1 ? 16 : -14) + (4 - side) * 5 + (up > 4 && up < 9 ? 26 : 0) - (side === 4 ? 14 : 0);
  if (p === 6) return (up === 0 && side === 4 ? -24 : 0) + (up > 4 ? 14 : 0) + (side === 1 ? 10 : side === 0 ? 14 : 0);
  if (p === 4) return side === 0 ? 12 : side === 4 ? -10 : 0; if (p === 5) return side === 0 ? 12 : 0;
  return p === 7 ? (up ? -30 * up : 0) + (side ? -10 : 0) : 0;
};
const PST = [...Array(8)].map((_, p) => [...Array(90)].map((_, q) => p ? worth[p] + place(p, Math.floor(q / 9), q % 9) : 0));
export function score(s) { let v = 0; for (let q = 0; q < 90; q++) { const p = s.b[q]; if (p > 0) v += PST[p][q]; else if (p < 0) v -= PST[-p][89 - q]; } return v * s.t; }
