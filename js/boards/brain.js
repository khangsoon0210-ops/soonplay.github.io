// The computer player, for any game that offers: start, moves, play, check, score, worth, bare, quiet, KING, stalemateLoses.
// It looks ahead and assumes the best reply. No network and nothing outside this file, so it works with the phone offline.
const WIN = 100000, near = 90000;
export const from = m => m & 127, to = m => m >> 7 & 127;
export const key = s => s.b.join() + s.t + (s.c ?? '') + (s.e ?? '');
export const legal = (G, s) => G.moves(s).filter(m => !G.check(G.play(s, m), s.t));
// '' while the game goes on, else who won (1 or -1) or 0 for a draw. `seen` is every position so far, this one included.
export function result(G, s, seen = []) {
  if (!legal(G, s).length) return G.check(s) || G.stalemateLoses ? -s.t : 0;
  const k = key(s); return G.bare(s) || s.h >= G.quiet || seen.filter(x => x === k).length >= 3 ? 0 : '';
}
class Late extends Error {}
export function think(G, s, { level = 1, seen = [], ms = 900, rng = Math.random } = {}) {
  const best = new Map(), end = Date.now() + ms; let n = 0, timed = false;
  const order = (x, ms, first) => { const v = m => m === first ? 1e6 : x.b[to(m)] ? 1000 + G.worth[Math.abs(x.b[to(m)])] * 8 - G.worth[Math.abs(x.b[from(m)])] + (Math.abs(x.b[to(m)]) === G.KING ? 1e5 : 0) : m >> 14; return ms.map(m => [v(m), m]).sort((a, b) => b[0] - a[0]).map(a => a[1]); };
  const settle = (x, a, b, ply) => { // follow the captures to a quiet position before judging
    const v = G.score(x); if (v >= b || ply > 24) return v; if (v > a) a = v;
    for (const m of order(x, G.moves(x, true))) { if (Math.abs(x.b[to(m)]) === G.KING) return WIN - ply; const w = -settle(G.play(x, m), -b, -a, ply + 1); if (w >= b) return w; if (w > a) a = w; }
    return a;
  };
  const look = (x, d, a, b, ply) => {
    if (timed && !(++n & 1023) && Date.now() > end) throw new Late();
    if (d <= 0) return settle(x, a, b, ply);
    let top = -Infinity, pick = 0; for (const m of order(x, G.moves(x), best.get(x.z))) {
      if (Math.abs(x.b[to(m)]) === G.KING) return WIN - ply;
      const v = -look(G.play(x, m), d - 1, -b, -Math.max(a, top), ply + 1); if (v > top) { top = v; pick = m; } if (top >= b) break;
    }
    if (top < -near && !G.stalemateLoses && !G.check(x)) return 0; // nowhere to go, but not in check: a draw
    if (pick) best.set(x.z, pick); return top;
  };
  const ms0 = legal(G, s); if (!ms0.length) return 0; if (ms0.length === 1) return ms0[0];
  const again = new Set(seen), old = m => again.has(key(G.play(s, m))) ? 60 : 0; // going round in circles is dull
  if (level < 3) { // easy sees only its own move, medium also the reply; both choose freely among moves that are about as good
    const all = ms0.map(m => { const x = G.play(s, m), stuck = !legal(G, x).length; return [stuck ? (G.check(x) || G.stalemateLoses ? WIN : 0) : (level === 1 ? -G.score(x) : -look(x, 1, -Infinity, Infinity, 1)) - old(m), m]; });
    const top = Math.max(...all.map(a => a[0])), ok = all.filter(a => a[0] >= top - (level === 1 ? 45 : 18)); return ok[Math.floor(rng() * ok.length)][1];
  }
  let pick = ms0[0]; timed = true;
  try { for (let d = 1; d < 12; d++) {
    let top = -Infinity, now = 0; for (const m of order(s, ms0, pick)) { const v = -look(G.play(s, m), d - 1, -Infinity, -top, 1) - old(m); if (v > top) { top = v; now = m; } }
    pick = now; if (top > near) break;
  } } catch (e) { if (!(e instanceof Late)) throw e; }
  return pick;
}
