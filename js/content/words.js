// Sayings, riddles, odd one out: things learnt long ago usually stay strong, so these open a session.
import { B, same, opt, fresh, choices } from './kit.js';

// Sayings are language-specific: [id, start, answer, wrong answers, meaning]
const SAY = {
  zh: [
    ['z1', '一寸光阴一寸 ___', '金', ['银', '心', '土'], '时间比金子还宝贵。'],
    ['z2', '家和万事 ___', '兴', ['新', '大', '忙'], '一家人和睦，什么都顺。'],
    ['z3', '饭后百步走，活到 ___', '九十九', ['二十二', '六十六', '五十五'], '吃饱了走一走，身体好。'],
    ['z4', '远亲不如近 ___', '邻', ['路', '山', '门'], '好邻居最难得。'],
    ['z5', '桂林山水甲 ___', '天下', ['地上', '海外', '江南'], '桂林的风景最有名。'],
    ['z6', '床前明月光，疑是地上 ___', '霜', ['雪', '水', '花'], '李白的《静夜思》。'],
    ['z7', '种瓜得瓜，种豆得 ___', '豆', ['瓜', '米', '花'], '做什么事，得什么果。'],
    ['z8', '早睡早起身体 ___', '好', ['高', '累', '小'], '说得对。'],
    ['z9', '不到长城非好 ___', '汉', ['人', '事', '友'], '有志气的人不放弃。'],
    ['z10', '三个臭皮匠，胜过一个 ___', '诸葛亮', ['关公', '孙悟空', '李白'], '人多主意多。'],
    ['z11', '画蛇添 ___', '足', ['头', '花', '水'], '多此一举。'],
    ['z12', '月到中秋分外 ___', '明', ['远', '小', '红'], '中秋的月亮最圆最亮。'],
    ['z13', '上有天堂，下有 ___', '苏杭', ['北京', '上海', '广东'], '说的是苏州和杭州。'],
    ['z14', '春眠不觉晓，处处闻啼 ___', '鸟', ['鸡', '狗', '猫'], '孟浩然的《春晓》。'],
  ],
  en: [
    ['e1', 'An apple a day keeps the ___ away', 'doctor', ['teacher', 'rain', 'cat'], 'Fruit is good for us.'],
    ['e2', 'The early bird catches the ___', 'worm', ['bus', 'sun', 'fish'], 'It pays to start early.'],
    ['e3', "Don't count your chickens before they ___", 'hatch', ['sleep', 'fly', 'eat'], 'Wait until it really happens.'],
    ['e4', 'Many hands make light ___', 'work', ['bread', 'rain', 'money'], 'Helping each other is easier.'],
    ['e5', 'Better late than ___', 'never', ['early', 'today', 'hungry'], 'It is fine to take our time.'],
    ['e6', 'When the cat is away, the mice will ___', 'play', ['cook', 'read', 'cry'], 'Nobody is watching!'],
    ['e7', 'Rome was not built in a ___', 'day', ['box', 'year', 'field'], 'Good things take time.'],
    ['e8', 'Two heads are better than ___', 'one', ['ten', 'none', 'hats'], 'Thinking together helps.'],
    ['e9', 'Practice makes ___', 'perfect', ['noise', 'dinner', 'money'], 'A little every day.'],
    ['e10', 'There is no place like ___', 'home', ['work', 'school', 'town'], 'So true.'],
    ['e11', 'Every cloud has a silver ___', 'lining', ['spoon', 'coin', 'ring'], 'Something good is hiding in there.'],
    ['e12', 'Actions speak louder than ___', 'words', ['drums', 'birds', 'cars'], 'What we do matters most.'],
  ],
};
export function saying({ lang, seen, level, rng }) {
  const [id, start, ok, wrong, mean] = fresh(SAY[lang].map(s => Object.assign([...s], { id: 'say-' + s[0] })), seen, rng);
  return { id: 'say-' + id, kind: 'choice', skill: 'words', big: same(start),
    ask: B('How does this saying end?', '这句话，最后怎么说？'),
    hint: lang === 'zh' ? same('慢慢念一遍，听听哪个顺口。') : same('Say it slowly out loud. Which one sounds right?'),
    done: same(mean), options: choices(opt(same(ok)), wrong.map(w => opt(same(w))), level, rng) };
}

