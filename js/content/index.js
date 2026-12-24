// The menu of games, how hard each should be, and the outings that string them together.
// To add a game: write a function that returns a round, then list it in GAMES.
// To add an outing: add one entry to TRIPS.
import { B, shuffle, pick } from './kit.js';
import { saying, riddle, odd } from './words.js';
import { pay, change, clock, order, life, today } from './daily.js';
import { family, message, chat } from './memory.js';
import { hobby, job, oldies } from './know.js';
import { shop, missing, sort, find, trail, route, pairs } from './hands.js';
import { tune, read, festival, season } from './extra.js';
import { jigsaw, match, move, beat } from './play.js';
import { watch } from './scenes.js';

export const SKILLS = { memory: B('Memory', '记忆'), attention: B('Attention', '专注'), thinking: B('Thinking', '思考'), words: B('Words', '语言'), numbers: B('Numbers', '数字'), planning: B('Planning', '计划'), daily: B('Daily life', '日常'), family: B('Family', '家人'), knowledge: B('What they know', '见识'), body: B('Moving', '活动') };
const G = (make, skill, pic, en, zh) => ({ make, skill, pic, name: B(en, zh) });
export const GAMES = {
  watch: G(watch, 'attention', '🎬', 'Stop the story', '看故事'), family: G(family, 'family', '👨‍👩‍👧', 'My family', '我的家人'), message: G(message, 'memory', '💬', "A friend's message", '朋友的消息'),
  shop: G(shop, 'memory', '🧺', 'Shopping list', '购物单'), missing: G(missing, 'memory', '🫥', 'What has gone?', '少了什么'), find: G(find, 'attention', '🔍', 'Find them all', '找一找'), trail: G(trail, 'attention', '🔢', 'In order', '按顺序'),
  route: G(route, 'thinking', '🗺️', 'Find the way', '认路'), sort: G(sort, 'thinking', '🗄️', 'Put it away', '分类收拾'), pairs: G(pairs, 'thinking', '🧦', 'Pairs', '配一对'), odd: G(odd, 'thinking', '🧐', 'Odd one out', '找不同类'), riddle: G(riddle, 'thinking', '❓', 'Riddles', '猜谜语'),
  jigsaw: G(jigsaw, 'thinking', '🧩', 'Jigsaw', '拼图'), match: G(match, 'memory', '🃏', 'Memory cards', '翻牌配对'), move: G(move, 'body', '🙆', 'A gentle stretch', '动一动'), beat: G(beat, 'attention', '🥁', 'The drum', '敲鼓'),
  tune: G(tune, 'memory', '🎵', 'Name that tune', '猜歌名'), read: G(read, 'daily', '📄', 'Read the paper', '看字条'), festival: G(festival, 'knowledge', '🧧', 'Festivals', '过节'),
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
  newyear: T('🧧', 'Lunar New Year', '过新年', [['!order', 'New Year is nearly here!', '快过年了！', 'newyear'], ['!festival', 'The children ask you why.', '孩子们围着你问问题。', 'newyear'], ['!watch', 'Everyone is home for dinner.', '一家人都回来吃饭了。', 'reunion'], ['beat', 'The lion dancers need a drummer!', '舞狮队少一个打鼓的！'], ['watch', 'Bang! Morning comes with firecrackers.', '噼里啪啦，天亮了！', 'newyear'], ['tune', 'Somebody turns on the music.', '有人放起了音乐。', 'newyear'], ['!chat', 'The guests have gone. Tea at last.', '客人走了，坐下来喝口茶。']]),
  market: T('🧺', 'Off to the market', '去菜市场', [['!shop', 'Before you go out, here is your list.', '出门前，先看看购物单。'], ['saying', 'You hum a line on the way.', '路上，想起一句老话。'], ['!watch', 'You are at the market now.', '到菜市场了。', 'market'], ['!shop+', 'Here is the stall. What was on the list?', '摊子到了，要买什么来着？'], ['pay', 'Time to pay.', '该付钱了。'], ['sort', 'Home again. Let us put things away.', '回到家，把东西收好。', 'fridge'], ['!chat', 'You sit down with your tea.', '坐下来，喝口茶。']]),
  friend: T('🚌', 'Meeting an old friend', '去见老朋友', [['!message', 'Your phone buzzes.', '手机响了一下。'], ['order', 'Time to get ready.', '准备出门。', 'out'], ['!watch', 'You are waiting for the bus.', '你在等巴士。', 'bus'], ['route', 'You get off. Now, which way?', '下车了，往哪里走？'], ['clock', 'Are you on time?', '看看有没有迟到。'], ['!message+', 'Your friend is waving at you.', '老朋友在向你招手。'], ['!chat', 'The two of you sit down for tea.', '两个人坐下来喝茶。']]),
  home: T('🏠', 'A day at home', '在家的一天', [['!today', 'You open the curtains.', '你拉开窗帘。'], ['!watch', 'There is always something to do at home.', '家里总有事情做。', 'kitchen,laundry,parcel'], ['missing', 'You tidy the table.', '你在收拾桌子。'], ['jigsaw', 'You find an old puzzle in a drawer.', '抽屉里有一盒旧拼图。', 'photo'], ['life', 'And then…', '这时候……'], ['!order', 'One more job to do.', '还有一件事要做。'], ['!chat', 'Done. Tea time.', '忙完了，喝茶。']]),
  party: T('🎂', 'Your birthday', '你的生日会', [['!family', 'The family is coming today.', '今天家人都来。'], ['change', 'Somebody buys the cake.', '有人去买蛋糕。'], ['!watch', 'Everyone is here!', '大家都到齐了！', 'birthday'], ['!find', 'So many presents.', '好多礼物。', 'presents'], ['match', 'The children want a game of cards.', '孩子们要跟你玩翻牌。'], ['riddle', 'The children ask you a riddle.', '孩子们出谜语给你猜。'], ['!chat', 'The cake is cut, the tea is poured.', '切了蛋糕，倒了茶。']]),
  cook: T('🍳', 'Cooking a good meal', '做一顿好菜', [['saying', 'You tie on your apron.', '你系上围裙。'], ['!sort', 'First, find what you need.', '先把东西找出来。', 'room'], ['!watch', 'The fire is on.', '开火了。', 'wok'], ['hobby', 'Somebody asks you how it is done.', '有人来向你请教。', 'cook'], ['!order', 'And the rice?', '那饭呢？', 'rice'], ['odd', 'You set the table.', '你在摆桌子。'], ['!chat', 'Everybody eats. You did that.', '大家吃得好香，都是你做的。']]),
  park: T('🌳', 'Morning in the park', '公园的早晨', [['!today', 'The air is fresh this morning.', '早上空气真好。'], ['!watch', 'You have brought your kite.', '你带了风筝来。', 'pond'], ['find', 'Listen, birds!', '听，有鸟叫！', 'birds'], ['move', 'A group is stretching. You sit down and join in.', '大家在做操，你也坐下来一起做。'], ['!riddle', 'A man on the bench has a riddle for you.', '长椅上的老伯出谜语给你猜。'], ['hobby', 'You start chatting about what you like.', '你们聊起了爱好。'], ['!chat', 'You rest on the bench with your flask.', '坐在长椅上，打开保温杯。']]),
  work: T('💼', 'Back at your old job', '回到老本行', [['!job', 'They need you back for one day.', '今天，他们请你回去帮忙。'], ['trail', 'You check the numbers.', '你核对一下数字。'], ['!job', 'A young colleague asks you.', '年轻同事来问你。'], ['pay', 'The accounts need a careful eye.', '账目要细心看。'], ['find', 'Something is hiding among the papers.', '东西混在一起了，找一找。'], ['!job', 'One last question for the expert.', '最后再请教老前辈一个问题。'], ['!chat', 'They thank you with a cup of tea.', '大家请你喝茶，谢谢你。']], o => !!o.work),
  train: T('🚆', 'A trip by train', '坐火车去旅行', [['!read', 'Here is your ticket.', '这是你的车票。', 'ticket'], ['order', 'All set for the trip?', '行李都准备好了吗？', 'travel'], ['!watch', 'You have a seat by the window.', '你坐在靠窗的位子。', 'train'], ['hobby', 'The passenger next to you likes to chat.', '旁边的乘客跟你聊了起来。', 'travel'], ['route', 'You have arrived. Which way to the hotel?', '到站了，往哪里走？'], ['!tune', 'Someone in the square is playing music.', '广场上，有人在演奏。'], ['!chat', 'You order tea and watch the people.', '你点了杯茶，看着来来往往的人。']]),
  fish: T('🎣', 'Gone fishing', '去钓鱼', [['!order', 'The lake is quiet this morning.', '早上的湖边，静悄悄的。', 'fishing'], ['!watch', 'You cast your line.', '你把鱼竿抛了出去。', 'fishing'], ['hobby', 'Another fisherman asks for a tip.', '旁边的钓友向你请教。', 'fish'], ['sort', 'A child asks you about the animals.', '小朋友问你动物住在哪里。', 'sky'], ['trail', 'You count the ripples.', '你数着水波。'], ['!saying', 'An old line comes to mind.', '你想起一句老话。'], ['!chat', 'You pour tea from your flask.', '你从保温瓶里倒出热茶。']]),
  night: T('🏮', 'The night market', '逛夜市', [['!shop', 'The family asks you to bring something back.', '家人请你带点东西回来。'], ['!watch', 'What a crowd, and what a smell!', '好热闹，好香啊！', 'night'], ['odd', 'A stall is selling all sorts of things.', '有一摊，什么都卖。'], ['change', 'You stop for a snack.', '你停下来买点心。'], ['!shop+', 'Now, what did they ask for?', '家人要你带什么来着？'], ['tune', 'A street musician plays for you.', '街头艺人为你演奏。'], ['!chat', 'Home again, with tea and snacks.', '回到家，配着点心喝茶。']]),
  clinic: T('🩺', 'A check-up', '去做检查', [['clock', 'You have an appointment today.', '今天约了医生。'], ['!watch', 'You take a seat and wait.', '你坐下来等叫号。', 'clinic'], ['!read', 'The nurse hands you a bottle.', '护士给你一个瓶子。', 'label'], ['missing', 'A little game while you wait.', '等的时候，玩个小游戏。'], ['!life', 'On the way home…', '回家的路上……'], ['pairs', 'You put your things away.', '你把东西收好。'], ['!chat', 'All done. You earned your tea.', '都办好了，该喝茶了。']]),
  teahouse: T('🫖', 'Morning tea with friends', '饮早茶', [['!message', 'A friend sends you a message.', '老朋友发来消息。'], ['move', 'A little stretch before you go.', '出门前，先活动活动。'], ['!watch', 'The tea house is full of steam and chatter.', '茶楼里热气腾腾，好热闹。', 'teahouse'], ['pay', 'You insist on paying.', '你抢着付钱。'], ['tune', 'An old song is playing.', '店里放着一首老歌。'], ['!message+', 'Your friend looks at you.', '老朋友看着你。'], ['!chat', 'One more pot. No hurry.', '再来一壶，不着急。']]),
  garden: T('🥬', 'Your vegetable patch', '你的小菜园', [['!order', 'The soil is just right today.', '今天的土正好。', 'plant'], ['!watch', 'You roll up your sleeves.', '你卷起袖子。', 'garden'], ['hobby', 'A neighbour leans over the fence.', '邻居趴在篱笆上，向你请教。', 'garden'], ['find', 'Listen! Who is singing in the tree?', '听！谁在树上唱歌？', 'birds'], ['jigsaw', 'You rest and open a puzzle.', '歇一歇，拼个图。'], ['!saying', 'Your father used to say…', '你想起老人家常说的话。'], ['!chat', 'Tea in the shade.', '在树荫下喝茶。']]),
  beach: T('🏖️', 'A day at the beach', '去海边', [['!sort', 'You pack your bag.', '你在收拾行李。', 'season'], ['beat', 'Someone is drumming on the sand.', '沙滩上，有人在打鼓。'], ['!watch', 'You stretch out under the umbrella.', '你在大伞下坐下来。', 'beach'], ['trail', 'You count the waves.', '你数着海浪。'], ['match', 'The children have brought their cards.', '孩子们带了纸牌来。'], ['!riddle', 'A riddle to pass the time.', '猜个谜语，打发时间。'], ['!chat', 'The sun goes down over the water.', '太阳慢慢落进海里。']]),
  wedding: T('💐', 'A wedding', '喝喜酒', [['!read', 'An invitation comes, and a train ticket.', '收到请帖，还有一张车票。', 'ticket'], ['order', 'What do you do first?', '先做什么呢？', 'out'], ['!watch', 'The music starts. Everyone stands.', '音乐响起，大家都站了起来。', 'wedding'], ['match', 'A game while you wait for dinner.', '等上菜的时候，玩个小游戏。'], ['!tune', 'The band plays for the guests.', '乐队为客人演奏。'], ['saying', 'They ask you to say a few words.', '大家请你说几句话。'], ['!chat', 'A quiet cup of tea after the party.', '热闹过后，静静喝杯茶。']]),
  moon: T('🥮', 'Mid-Autumn', '过中秋', [['!shop', 'The family needs a few things for tonight.', '今晚过节，还差几样东西。'], ['festival', 'The children have questions.', '孩子们有好多问题。'], ['!watch', 'The moon is coming up.', '月亮升起来了。', 'moon'], ['!shop+', 'Did we buy everything?', '东西都买齐了吗？'], ['beat', 'Somebody brings out a drum.', '有人拿出了一面鼓。'], ['saying', 'You look up at the moon.', '你抬头看着月亮。'], ['!chat', 'Mooncakes, tea and family.', '月饼、热茶，一家人。']]),
  old: T('📻', 'The good old days', '旧时光', [['!oldies', 'You open an old box.', '你打开一个旧箱子。'], ['!saying', 'There is a note inside, in old handwriting.', '里面有一张旧字条。'], ['oldies', 'And what is this?', '这又是什么？'], ['!hobby', 'It reminds you of something you love.', '让你想起喜欢的事。'], ['!family', 'A photo falls out.', '掉出来一张照片。'], ['riddle', 'And a riddle you knew as a child.', '还有小时候的谜语。'], ['!chat', 'You close the box and sip your tea.', '合上箱子，喝口茶。']]),
};
// How the journeys are grouped on the "where to" page.
export const PLACES = [[B('Close to home', '就在附近'), ['market', 'teahouse', 'park', 'friend', 'clinic']], [B('At home', '在家里'), ['home', 'cook', 'garden', 'old']], [B('Further away', '走远一点'), ['beach', 'train', 'fish', 'night', 'work']], [B('Special days', '特别的日子'), ['party', 'wedding', 'newyear', 'moon']]];
export const tripsFor = o => Object.keys(TRIPS).filter(k => !TRIPS[k].need || TRIPS[k].need(o));
// The one played longest ago comes first; "another one" walks down the list.
// In a festival's weeks, its journey comes round every third day.
export function nextTrip(o, sessions, skip = 0, now = new Date()) {
  const fest = season(now); if (!skip && fest && !sessions.some(s => s.trip === fest && now - s.start < 3 * 864e5)) return fest;
  const ks = tripsFor(o).filter(k => k !== 'newyear' && k !== 'moon').concat('newyear', 'moon'), last = k => Math.max(0, ...sessions.filter(s => s.trip === k).map(s => s.start)), sorted = ks.map((k, i) => [last(k), i, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return sorted[skip % ks.length][2];
}

const ANY = ['saying', 'riddle', 'odd', 'pairs', 'order', 'oldies', 'life', 'hobby', 'missing', 'today'];
export function buildSession({ trip, people = [], videos = [], sessions = [], lang = 'en', cur = '$', length = 7, now = new Date(), rng = Math.random, who = 'other', loves = [], work = '', off = [] }) {
  const recent = [...sessions].sort((a, b) => b.start - a.start).slice(0, 4).flatMap(s => s.items || []), seen = new Set(recent.map(i => i.id)), used = [];
  const o = { people, videos, lang, cur, now, rng, who, loves, work, seen }, t = TRIPS[trip] || TRIPS[nextTrip(o, sessions, 0, now)];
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
