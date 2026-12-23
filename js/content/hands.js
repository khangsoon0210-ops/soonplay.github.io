// Games that use eyes and hands: shopping from memory, what is missing, sorting, finding, counting trails, finding the way.
import { B, same, opt, pick, int, shuffle, fresh, choices } from './kit.js';
const G = s => s.trim().split('\n').map(l => { const [pic, en, zh] = l.trim().split(' '); return { pic, t: B(en.replace(/_/g, ' '), zh) }; });
const FOOD = G(`🍊 Oranges 橙子
🥚 Eggs 鸡蛋
🐟 Fish 鱼
🥬 Greens 青菜
🍞 Bread 面包
🥛 Milk 牛奶
🍅 Tomatoes 番茄
🧅 Onions 洋葱
🍌 Bananas 香蕉
🥕 Carrots 胡萝卜
🍗 Chicken 鸡肉
🌽 Corn 玉米`);
const THINGS = G(`🔑 Keys 钥匙
👓 Glasses 眼镜
☂️ Umbrella 雨伞
🧢 Cap 帽子
📖 Book 书
🍎 Apple 苹果
⏰ Clock 闹钟
🧦 Socks 袜子
✂️ Scissors 剪刀
🥄 Spoon 勺子
🕯️ Candle 蜡烛
🌹 Rose 玫瑰`);
const say = (l, xs) => l === 'zh' ? xs.map(x => x.t.zh).join('、') : xs.map(x => x.t.en.toLowerCase()).join(', ');

// Read a list now, pick the things off the shelf later.
export function shop({ level, rng }) {
  const all = shuffle(FOOD, rng), n = level + 1, buy = all.slice(0, n), list = B(say('en', buy), say('zh', buy)), id = 'shop-' + buy.map(x => x.t.en).sort().join('');
  return [{ id, kind: 'note', skill: 'memory', from: B('Shopping list', '购物单'), items: buy, note: list, ask: B('Take a good look. We will buy these soon.', '仔细看看，等一下就去买这些。') },
    { id: id + '-q', kind: 'find', skill: 'memory', ask: B(`What was on the list? There were ${n} things.`, `购物单上有什么？一共${n}样。`), grid: shuffle(all.slice(0, level === 1 ? 6 : 9).map((x, i) => ({ ...x, ok: i < n })), rng), hint: B(`The list said: ${list.en}.`, `单子上写着：${list.zh}。`), no: B('That one was not on the list.', '这个不在单子上。'), done: B('Everything is in the basket.', '东西都买齐了。') }];
}

// Look at the table, the cloth goes over, one thing has gone.
export function missing({ level, rng }) {
  const xs = shuffle(THINGS, rng), n = level + 2, on = xs.slice(0, n), gone = pick(on, rng), rest = shuffle(on.filter(x => x !== gone), rng);
  return { id: 'miss-' + gone.t.en, kind: 'look', skill: 'memory', look: on, after: rest, first: B('Look at the things on the table.', '看看桌上有什么。'), ask: B('One thing has gone. Which one?', '少了一样，是哪一样？'),
    hint: B('Here is the table as it was.', '再看一次原来的桌子。'), done: B(`The ${gone.t.en.toLowerCase()} had gone.`, `不见的是${gone.t.zh}。`), options: choices(opt(gone.t, gone.pic), xs.slice(n).map(x => opt(x.t, x.pic)), level, rng) };
}