const R = [
  ['r1', B('It has a face and two hands, but no legs. What is it?', '有脸有手没有脚，滴答滴答不停跑。是什么？'), ['🕰️', 'A clock', '钟'], [['🧤', 'Gloves', '手套'], ['🪑', 'A chair', '椅子'], ['📻', 'A radio', '收音机']], B('It tells the time.', '它告诉我们时间。')],
  ['r2', B('A rough house, a red curtain, a little white fellow inside. You can eat it.', '麻屋子，红帐子，里面住着个白胖子。是什么？'), ['🥜', 'A peanut', '花生'], [['🥚', 'An egg', '鸡蛋'], ['🍎', 'An apple', '苹果'], ['🍚', 'Rice', '米饭']], B('Good with a cup of tea.', '配茶正好。')],
  ['r3', B('It gets wetter the more it dries. What is it?', '越擦越湿，天天帮你把水吸。是什么？'), ['🧺', 'A towel', '毛巾'], [['☂️', 'An umbrella', '雨伞'], ['🧼', 'Soap', '肥皂'], ['🪣', 'A bucket', '水桶']], B('It takes the water from us.', '水都到它身上去了。')],
  ['r4', B('It opens when it rains and closes when it stops.', '下雨它开花，天晴它收起。是什么？'), ['☂️', 'An umbrella', '雨伞'], [['🌻', 'A sunflower', '向日葵'], ['🚪', 'A door', '门'], ['👒', 'A hat', '帽子']], B('Take one along today?', '出门记得带。')],
  ['r5', B('Many teeth, but it never eats. You use it each morning.', '牙齿一排排，从来不吃菜，早上帮你理头发。是什么？'), ['💇', 'A comb', '梳子'], [['🍴', 'A fork', '叉子'], ['🔑', 'A key', '钥匙'], ['🪥', 'A toothbrush', '牙刷']], B('For the hair.', '梳头用的。')],
  ['r6', B('Small as a coin at night, round as a plate at mid-autumn.', '有时像圆盘，有时像小船，晚上挂在天上面。是什么？'), ['🌕', 'The moon', '月亮'], [['☀️', 'The sun', '太阳'], ['⭐', 'A star', '星星'], ['🎈', 'A balloon', '气球']], B('Full in the middle of the lunar month.', '十五的月亮十六圆。')],
  ['r7', B('Black and white coat, loves bamboo.', '黑白大衣身上穿，最爱竹子吃不完。是什么动物？'), ['🐼', 'A panda', '熊猫'], [['🐧', 'A penguin', '企鹅'], ['🐄', 'A cow', '奶牛'], ['🦓', 'A zebra', '斑马']], B('It eats most of the day.', '它一天大半时间都在吃。')],
  ['r8', B('It goes up and down the hill but never moves.', '上山下山天天在，自己从来不走开。是什么？'), ['🛣️', 'A road', '路'], [['🐐', 'A goat', '山羊'], ['🌧️', 'Rain', '雨'], ['🚲', 'A bicycle', '自行车']], B('We are the ones who move.', '走的是我们。')],
];
export function riddle({ seen, level, rng }) {
  const [id, q, ok, wrong, fact] = fresh(R.map(s => Object.assign([...s], { id: 'riddle-' + s[0] })), seen, rng);
  const o = ([pic, en, zh]) => opt(B(en, zh), pic);
  return { id: 'riddle-' + id, kind: 'choice', skill: 'thinking', big: q, ask: B('What is it?', '猜猜看'),
    hint: B('Look at each picture and check it against the riddle.', '看看每张图，跟谜语对一对。'), done: fact,
    options: choices(o(ok), wrong.map(o), level, rng) };
}

// [id, the odd one, why, the group]
const ODD = [
  ['fruit', ['🔨', 'Hammer', '锤子'], B('The others are fruit.', '其他都是水果。'), [['🍌', 'Banana', '香蕉'], ['🍊', 'Orange', '橙子'], ['🍉', 'Watermelon', '西瓜']]],
  ['fly', ['🐢', 'Tortoise', '乌龟'], B('The others can fly.', '其他都会飞。'), [['🦅', 'Eagle', '老鹰'], ['🦋', 'Butterfly', '蝴蝶'], ['✈️', 'Aeroplane', '飞机']]],
  ['cold', ['🍜', 'Hot noodles', '热汤面'], B('The others are cold.', '其他都是冰的。'), [['🍦', 'Ice cream', '冰淇淋'], ['🧊', 'Ice', '冰块'], ['⛄', 'Snowman', '雪人']]],
  ['wheels', ['⛵', 'Sailing boat', '帆船'], B('The others have wheels.', '其他都有轮子。'), [['🚲', 'Bicycle', '自行车'], ['🚌', 'Bus', '巴士'], ['🚗', 'Car', '汽车']]],
  ['sea', ['🐓', 'Rooster', '公鸡'], B('The others live in the sea.', '其他都住在海里。'), [['🐙', 'Octopus', '章鱼'], ['🐠', 'Fish', '鱼'], ['🦀', 'Crab', '螃蟹']]],
  ['wear', ['🥢', 'Chopsticks', '筷子'], B('We wear the others.', '其他都是穿戴的。'), [['👞', 'Shoes', '鞋子'], ['👕', 'Shirt', '衣服'], ['🧢', 'Cap', '帽子']]],
  ['light', ['🧹', 'Broom', '扫把'], B('The others give light.', '其他都会发光。'), [['🕯️', 'Candle', '蜡烛'], ['💡', 'Light bulb', '灯泡'], ['🏮', 'Lantern', '灯笼']]],
  ['music', ['📖', 'Book', '书'], B('The others make music.', '其他都能演奏音乐。'), [['🎹', 'Piano', '钢琴'], ['🥁', 'Drum', '鼓'], ['🎻', 'Violin', '小提琴']]],
];
export function odd({ seen, rng }) {
  const [id, bad, why, group] = fresh(ODD.map(s => Object.assign([...s], { id: 'odd-' + s[0] })), seen, rng);
  const o = ([pic, en, zh]) => opt(B(en, zh), pic);
  return { id: 'odd-' + id, kind: 'choice', skill: 'thinking', ask: B('Which one does not belong?', '哪一个跟别的不一样？'),
    hint: B('Three of them have something in common. What do they do?', '有三样是同一类的。它们有什么用？'), done: why,
    options: choices(o(bad), group.map(o), 3, rng) };
}
