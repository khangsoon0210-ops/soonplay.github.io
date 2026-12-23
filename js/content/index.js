// The menu of games, how hard each should be, and the outings that string them together.
// To add a game: write a function that returns a round, then list it in GAMES.
// To add an outing: add one entry to TRIPS.
import { B, shuffle, pick } from './kit.js';
import { saying, riddle, odd } from './words.js';
import { pay, change, clock, order, life, today } from './daily.js';
import { family, message, chat } from './memory.js';
import { hobby, job, oldies } from './know.js';
import { shop, missing, sort, find, trail, route, pairs } from './hands.js';
import { watch } from './scenes.js';

export const SKILLS = { memory: B('Memory', '记忆'), attention: B('Attention', '专注'), thinking: B('Thinking', '思考'), words: B('Words', '语言'), numbers: B('Numbers', '数字'), planning: B('Planning', '计划'), daily: B('Daily life', '日常'), family: B('Family', '家人'), knowledge: B('What they know', '见识') };
const G = (make, skill, pic, en, zh) => ({ make, skill, pic, name: B(en, zh) });
export const GAMES = {
  watch: G(watch, 'attention', '🎬', 'Stop the story', '看故事'), family: G(family, 'family', '👨‍👩‍👧', 'My family', '我的家人'), message: G(message, 'memory', '💬', "A friend's message", '朋友的消息'),
  shop: G(shop, 'memory', '🧺', 'Shopping list', '购物单'), missing: G(missing, 'memory', '🫥', 'What has gone?', '少了什么'), find: G(find, 'attention', '🔍', 'Find them all', '找一找'), trail: G(trail, 'attention', '🔢', 'In order', '按顺序'),
  route: G(route, 'thinking', '🗺️', 'Find the way', '认路'), sort: G(sort, 'thinking', '🗄️', 'Put it away', '分类收拾'), pairs: G(pairs, 'thinking', '🧦', 'Pairs', '配一对'), odd: G(odd, 'thinking', '🧐', 'Odd one out', '找不同类'), riddle: G(riddle, 'thinking', '❓', 'Riddles', '猜谜语'),
  pay: G(pay, 'numbers', '💵', 'Paying', '付钱'), change: G(change, 'numbers', '🪙', 'Getting change', '找钱'), clock: G(clock, 'daily', '🕰️', 'The clock', '看时钟'), order: G(order, 'planning', '🪜', 'First things first', '先后顺序'),
  life: G(life, 'daily', '🛡️', 'What would you do?', '怎么办'), today: G(today, 'daily', '📅', 'Today', '今天'), saying: G(saying, 'words', '📜', 'Finish the saying', '接句子'), hobby: G(hobby, 'knowledge', '💛', 'What you love', '你的爱好'),
  job: G(job, 'knowledge', '💼', 'Back at work', '老本行'), oldies: G(oldies, 'knowledge', '📻', 'The old days', '旧时光'), chat: G(chat, 'chat', '☕', 'A chat', '聊一聊'),
};
export const SCORED = ['first', 'hint', 'together'];

// Up after 3 in a row alone, down after 2 in a row that needed help.
export function levelOf(game, sessions) {
  let lv = 1, up = 0, down = 0;
  for (const s of [...sessions].sort((a, b) => a.start - b.start)) for (const i of s.items || []) {
    if (i.g !== game || !SCORED.includes(i.r)) continue;
    if (i.r === 'first') { up++; down = 0; if (up === 3) { lv = Math.min(3, lv + 1); up = 0; } }
    else { down++; up = 0; if (down === 2) { lv = Math.max(1, lv - 1); down = 0; } }
  }
  return lv;
}