const SORT = [
  ['fridge', B('Putting the shopping away', '把买的东西放好'), [['🧊', 'Fridge', '冰箱'], ['🗄️', 'Cupboard', '橱柜']], [['🥛', 'Milk', '牛奶', 0], ['🐟', 'Fresh fish', '鲜鱼', 0], ['🍦', 'Ice cream', '冰淇淋', 0], ['🍚', 'Rice', '米', 1], ['🧂', 'Salt', '盐', 1], ['🥫', 'Tinned food', '罐头', 1]]],
  ['season', B('Packing clothes away', '整理衣服'), [['☀️', 'Hot days', '夏天'], ['❄️', 'Cold days', '冬天']], [['🩳', 'Shorts', '短裤', 0], ['🩴', 'Sandals', '拖鞋', 0], ['🕶️', 'Sunglasses', '墨镜', 0], ['🧣', 'Scarf', '围巾', 1], ['🧤', 'Gloves', '手套', 1], ['🧥', 'Thick coat', '厚外套', 1]]],
  ['room', B('Tidying the house', '收拾屋子'), [['🍳', 'Kitchen', '厨房'], ['🛁', 'Bathroom', '浴室']], [['🥢', 'Chopsticks', '筷子', 0], ['🔪', 'Knife', '菜刀', 0], ['🍽️', 'Plates', '盘子', 0], ['🪥', 'Toothbrush', '牙刷', 1], ['🧴', 'Shampoo', '洗发水', 1], ['🧻', 'Toilet paper', '卫生纸', 1]]],
  ['sky', B('Where do they live?', '它们住在哪里？'), [['☁️', 'Sky', '天上'], ['🌊', 'Water', '水里']], [['🦅', 'Eagle', '老鹰', 0], ['🦋', 'Butterfly', '蝴蝶', 0], ['🐝', 'Bee', '蜜蜂', 0], ['🐠', 'Fish', '鱼', 1], ['🐙', 'Octopus', '章鱼', 1], ['🐋', 'Whale', '鲸鱼', 1]]],
];
export function sort({ level, rng, seen, want }) {
  const s = SORT.map(x => Object.assign([...x], { id: 'sort-' + x[0] })), [id, title, bins, items] = want ? s.find(x => x[0] === want) : fresh(s, seen, rng), o = ([pic, en, zh, bin]) => ({ pic, t: B(en, zh), bin });
  const a = shuffle(items.filter(x => !x[3]), rng), c = shuffle(items.filter(x => x[3]), rng), n = level === 1 ? 2 : 3;
  return { id: 'sort-' + id, kind: 'sort', skill: 'thinking', big: title, ask: B('Where does this go?', '这个放哪里？'), bins: bins.map(o), items: shuffle([...a.slice(0, n), ...c.slice(0, n)], rng).map(o), hint: B('Think where you would look for it.', '想一想，平时会去哪里找它？'), done: B('Everything in its place.', '都放好了，整整齐齐。') };
}

const FIND = [['🐦', 'birds', '小鸟', ['🌳', '🌸', '🦋', '🍃']], ['🎁', 'presents', '礼物', ['🎈', '🧁', '🎂', '🕯️']], ['🐈', 'cats', '猫', ['🐕', '🐇', '🐿️', '🦔']], ['🍎', 'apples', '苹果', ['🍅', '🍒', '🍑', '🍓']], ['⭐', 'stars', '星星', ['🌙', '☁️', '⚡', '🌈']]];
export function find({ level, rng, want }) {
  const [pic, en, zh, other] = want ? FIND.find(f => f[1] === want) : pick(FIND, rng), size = [9, 12, 16][level - 1], n = int(level + 1, level + 3, rng);
  return { id: 'find-' + en, kind: 'find', skill: 'attention', small: true, big: B(`${pic} Find all the ${en}`, `${pic} 找出所有的${zh}`), ask: B(`There are ${n} of them.`, `一共有${n}个。`), grid: shuffle([...Array(size)].map((_, i) => i < n ? { pic, ok: true, t: B(en, zh) } : { pic: pick(other, rng), t: B('something else', '别的') }), rng),
    hint: B('Go row by row, from left to right.', '一行一行，从左看到右。'), no: B('Not that one. Have another look.', '不是这个，再看看。'), done: B(`All ${n} found.`, `${n}个都找到了。`) };
}

const ZOO = ['🐀 Rat 鼠', '🐂 Ox 牛', '🐅 Tiger 虎', '🐇 Rabbit 兔', '🐉 Dragon 龙', '🐍 Snake 蛇', '🐎 Horse 马', '🐐 Goat 羊', '🐒 Monkey 猴', '🐓 Rooster 鸡', '🐕 Dog 狗', '🐖 Pig 猪'].map(s => { const [p, en, zh] = s.split(' '); return { pic: p, t: B(en, zh) }; });
export function trail({ level, rng, lang }) {
  const zoo = lang === 'zh' && level > 1 && rng() < .4, n = [6, 9, 12][level - 1], back = !zoo && level === 3;
  const nodes = [...Array(n)].map((_, i) => zoo ? { n: i, ...ZOO[i] } : { n: i, t: same(back ? n - i : i + 1) });
  return { id: 'trail-' + (zoo ? 'zoo' : back ? 'back' : n), kind: 'trail', skill: 'attention', nodes: shuffle(nodes, rng), ask: zoo ? B('Tap the zodiac animals in order, from the rat.', '按十二生肖的顺序，从鼠开始按。') : back ? B(`Count down from ${n} to 1.`, `从${n}倒着数到1。`) : B(`Tap the numbers in order, 1 to ${n}.`, `按顺序，从1按到${n}。`), hint: B('The next one is glowing.', '下一个亮起来了。'), done: B('All in a row.', '一个不漏。') };
}

