// Chess and 象棋 against the tea-room cat, or against a person (see online.js). Tap a piece, see where it can go, tap there.
// The cat thinks with js/boards/; for chess on Hard it asks Stockfish.
import { $, $$, L, esc, icon, cup } from './ui.js';
import { sfx, wake, speak, hush } from './sound.js';
import { leaves } from './art.js';
import { stockfish } from './stockfish.js';
import * as chess from '../boards/chess.js';
import * as xiangqi from '../boards/xiangqi.js';
import { from, to, key, legal, result, think } from '../boards/brain.js';

const RULES = { chess, xiangqi };
export const BOARDS = { xiangqi: () => L('Chinese chess', '象棋'), chess: () => L('Chess', '国际象棋') };
export const LEVELS = () => [[1, L('Easy', '简单')], [2, L('Medium', '中等')], [3, L('Hard', '难')]];
// [name, how it moves], in the order of the piece numbers
const HOW = {
  chess: () => [, [L('Pawn', '兵'), L('One step forward, two the first time. Takes sideways-forward.', '往前走一格，第一次可以走两格。斜着往前吃。')], [L('Knight', '马'), L('Two straight and one to the side. It can jump over others.', '走"日"字，可以跳过别的棋子。')], [L('Bishop', '象'), L('Slanting lines, as far as you like.', '斜着走，多远都可以。')], [L('Rook', '车'), L('Straight lines, as far as you like.', '直着走，多远都可以。')], [L('Queen', '后'), L('Straight or slanting, as far as you like.', '直着、斜着都可以，多远都行。')], [L('King', '王'), L('One step, any way. Keep it safe.', '每次走一格，哪边都行。要保护好。')]],
  xiangqi: () => [, [L('Soldier', '兵'), L('One step forward. Across the river, sideways too.', '往前走一步。过了河，也可以横着走。')], [L('Cannon', '炮'), L('Straight lines. To take, it jumps over exactly one piece.', '直着走。吃子的时候，要隔一个棋子跳过去。')], [L('Horse', '马'), L('One straight, one slanting. A piece right beside it blocks the way.', '走"日"字。旁边有棋子挡着，就走不了。')], [L('Elephant', '相'), L('Two steps slanting. It never crosses the river.', '走"田"字，不能过河。')], [L('Guard', '仕'), L('One slanting step, inside the palace.', '在九宫里，斜着走一步。')], [L('Chariot', '车'), L('Straight lines, as far as you like.', '直着走，多远都可以。')], [L('General', '帅'), L('One step, inside the palace. Keep it safe.', '在九宫里，每次走一步。要保护好。')]],
};
const FACE = [, '兵卒', '炮炮', '马马', '相象', '仕士', '车车', '帅将'];
const FOOT = 'M13 57q0-6 6-8h26q6 2 6 8z';
const SHAPE = [, `<path d="M24 31h16q0 12 7 19H17q7-7 7-19z"/><circle cx="32" cy="21" r="11"/><path d="${FOOT}"/>`,
  `<path d="M19 50q-1-13 12-22-7 1-11 7-7 2-8-5 6-16 18-19l1-7 7 7q14 6 14 24 0 9-4 15z"/><path d="${FOOT}"/><circle class="dt" cx="29" cy="20" r="2.4"/>`,
  `<circle cx="32" cy="9" r="4.500"/><path d="M32 13q15 11 11 24l-6 5 5 8H22l5-8-6-5q-4-13 11-24z"/><path class="ln" d="M36 21l-6 9"/><path d="${FOOT}"/>`,
  `<path d="M15 10h8v5h5v-5h8v5h5v-5h8v13l-6 5v17l4 5H17l4-5V28l-6-5z"/><path d="${FOOT}"/><path class="ln" d="M21 28h22"/>`,
  `<path d="M19 50l-8-28 10 9 3-18 8 16 8-16 3 18 10-9-8 28z"/><circle cx="11" cy="20" r="3.500"/><circle cx="24" cy="11" r="3.500"/><circle cx="40" cy="11" r="3.500"/><circle cx="53" cy="20" r="3.500"/><path d="${FOOT}"/>`,
  `<path d="M29 4h6v5h5v5h-5v7h-6v-7h-5V9h5z"/><path d="M32 24q5-7 13-5 9 4 6 15-2 8-8 16H21q-6-8-8-16-3-11 6-15 8-2 13 5z"/><path d="${FOOT}"/>`].map(x => x?.replaceAll('.500', '.5'));
