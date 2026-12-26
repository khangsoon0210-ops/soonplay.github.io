import test from 'node:test'; import assert from 'node:assert/strict';
import * as chess from '../js/boards/chess.js'; import * as xq from '../js/boards/xiangqi.js'; import { legal, result, think, from, to, key } from '../js/boards/brain.js';
const perft = (G, s, d) => d ? legal(G, s).reduce((a, m) => a + perft(G, G.play(s, m), d - 1), 0) : 1;
const fen = t => { const [p, w, c, e] = t.split(' '), b = []; for (const x of p.replaceAll('/', '')) if (+x) b.push(...Array(+x).fill(0)); else { const k = ' pnbrqk'.indexOf(x.toLowerCase()); b.push(x === x.toLowerCase() ? -k : k); } return { b, t: w === 'w' ? 1 : -1, c: ['K', 'Q', 'k', 'q'].reduce((a, k, i) => a | (c.includes(k) ? 1 << i : 0), 0), e: e === '-' ? -1 : 'abcdefgh'.indexOf(e[0]) + (8 - e[1]) * 8, h: 0, z: 0 }; };
const board = (t, ...ps) => { const b = Array(90).fill(0); for (const [r, c, p] of ps) b[r * 9 + c] = p; return { b, t, h: 0, z: 0 }; };
// the numbers of possible games are well known, so they prove the rules
test('chess: move counts match the published ones', () => {
  assert.deepEqual([1, 2, 3].map(d => perft(chess, chess.start(), d)), [20, 400, 8902]);
  assert.deepEqual([1, 2].map(d => perft(chess, fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'), d)), [48, 2039]);
  assert.deepEqual([1, 2, 3].map(d => perft(chess, fen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'), d)), [14, 191, 2812]);
  assert.deepEqual([1, 2, 3].map(d => perft(chess, fen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -'), d)), [6, 264, 9467]);
});
test('xiangqi: move counts match the published ones', () => assert.deepEqual([1, 2, 3].map(d => perft(xq, xq.start(), d)), [44, 1920, 79666]));
test('the end of a game is seen: mate, stalemate, bare kings, going round', () => {
  assert.equal(result(chess, fen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq -')), -1);
  assert.equal(result(chess, fen('7k/5Q2/6K1/8/8/8/8/8 b - -')), 0); assert.equal(result(chess, fen('7k/8/6K1/8/8/8/8/8 b - -')), 0); assert.equal(result(chess, chess.start()), '');
  const s = xq.start(), k = key(s); assert.equal(result(xq, s, [k, k]), ''); assert.equal(result(xq, s, [k, k, k]), 0);
  assert.equal(result(xq, board(-1, [0, 4, -7], [1, 0, 6], [9, 3, 7], [8, 5, 6])), 1); // 困毙: no move left loses, even without check
});
test('xiangqi: kings may not face each other, and a blocked horse stays', () => {
  const s = board(1, [0, 4, -7], [9, 4, 7], [5, 4, 6], [9, 1, 3], [8, 1, 1]), ms = legal(xq, s);
  assert.ok(ms.filter(m => from(m) === 49).every(m => to(m) % 9 === 4)); assert.ok(!ms.some(m => from(m) === 82 && [64, 66].includes(to(m))));
});
test('the computer takes what is free, finds a mate, and always plays by the rules', () => {
  const mate = fen('6k1/5ppp/8/8/8/8/8/R3K3 w - -'); for (const level of [1, 2, 3]) assert.equal(to(think(chess, mate, { level, ms: 200 })), 0);
  assert.equal(to(think(chess, fen('4k3/8/8/3q4/8/8/8/3RK3 w - -'), { level: 3, ms: 200 })), 27);
  for (const G of [chess, xq]) { let s = G.start(), seen = [key(s)]; for (let i = 0; i < 60 && result(G, s, seen) === ''; i++) { const m = think(G, s, { level: 1 + i % 2, seen }); assert.ok(legal(G, s).includes(m)); s = G.play(s, m); seen.push(key(s)); } }
});