const SPOT = G(`🏥 Hospital 医院
🏦 Bank 银行
🍜 Noodle_shop 面馆
🏫 School 学校
🏪 Shop 便利店
🌳 Park 公园
💈 Barber 理发店
📮 Post_office 邮局
🍵 Tea_house 茶楼`);
export function route({ level, rng }) {
  const p = shuffle(SPOT, rng).slice(0, 6), up = int(1, 3, rng), right = rng() < .5; // two columns of three places, one road up the middle
  const i = (3 - up) * 2 + (right ? 1 : 0), at = (k) => [k % 2 ? 236 : 64, 46 + Math.floor(k / 2) * 72], goal = p[i], back = level === 3;
  const ord = ['first', 'second', 'third'][up - 1], svg = `<svg class="map" viewBox="0 0 300 270" role="img" aria-label="map"><rect width="300" height="270" rx="16" fill="#dfeccb"/><path d="M150 270V20M100 46h100M100 118h100M100 190h100" stroke="#fff" stroke-width="34" stroke-linecap="round"/><path d="M150 262V24" stroke="#c9b98e" stroke-width="3" stroke-dasharray="9 9"/>${p.map((s, k) => { const [x, y] = at(k); return `<rect x="${x - 40}" y="${y - 31}" width="80" height="62" rx="12" fill="#fff" stroke="#2a1a10" stroke-width="2.5"/><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="36">${s.pic}</text>`; }).join('')}<circle cx="150" cy="248" r="13" fill="#c1281d" stroke="#fff" stroke-width="3"/><path d="M150 232v-16M143 222l7-8 7 8" stroke="#c1281d" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  const turn = right ? B('right', '右') : B('left', '左');
  return { id: `route-${up}-${right}-${goal.t.en}`, kind: 'choice', skill: 'thinking', svg, big: back ? null : B(`Walk up the road and turn ${turn.en} at the ${ord} crossing.`, `往前走，到第${up}个路口向${turn.zh}转。`),
    ask: back ? B(`You want the ${goal.t.en.toLowerCase()}. Which way?`, `你要去${goal.t.zh}，怎么走？`) : B('Where are you now? You start at the red dot.', '从红点出发，你到了哪里？'), hint: B('Put a finger on the red dot and walk it along the road.', '手指放在红点上，沿着路走一走。'), done: B(`That takes you to the ${goal.t.en.toLowerCase()}.`, `这样就到${goal.t.zh}了。`),
    options: back ? choices(opt(B(`${ord[0].toUpperCase() + ord.slice(1)} crossing, turn ${turn.en}`, `第${up}个路口，向${turn.zh}转`)), [[up, !right], [up % 3 + 1, right], [up % 3 + 1, !right]].map(([u, r]) => opt(B(`${['First', 'Second', 'Third'][u - 1]} crossing, turn ${r ? 'right' : 'left'}`, `第${u}个路口，向${r ? '右' : '左'}转`))), 3, rng) : choices(opt(goal.t, goal.pic), p.filter(x => x !== goal).map(x => opt(x.t, x.pic)), level + 1, rng) };
}

const PAIR = `🔒 a lock 锁|🔑 A key 钥匙 / 🪥 a toothbrush 牙刷|🧴 Toothpaste 牙膏 / 🍵 a teacup 茶杯|🫖 A teapot 茶壶 / ✉️ a letter 信|📮 A postbox 邮筒 / 🌧️ rain 下雨天|☂️ An umbrella 雨伞 / 🔨 a hammer 锤子|📌 A nail 钉子 / 🐝 a bee 蜜蜂|🍯 Honey 蜂蜜 / 🎣 a fishing rod 鱼竿|🐟 A fish 鱼 / 🛏️ a bed 床|😴 Sleep 睡觉 / 🧵 thread 线|🪡 A needle 针 / 🐔 a hen 母鸡|🥚 An egg 鸡蛋 / 🎂 a birthday cake 生日蛋糕|🕯️ Candles 蜡烛`.split(' / ').map((s, i) => { const [a, c] = s.split('|').map(x => { const w = x.split(' '); return { pic: w[0], t: B(w.slice(1, -1).join(' '), w.at(-1)) }; }); return { id: 'pair-' + i, a, c }; });
export function pairs({ level, rng, seen }) {
  const p = fresh(PAIR, seen, rng);
  return { id: p.id, kind: 'choice', skill: 'thinking', pic: p.a.pic, ask: B(`What goes with ${p.a.t.en}?`, `跟${p.a.t.zh}最配的是什么？`), hint: B('Picture yourself using it. What is in your other hand?', '想象你正在用它，另一只手拿着什么？'), done: B('They belong together.', '它们是一对。'), options: choices(opt(p.c.t, p.c.pic), PAIR.filter(x => x !== p).map(x => opt(x.c.t, x.c.pic)), level, rng) };
}