const piece = (kind, p) => kind === 'chess' ? `<svg class="cp ${p > 0 ? 'w' : 'b'}" viewBox="0 0 64 64">${SHAPE[Math.abs(p)]}</svg>` : `<b class="xp ${p > 0 ? 'r' : 'k'}">${FACE[Math.abs(p)][p > 0 ? 0 : 1]}</b>`;
const xqLines = () => { const h = [...Array(10)].map((_, i) => `M5 ${i * 10 + 5}h80`), v = [...Array(9)].map((_, i) => i % 8 ? `M${i * 10 + 5} 5v40M${i * 10 + 5} 55v40` : `M${i * 10 + 5} 5v90`), k = [5, 75].map(y => `M35 ${y}l20 20M55 ${y}l-20 20`);
  return `<svg class="lines" viewBox="0 0 90 100" aria-hidden="true"><path d="${[...h, ...v, ...k].join('')}"/><text x="25" y="52.300">楚河</text><text x="65" y="52.300">汉界</text></svg>`.replaceAll('.300', '.3'); };
export const boardPic = kind => { const G = RULES[kind], s = G.start(); return `<span class="bd2 ${kind} mini" aria-hidden="true">${kind === 'xiangqi' ? xqLines() : ''}${s.b.map((p, q) => p ? `<i class="pc2" style="${spot(G, q)}">${piece(kind, p)}</i>` : '').join('')}</span>`; };
const spot = (G, q) => `transform:translate(${q % G.cols * 100}%,${Math.floor(q / G.cols) * 100}%)`;
export const cat = `<svg class="kitty" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#ffe3a3"/><path d="M12 32l1-20 13 8h12l13-8 1 20q2 24-20 24T12 32z" fill="#e08a35"/><path d="M41 21l10-9 1 20q2 24-20 24-4 0-8-1 24-6 17-34z" fill="#c9742a"/><path d="M17 18l7 4-6 5zM47 18l-7 4 6 5z" fill="#f7b9a8"/><path d="M32 20v8M26 21v5M38 21v5" stroke="#b9661c" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="35" r="2.8" fill="#2b1a12"/><circle cx="41" cy="35" r="2.8" fill="#2b1a12"/><path d="M29 40h6l-3 3z" fill="#a8403a"/><path d="M26 46q3 3 6-2 3 5 6 2" fill="none" stroke="#2b1a12" stroke-width="2" stroke-linecap="round"/><path d="M8 38l9 2M8 46l9-2M56 38l-9 2M56 46l-9-2" stroke="#fff6e2" stroke-width="2" stroke-linecap="round"/></svg>`;

// ---- the unfinished game stays on this phone ----
const slot = kind => `teatime:board-${kind}`;
export function load(kind) { try { const g = JSON.parse(localStorage.getItem(slot(kind))); return Array.isArray(g?.moves) && g.moves.length && [1, 2, 3].includes(g.lv) ? g : null; } catch { return null; } }
const keep = (kind, g) => { try { if (g) localStorage.setItem(slot(kind), JSON.stringify(g)); else localStorage.removeItem(slot(kind)); } catch { /* blocked: the game just is not kept */ } };

