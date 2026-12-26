import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs';
import * as chess from '../js/boards/chess.js'; import { fen, fromUci } from '../js/system/stockfish.js';
import { NAMES, FACES, WORDS, EMOJI, RISKY } from '../js/content/people.js'; import { known, arrived } from '../js/content/picture.js'; await arrived;
test('Stockfish is told the position in its own words, and its answer is understood', () => {
  assert.equal(fen(chess.start()), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const s = chess.play(chess.start(), fromUci('e2e4')); assert.equal(fen(s), 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1');
  assert.ok(chess.moves(chess.start()).includes(fromUci('g1f3'))); assert.equal(fromUci('a7a8q') >> 14, 5);
});
test('Stockfish travels with its licence', () => { for (const f of ['LICENSE-GPL-3.0.txt', 'README.md', 'stockfish-19-lite-single.wasm']) assert.ok(existsSync(new URL('../js/engines/stockfish/' + f, import.meta.url)), f); });
test('everything on the talking bar has a picture and both languages, and fits the server rules', () => {
  for (const e of [...FACES, ...EMOJI]) assert.ok(known(e), e); for (const w of [...NAMES, ...WORDS]) assert.ok(w.en && w.zh); assert.ok([NAMES, FACES, WORDS, EMOJI].every(l => l.length < 100));
});
test('talk about money or codes brings up the warning, ordinary talk does not', () => {
  for (const t of ['send to my bank', '验证码是多少', 'call 012-345 6789', '转账给我']) assert.ok(RISKY.test(t), t); for (const t of ['Good move!', '吃饭了吗', 'see you at 3:30', 'I am 72']) assert.ok(!RISKY.test(t), t);
});
