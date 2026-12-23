// The menu of games, how hard each one should be, and how one sitting is put together.
// To add a game: write a function that returns a round, then list it here.
import { B, shuffle, pick } from './kit.js';
import { saying, riddle, odd } from './words.js';
import { pay, change, clock, order, life, today } from './daily.js';
import { family, message, chat } from './memory.js';
import { watch } from './scenes.js';

export const GAMES = {
  watch: { make: watch, name: B('Stop the story', '看故事') }, family: { make: family, name: B('My family', '我的家人') },
  message: { make: message, name: B("A friend's message", '朋友的消息') }, pay: { make: pay, name: B('At the shop', '买东西') },
  change: { make: change, name: B('Getting change', '找钱') }, clock: { make: clock, name: B('The clock', '看时钟') },
  order: { make: order, name: B('First things first', '先后顺序') }, life: { make: life, name: B('What would you do?', '怎么办') },
  saying: { make: saying, name: B('Finish the saying', '接句子') }, riddle: { make: riddle, name: B('Riddles', '猜谜语') },
  odd: { make: odd, name: B('Odd one out', '找不同类') }, today: { make: today, name: B('Today', '今天') }, chat: { make: chat, name: B('A chat', '聊一聊') },
};
export const SCORED = ['first', 'hint', 'together'];

// Up after 3 in a row on his own, down after 2 in a row that needed help.
export function levelOf(game, sessions) {
  let lv = 1, up = 0, down = 0;
  for (const s of [...sessions].sort((a, b) => a.start - b.start)) for (const i of s.items || []) {
    if (i.g !== game || !SCORED.includes(i.r)) continue;
    if (i.r === 'first') { up++; down = 0; if (up === 3) { lv = Math.min(3, lv + 1); up = 0; } }
    else { down++; up = 0; if (down === 2) { lv = Math.max(1, lv - 1); down = 0; } }
  }
  return lv;
}

const PLAN = { 4: ['easy', 'watch', 'hands', 'chat'], 7: ['easy', 'note', 'watch', 'hands', 'home', 'recall', 'chat'], 10: ['easy', 'note', 'watch', 'hands', 'home', 'think', 'recall', 'hands', 'life', 'chat'] };
const POOL = { easy: ['saying', 'riddle', 'today', 'saying'], hands: ['pay', 'order', 'clock', 'change'], think: ['odd', 'riddle'], life: ['life'], watch: ['watch'], chat: ['chat'] };

export function buildSession({ people = [], videos = [], sessions = [], lang = 'en', cur = '$', length = 7, now = new Date(), rng = Math.random }) {
  const recent = [...sessions].sort((a, b) => b.start - a.start).slice(0, 4).flatMap(s => s.items || []), seen = new Set(recent.map(i => i.id)), used = [];
  const make = g => {
    const level = levelOf(g, sessions), r = GAMES[g].make({ people, videos, lang, cur, now, rng, level, seen });
    for (const x of [r].flat()) if (x) { x.g = g; x.level = level; seen.add(x.id); }
    return r;
  };
  let recall; const out = [];
  for (const slot of PLAN[length] || PLAN[7]) {
    if (slot === 'note') { const [n, q] = make('message'); out.push(n); recall = q; continue; }
    if (slot === 'recall') { out.push(recall); continue; }
    if (slot === 'home') { out.push(make('family') || make(pick(['life', 'odd'], rng))); continue; }
    const g = shuffle(POOL[slot], rng).find(x => !used.includes(x)) || POOL[slot][0]; used.push(g); out.push(make(g));
  }
  return out;
}
// One very easy question: this is all it takes to end "stay here" time.
export function easyOne(o) { const r = saying({ ...o, seen: new Set(), level: 1, rng: o.rng || Math.random }); return [{ ...r, g: 'saying', level: 1 }]; }
