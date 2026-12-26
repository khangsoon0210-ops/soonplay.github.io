// Talks to Stockfish, a separate program (GPL v3, see js/engines/stockfish/), in its own words: plain UCI text.
// It is fetched the first time someone plays chess on Hard. If it cannot start, our own player takes over.
const FILE = new URL('../engines/stockfish/stockfish-19-lite-single.js', import.meta.url);
export const ELO = 2000; // about a strong club player. Without a limit nobody would ever win.
const sq = q => 'abcdefgh'[q & 7] + (8 - (q >> 3)), at = t => 'abcdefgh'.indexOf(t[0]) + (8 - t[1]) * 8;

export function fen(s) {
  let out = ''; for (let r = 0; r < 8; r++) { let gap = 0; for (let c = 0; c < 8; c++) { const p = s.b[r * 8 + c]; if (!p) { gap++; continue; } const k = ' pnbrqk'[Math.abs(p)]; out += (gap || '') + (p > 0 ? k.toUpperCase() : k); gap = 0; } out += (gap || '') + (r < 7 ? '/' : ''); }
  return `${out} ${s.t > 0 ? 'w' : 'b'} ${[...'KQkq'].filter((_, i) => s.c >> i & 1).join('') || '-'} ${s.e < 0 ? '-' : sq(s.e)} ${s.h} 1`;
}
export const fromUci = t => at(t) | at(t.slice(2)) << 7 | Math.max(0, ' pnbrqk'.indexOf(t[4] || ' ')) << 14;

let engine = null, hear = () => {}, line = Promise.resolve(), rest;
const say = t => engine.postMessage(t);
const until = (word, ms) => new Promise((ok, no) => { const late = setTimeout(() => no(new Error('late')), ms); hear = (line, err) => { if (err) { clearTimeout(late); no(err); } else if (line.startsWith(word)) { clearTimeout(late); ok(line); } }; });
async function start() {
  engine = new Worker(FILE); engine.onmessage = e => hear(String(e.data)); engine.onerror = e => { e.preventDefault?.(); hear('', new Error('engine')); };
  let ok = until('uciok', 25000); say('uci'); await ok;
  say('setoption name UCI_LimitStrength value true'); say(`setoption name UCI_Elo value ${ELO}`); say('setoption name Hash value 16');
  ok = until('readyok', 10000); say('isready'); await ok;
}
// Resolves to a move, or to null when Stockfish is not to be had right now.
// Questions wait for each other: an answer to an old position must never be taken for a new one.
export function stockfish(s, ms = 700) { clearTimeout(rest); const a = line.then(() => question(s, ms)); line = a.then(() => { clearTimeout(rest); rest = setTimeout(() => { engine?.terminate(); engine = null; }, 180000); }); return a; }
async function question(s, ms) {
  try { if (!engine) await start(); const ok = until('bestmove', ms + 9000); say(`position fen ${fen(s)}`); say(`go movetime ${ms}`); const t = (await ok).split(' ')[1]; return t && t !== '(none)' ? fromUci(t) : null; }
  catch { engine?.terminate(); engine = null; return null; }
}