// ---- thinking happens beside the page when the phone allows it, else right here ----
let worker, asked = 0; const waiting = new Map();
const here = job => { waiting.delete(job.id); setTimeout(() => job.ok(think(RULES[job.kind], job.s, { ...job.o, ms: Math.min(job.o.ms, 500) })), 30); };
function ask(kind, s, o) {
  return new Promise(ok => {
    const job = { id: ++asked, kind, s, o, ok };
    if (worker === undefined) try {
      worker = new Worker(new URL('../boards/worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = e => { const j = waiting.get(e.data.id); waiting.delete(e.data.id); j?.ok(e.data.m); };
      worker.onerror = () => { worker = null; [...waiting.values()].forEach(here); };
    } catch { worker = null; }
    if (!worker) return here(job);
    waiting.set(job.id, job); worker.postMessage({ id: job.id, kind, s, o });
    setTimeout(() => { if (waiting.has(job.id)) { worker?.terminate(); worker = null; [...waiting.values()].forEach(here); } }, 6000);
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function catThinks(kind, s, lv, seen) {
  if (kind === 'chess' && lv === 3) { const m = await stockfish(s); if (m && legal(chess, s).includes(m)) return m; }
  return ask(kind, s, { level: lv, seen, ms: lv === 3 ? 1600 : 900 });
}

// Runs one game. onMove(ms) is told of every move the player makes, onEnd(won) how it ended (1, 0 or -1). Returns a way to stop.
// `rival` is a person instead of the cat: { me: 1 or -1 (who starts, who follows), name, pic, start: moves so far, send(move, number) }.
// Then stop.got(move, number) plays what the other person did, and stop.over(won, text) ends the game when someone gives up.
export function playBoard(host, kind, { lv = 1, fresh = false, onMove = () => {}, onEnd = () => {}, onQuit, rival = null }) {
  const G = RULES[kind], how = HOW[kind](), me = rival?.me || 1, old = rival ? { moves: rival.start, lv } : fresh ? null : load(kind); if (old) lv = old.lv; if (fresh && !rival) keep(kind, null);
  let who = rival?.name;
  const size = G.cols * G.rows, turned = q => me > 0 ? q : size - 1 - q, put = q => spot(G, turned(q)); // the second player sees the board from the other side
  let states = [G.start()], moves = [], sel = -1, busy = false, dead = false, turn = 0, over = false, since = Date.now(), tips = [], ended = false;
  for (const m of old?.moves || []) { if (!legal(G, states.at(-1)).includes(m)) break; states.push(G.play(states.at(-1), m)); moves.push(m); }
  const now = () => states.at(-1), seen = () => states.map(key), name = p => how[Math.abs(p)][0], els = new Map();
  host.innerHTML = `<div class="hd"><header class="bar"><button class="pill" id="quit">${icon('close')}<span>${L('Stop here', '先到这里')}</span></button><span class="lvl">${BOARDS[kind]()}${rival ? '' : ` · ${LEVELS()[lv - 1][1]}`}</span></header></div>
    <section class="bd game2"><div class="turn2">${rival ? `<button class="face3" id="whois" aria-label="${L('About', '看看')} ${esc(who)}">${rival.pic}</button>` : cat}<p id="tell" role="status"></p></div>
    <div class="bd2 ${kind}" id="board">${kind === 'xiangqi' ? xqLines() : ''}<i class="lastm" hidden></i><i class="lastm" hidden></i><div id="men"></div><div class="sq">${now().b.map((_, i) => `<button data-q="${turned(i)}"></button>`).join('')}</div></div>
    <div class="acts" id="acts">${rival ? '' : `<button class="second" id="tip">${icon('bulb')} ${L('Hint', '提示')}</button><button class="second" id="undo">${icon('undo')} ${L('Undo', '悔棋')}</button><button class="second" id="anew">${L('New game', '重新开始')}</button>`}</div><div id="fin2"></div></section>`;
  const cells = $$('.sq button', host).sort((a, b) => a.dataset.q - b.dataset.q), tell = (t, aloud) => { $('#tell', host).textContent = t; if (aloud) speak(t); };

  // Pieces that moved slide; a taken one fades away. Works for any two positions, so taking back slides too.
  function men(prev) {
    const b = now().b, gone = [], come = []; b.forEach((p, q) => { if ((prev?.[q] || 0) !== p) { if (prev?.[q]) gone.push(q); if (p) come.push(q); } });
    for (const q of come) {
      const i = gone.findIndex(g => prev[g] === b[q]), g = i < 0 ? gone.findIndex(g => prev[g] * b[q] > 0 && !b[g]) : i, was = els.get(g < 0 ? -1 : gone[g]);
      if (g >= 0 && was) { els.delete(gone[g]); gone.splice(g, 1); was.to = q; come.moved = [...(come.moved || []), was]; if (was.innerHTML !== piece(kind, b[q])) was.innerHTML = piece(kind, b[q]); }
      else { const e = document.createElement('i'); e.className = 'pc2'; e.innerHTML = piece(kind, b[q]); e.to = q; $('#men', host).append(e); come.moved = [...(come.moved || []), e]; }
    }
    for (const q of gone) { const e = els.get(q); els.delete(q); if (e) { e.classList.add('out'); setTimeout(() => e.remove(), 350); } }
    for (const e of come.moved || []) { els.set(e.to, e); e.style.cssText = put(e.to); }
  }
  function marks() {
    const s = now(), last = moves.at(-1), can = sel < 0 ? [] : legal(G, s).filter(m => from(m) === sel).map(to), bad = !over && G.check(s) ? s.b.indexOf(G.KING * s.t) : -1;
    cells.forEach((c, q) => {
      c.className = [q === sel ? 'sel' : '', can.includes(q) ? s.b[q] ? 'take' : 'go2' : '', q === bad ? 'bad' : '', tips.includes(q) ? 'glow2' : ''].join(' ').trim();
      const p = s.b[q]; c.setAttribute('aria-label', `${Math.floor(q / G.cols) + 1}-${q % G.cols + 1}${p ? ` ${p * me > 0 ? L('your', '你的') : rival ? L('their', '对方的') : L("the cat's", '猫咪的')} ${name(p)}` : ''}${can.includes(q) ? L(', can go here', '，可以走这里') : ''}`);
    });
    $$('.lastm', host).forEach((e, i) => { e.hidden = last === undefined; if (last !== undefined) e.style.cssText = put(i ? to(last) : from(last)); }); // under the pieces
    if (!rival) { $('#undo', host).disabled = moves.length < 2 || busy; $('#tip', host).disabled = busy || over; }
  }
  const save = () => { if (!rival) keep(kind, over ? null : { moves, lv }); };
  function step(m) {
    const was = now().b, p = was[from(m)], took = was[to(m)]; states.push(G.play(now(), m)); moves.push(m); sel = -1; tips = []; men(was); marks(); sfx(took ? 'take' : 'put');
    const r = result(G, now(), seen()); over = r !== ''; if (over) finish(r * me); save(); return { p, took };
  }
  const yours = () => tell(G.check(now()) ? L(`Careful, your ${name(G.KING).toLowerCase()} is in danger. Move it, or protect it.`, '小心，将军了！走开，或者挡一下。') : moves.length ? L('Your turn.', '轮到你了。') : rival ? L('You start. Tap a piece.', '你先走，按一个棋子。') : kind === 'chess' ? L('You are white, and you start. Tap a piece.', '你是白棋，你先走。按一个棋子。') : L('You are red, and you start. Tap a piece.', '你是红棋，你先走。按一个棋子。'), G.check(now()) || !moves.length);
  async function catMoves() {
    busy = true; marks(); tell(L('The cat is thinking…', '猫咪在想……')); const mine = ++turn;
    const [m] = await Promise.all([catThinks(kind, now(), lv, seen()), wait(750)]); if (dead || mine !== turn) return;
    busy = false; const { p, took } = step(m); if (over) return;
    if (G.check(now())) yours(); else tell(took ? L(`The cat's ${name(p).toLowerCase()} took your ${name(took).toLowerCase()}. Your turn.`, `猫咪的${name(p)}吃了你的${name(took)}。轮到你了。`) : L('Your turn.', '轮到你了。')); since = Date.now();
  }
  const waits = () => tell(L(`${who} is thinking. Take your time.`, `${who}在想，不着急。`));
  function theirs(m, n) { // a move from the other person: only the next one, and only if the rules allow it
    if (dead || over || n !== moves.length || now().t === me) return false; if (!legal(G, now()).includes(m)) return false;
    const { p, took } = step(m); if (over) return true; since = Date.now();
    if (G.check(now())) yours(); else tell(took ? L(`${who}'s ${name(p).toLowerCase()} took your ${name(took).toLowerCase()}. Your turn.`, `${who}的${name(p)}吃了你的${name(took)}。轮到你了。`) : L(`${who} has moved. Your turn.`, `${who}走好了，轮到你了。`)); return true;
  }
  function tap(q) {
    if (busy || over || dead) return; wake(); const s = now(), p = s.b[q] * me; if (s.t !== me) { waits(); return; }
    if (p > 0) { if (sel === q) { sel = -1; marks(); yours(); return; } sel = q; tips = []; sfx('tick'); marks(); const any = legal(G, s).some(m => from(m) === q); tell(`${name(p)}: ${any ? how[p][1] : L('it cannot move just now. Try another.', '现在走不了，换一个吧。')}`); return; }
    if (sel < 0) { if (p < 0) tell(rival ? `${name(p)}: ${how[-p][1]}` : L(`That is the cat's ${name(p).toLowerCase()}. ${how[-p][1]}`, `这是猫咪的${name(p)}。${how[-p][1]}`)); return; }
    const m = legal(G, s).find(m => from(m) === sel && to(m) === q); // a pawn at the far end always becomes a queen: it is listed first
    if (!m) { tell(L('It cannot go there. The green spots show where it can.', '那里去不了。绿色的地方可以走。')); return; }
    onMove(Math.min(180000, Date.now() - since)); step(m); if (rival) { rival.send(m, moves.length - 1); if (!over) waits(); } else if (!over) catMoves();
  }
  function finish(r, why) {
    turn++; busy = false; over = true; if (!ended) { ended = true; onEnd(r); }
    const t = why || (r > 0 ? L('You won! Beautifully played.', '你赢了！下得真漂亮。') : r < 0 ? rival ? L(`${who} got this one. A good game!`, `这盘${who}赢了。下得很精彩！`) : L('The cat got this one. A good game!', '这盘猫咪赢了。下得很精彩！') : L('A draw. You are well matched.', '和棋，棋逢对手。'));
    tell(rival ? t : r > 0 ? L('Meow! You are too good for me.', '喵～你太厉害了。') : L('Meow! Thank you for playing.', '喵～谢谢你陪我下棋。')); sfx('card'); speak(t); $('#acts', host).hidden = true;
    const f = $('#fin2', host); f.innerHTML = `${r > 0 ? leaves() : ''}<div class="done"><div class="cupbox">${cup(1, true)}</div><p><b>${t}</b></p><button class="main" id="more">${rival ? L('Done', '好') : L('Another game', '再来一盘')} ${icon('next')}</button>${rival ? '' : `<button class="second" id="bye">${L('Back home', '回主页')}</button>`}</div>`;
    $('#more', f).onclick = rival ? leave : again; if ($('#bye', f)) $('#bye', f).onclick = leave; setTimeout(() => { if (!dead && over) $('#more', f)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 900);
  }
  function again() { turn++; const was = now().b; states = [G.start()]; moves = []; sel = -1; tips = []; over = busy = ended = false; since = Date.now(); keep(kind, null); $('#fin2', host).innerHTML = ''; $('#acts', host).hidden = false; men(was); marks(); yours(); scrollTo(0, 0); }
  function stop() { dead = true; turn++; hush(); }
  function leave() { stop(); onQuit(); }
  stop.got = theirs; stop.over = (r, why) => { if (!over && !dead) finish(r, why); }; stop.named = n => { who = n; };

  $('#board', host).onclick = e => { const b = e.target.closest('[data-q]'); if (b) tap(+b.dataset.q); };
  $('#quit', host).onclick = leave; if (!rival) helpers();
  function helpers() {
  $('#undo', host).onclick = () => { if (busy || moves.length < 2) return; const was = now().b; states = states.slice(0, -2); moves = moves.slice(0, -2); sel = -1; tips = []; men(was); marks(); save(); sfx('put'); tell(L('Taken back. Your turn.', '退回去了，轮到你。')); };
  $('#tip', host).onclick = async () => {
    if (busy || over) return; busy = true; sel = -1; marks(); tell(L('Let me see…', '让我想想……')); const mine = ++turn, m = await ask(kind, now(), { level: 3, seen: seen(), ms: 600 }); if (dead || mine !== turn) return;
    busy = false; tips = [from(m), to(m)]; sel = from(m); marks(); tell(L(`Try the ${name(now().b[from(m)]).toLowerCase()}. It can go to the glowing spot.`, `试试走${name(now().b[from(m)])}，走到发亮的地方。`), true);
  };
  const a = $('#anew', host); a.onclick = () => { if (moves.length < 3 || a.dataset.sure) { a.removeAttribute('data-sure'); a.textContent = L('New game', '重新开始'); again(); return; } a.dataset.sure = '1'; a.textContent = L('Sure? Tap again', '真的吗？再按'); setTimeout(() => { a.removeAttribute('data-sure'); a.textContent = L('New game', '重新开始'); }, 5000); };
  }
  men(null); marks(); scrollTo(0, 0);
  const r0 = result(G, now(), seen()); if (r0 !== '') { over = true; marks(); finish(r0 * me); } else if (now().t === me) yours(); else if (rival) waits(); else catMoves();
  return stop;
}