// An outing: [game, one line of story, which version?]. "!" stays in a short sitting. "shop"/"message" show something
// now; "+" asks about it later. The last step is always a chat, so nobody leaves on a hard question.
const T = (pic, en, zh, steps, need) => ({ pic, name: B(en, zh), steps, need });
export const TRIPS = {
  market: T('🧺', 'Off to the market', '去菜市场', [['!shop', 'Before you go out, here is your list.', '出门前，先看看购物单。'], ['saying', 'You hum a line on the way.', '路上，想起一句老话。'], ['!watch', 'You are at the market now.', '到菜市场了。', 'market'], ['!shop+', 'Here is the stall. What was on the list?', '摊子到了，要买什么来着？'], ['pay', 'Time to pay.', '该付钱了。'], ['sort', 'Home again. Let us put things away.', '回到家，把东西收好。', 'fridge'], ['!chat', 'You sit down with your tea.', '坐下来，喝口茶。']]),
  friend: T('🚌', 'Meeting an old friend', '去见老朋友', [['!message', 'Your phone buzzes.', '手机响了一下。'], ['order', 'Time to get ready.', '准备出门。', 'out'], ['!watch', 'You are waiting for the bus.', '你在等巴士。', 'bus'], ['route', 'You get off. Now, which way?', '下车了，往哪里走？'], ['clock', 'Are you on time?', '看看有没有迟到。'], ['!message+', 'Your friend is waving at you.', '老朋友在向你招手。'], ['!chat', 'The two of you sit down for tea.', '两个人坐下来喝茶。']]),
  home: T('🏠', 'A day at home', '在家的一天', [['!today', 'You open the curtains.', '你拉开窗帘。'], ['!watch', 'There is always something to do at home.', '家里总有事情做。', 'kitchen,laundry,parcel'], ['missing', 'You tidy the table.', '你在收拾桌子。'], ['pairs', 'You open a drawer.', '你打开一个抽屉。'], ['life', 'And then…', '这时候……'], ['!order', 'One more job to do.', '还有一件事要做。'], ['!chat', 'Done. Tea time.', '忙完了，喝茶。']]),
  party: T('🎂', 'Your birthday', '你的生日会', [['!family', 'The family is coming today.', '今天家人都来。'], ['change', 'Somebody buys the cake.', '有人去买蛋糕。'], ['!watch', 'Everyone is here!', '大家都到齐了！', 'birthday'], ['!find', 'So many presents.', '好多礼物。', 'presents'], ['oldies', 'Somebody brought an old thing to show you.', '有人带来一件老东西。'], ['riddle', 'The children ask you a riddle.', '孩子们出谜语给你猜。'], ['!chat', 'The cake is cut, the tea is poured.', '切了蛋糕，倒了茶。']]),
  cook: T('🍳', 'Cooking a good meal', '做一顿好菜', [['saying', 'You tie on your apron.', '你系上围裙。'], ['!sort', 'First, find what you need.', '先把东西找出来。', 'room'], ['!watch', 'The fire is on.', '开火了。', 'wok'], ['hobby', 'Somebody asks you how it is done.', '有人来向你请教。', 'cook'], ['!order', 'And the rice?', '那饭呢？', 'rice'], ['odd', 'You set the table.', '你在摆桌子。'], ['!chat', 'Everybody eats. You did that.', '大家吃得好香，都是你做的。']]),
  park: T('🌳', 'Morning in the park', '公园的早晨', [['!today', 'The air is fresh this morning.', '早上空气真好。'], ['!watch', 'You have brought your kite.', '你带了风筝来。', 'pond'], ['find', 'Listen, birds!', '听，有鸟叫！', 'birds'], ['trail', 'You count your steps.', '你边走边数步子。'], ['!riddle', 'A man on the bench has a riddle for you.', '长椅上的老伯出谜语给你猜。'], ['hobby', 'You start chatting about what you like.', '你们聊起了爱好。'], ['!chat', 'You rest on the bench with your flask.', '坐在长椅上，打开保温杯。']]),
  work: T('💼', 'Back at your old job', '回到老本行', [['!job', 'They need you back for one day.', '今天，他们请你回去帮忙。'], ['trail', 'You check the numbers.', '你核对一下数字。'], ['!job', 'A young colleague asks you.', '年轻同事来问你。'], ['pay', 'The accounts need a careful eye.', '账目要细心看。'], ['find', 'Something is hiding among the papers.', '东西混在一起了，找一找。'], ['!job', 'One last question for the expert.', '最后再请教老前辈一个问题。'], ['!chat', 'They thank you with a cup of tea.', '大家请你喝茶，谢谢你。']], o => !!o.work),
  old: T('📻', 'The good old days', '旧时光', [['!oldies', 'You open an old box.', '你打开一个旧箱子。'], ['!saying', 'There is a note inside, in old handwriting.', '里面有一张旧字条。'], ['oldies', 'And what is this?', '这又是什么？'], ['!hobby', 'It reminds you of something you love.', '让你想起喜欢的事。'], ['!family', 'A photo falls out.', '掉出来一张照片。'], ['riddle', 'And a riddle you knew as a child.', '还有小时候的谜语。'], ['!chat', 'You close the box and sip your tea.', '合上箱子，喝口茶。']]),
};
export const tripsFor = o => Object.keys(TRIPS).filter(k => !TRIPS[k].need || TRIPS[k].need(o));
// The one played longest ago comes first; "another one" walks down the list.
export function nextTrip(o, sessions, skip = 0) {
  const ks = tripsFor(o), last = k => Math.max(0, ...sessions.filter(s => s.trip === k).map(s => s.start)), sorted = ks.map((k, i) => [last(k), i, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return sorted[skip % ks.length][2];
}

const ANY = ['saying', 'riddle', 'odd', 'pairs', 'order', 'oldies', 'life', 'hobby', 'missing', 'today'];
export function buildSession({ trip, people = [], videos = [], sessions = [], lang = 'en', cur = '$', length = 7, now = new Date(), rng = Math.random, who = 'other', loves = [], work = '', off = [] }) {
  const recent = [...sessions].sort((a, b) => b.start - a.start).slice(0, 4).flatMap(s => s.items || []), seen = new Set(recent.map(i => i.id)), used = [];
  const o = { people, videos, lang, cur, now, rng, who, loves, work, seen }, t = TRIPS[trip] || TRIPS[nextTrip(o, sessions)];
  const make = (g, want) => {
    const level = levelOf(g, sessions), r = off.includes(g) ? null : GAMES[g].make({ ...o, level, want });
    if (r) { used.push(g); for (const x of [r].flat()) { x.g = g; x.level = level; seen.add(x.id); } }
    return r;
  };
  const plan = t.steps.map(s => s[0].replace(/[!+]/g, '')), held = {}, out = [], add = (r, en, zh) => { if (r) out.push({ ...r, lead: B(en, zh) }); };
  // anything that cannot be played (switched off, nothing filled in) is swapped for another game
  const swap = () => { const free = ANY.filter(g => !off.includes(g)), g = shuffle(free, rng).find(g => !used.includes(g) && !plan.includes(g)) || pick(free, rng); return g ? make(g) : null; };
  let steps = t.steps.filter(s => length > 4 || s[0][0] === '!').map(([g, ...r]) => [g.replace('!', ''), ...r]);
  if (length > 7) steps.splice(-1, 0, ['family', 'Somebody asks about the family.', '有人问起你的家人。'], ['saying', 'An old saying comes to mind.', '想起一句老话。'], ['watch', 'Here comes one more story.', '再看一个故事。']);
  for (const [g, en, zh, want] of steps) {
    if (g.endsWith('+')) { const k = g.slice(0, -1); add(held[k] || swap(), en, zh); continue; }
    const r = make(g, want); if (Array.isArray(r)) { held[g] = r[1]; add(r[0], en, zh); } else add(r || swap(), en, zh);
  }
  return out;
}
// One very easy question: this is all it takes to end "stay here" time.
export function easyOne(o) { const r = saying({ ...o, seen: new Set(), level: 1, rng: o.rng || Math.random }); return [{ ...r, g: 'saying', level: 1 }]; }
// For the family's "try it" button.
export const tryOne = (g, level, o) => [GAMES[g].make({ people: [], videos: [], loves: [], now: new Date(), rng: Math.random, seen: new Set(), cur: '$', ...o, level })].flat().filter(Boolean).map(x => ({ ...x, g, level }));
