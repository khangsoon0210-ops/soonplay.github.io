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
    ['z15', '只要功夫深，铁杵磨成 ___', '针', ['刀', '钱', '粉'], '有耐心，什么都做得成。'],
    ['z16', '人逢喜事精神 ___', '爽', ['累', '慢', '小'], '高兴的时候，人也年轻。'],
    ['z17', '谁知盘中餐，粒粒皆 ___', '辛苦', ['好吃', '欢喜', '平安'], '李绅的《悯农》。'],
    ['z18', '有缘千里来相 ___', '会', ['吃', '问', '送'], '能遇见，就是缘分。'],
    ['z19', '一个和尚挑水吃，三个和尚 ___', '没水吃', ['吃得饱', '去钓鱼', '种青菜'], '人多，也要有人动手。'],
    ['z20', '春风又绿江南 ___', '岸', ['树', '人', '花'], '王安石的《泊船瓜洲》。'],
    ['z21', '不听老人言，吃亏在 ___', '眼前', ['明年', '饭后', '山上'], '老人家的经验，是宝。'],
    ['z22', '好记性不如烂 ___', '笔头', ['石头', '木头', '骨头'], '记下来，就不会忘。'],
    ['z23', '在家靠父母，出门靠 ___', '朋友', ['鞋子', '雨伞', '运气'], '老朋友最珍贵。'],
    ['z24', '塞翁失马，焉知非 ___', '福', ['马', '钱', '梦'], '坏事也可能变好事。'],
    ['z25', '举头望明月，低头思 ___', '故乡', ['晚饭', '兄弟', '春天'], '你的故乡在哪里？'],
    ['z26', '百闻不如一 ___', '见', ['听', '说', '吃'], '亲眼看过才算数。'],
    ['z27', '每逢佳节倍思 ___', '亲', ['乡', '家', '书'], '王维的诗，过节最想家人。'],
    ['z28', '一年之计在于 ___', '春', ['冬', '夜', '钱'], '一天之计在于晨。'],
    ['z29', '瑞雪兆丰 ___', '年', ['收', '雨', '田'], '下了好雪，来年收成好。'],
    ['z30', '千里送鹅毛，礼轻情意 ___', '重', ['轻', '长', '远'], '心意最要紧。'],
    ['z31', '老骥伏枥，志在千 ___', '里', ['年', '山', '家'], '曹操的诗，年纪大，志气更大。'],
    ['z32', '欲穷千里目，更上一层 ___', '楼', ['山', '树', '车'], '王之涣的《登鹳雀楼》。'],
    ['z33', '海内存知己，天涯若比 ___', '邻', ['家', '人', '海'], '老朋友，再远也像在隔壁。'],
    ['z34', '有志者事竟 ___', '成', ['难', '多', '早'], '只要肯做，就会成功。'],
    ['z35', '清官难断家务 ___', '事', ['钱', '人', '门'], '家里的事，自己最清楚。'],
    ['z36', '夕阳无限好，只是近黄 ___', '昏', ['河', '山', '金'], '晚霞最好看，值得慢慢看。'],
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
    ['e13', 'A stitch in time saves ___', 'nine', ['two', 'money', 'lunch'], 'Fix it while it is small.'],
    ['e14', 'All that glitters is not ___', 'gold', ['glass', 'cold', 'sold'], 'Look twice before you buy.'],
    ['e15', 'A friend in need is a friend ___', 'indeed', ['at last', 'tomorrow', 'in town'], 'You find out who they are.'],
    ['e16', 'Birds of a feather flock ___', 'together', ['forever', 'outside', 'early'], 'We like people like us.'],
    ['e17', 'Look before you ___', 'leap', ['sleep', 'eat', 'sing'], 'Think first.'],
    ['e18', 'You cannot teach an old dog new ___', 'tricks', ['songs', 'names', 'shoes'], 'We are here to prove that one wrong.'],
    ['e19', 'Where there is a will, there is a ___', 'way', ['wall', 'boat', 'cake'], 'Keep going.'],
    ['e20', 'Laughter is the best ___', 'medicine', ['dinner', 'weather', 'teacher'], 'And no side effects.'],
    ['e21', 'Too many cooks spoil the ___', 'broth', ['party', 'garden', 'song'], 'One boss in the kitchen.'],
    ['e22', 'Home is where the ___ is', 'heart', ['key', 'cat', 'bus'], 'So it is.'],
    ['e23', 'The more the ___', 'merrier', ['colder', 'later', 'sleepier'], 'Come one, come all.'],
    ['e24', 'You are never too old to ___', 'learn', ['shrink', 'fly', 'rust'], 'You prove it every day.'],
    ['e25', 'A penny saved is a penny ___', 'earned', ['lost', 'eaten', 'found'], 'Look after the small coins.'],
    ['e26', 'Still waters run ___', 'deep', ['fast', 'cold', 'dry'], 'Quiet people think a lot.'],
    ['e27', 'All roads lead to ___', 'Rome', ['work', 'bed', 'school'], 'There is more than one way.'],
    ['e28', 'Strike while the iron is ___', 'hot', ['cheap', 'new', 'wet'], 'Now is the moment.'],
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
  ['r9', B('Five brothers live together. Each has his own height and his own name.', '五个兄弟住一起，名字不同高矮不齐。是什么？'), ['🖐️', 'Fingers', '手指'], [['🦶', 'Feet', '脚'], ['👂', 'Ears', '耳朵'], ['🥢', 'Chopsticks', '筷子']], B('Give them a stretch.', '伸一伸，动一动。')],
  ['r10', B('Two thin brothers, always together, first to taste every dish.', '兄弟两个一样长，进进出出总成双，酸甜苦辣先来尝。是什么？'), ['🥢', 'Chopsticks', '筷子'], [['👟', 'Shoes', '鞋子'], ['🧦', 'Socks', '袜子'], ['👓', 'Glasses', '眼镜']], B('One alone is no use.', '少一根都不行。')],
  ['r11', B('It carries its house on its back and never hurries.', '背着房子走，走得慢悠悠。是什么？'), ['🐌', 'A snail', '蜗牛'], [['🐇', 'A rabbit', '兔子'], ['🐎', 'A horse', '马'], ['🐓', 'A rooster', '公鸡']], B('Always at home.', '走到哪里都是家。')],
  ['r12', B('I have keys but open no doors. I sing when you touch me.', '有键不能开门，一碰就会唱歌。是什么？'), ['🎹', 'A piano', '钢琴'], [['🔑', 'A key', '钥匙'], ['🚪', 'A door', '门'], ['📖', 'A book', '书']], B('Eighty-eight keys and no lock.', '八十八个键，没有一把锁。')],
  ['r13', B('Red coat, green hat, sweet inside, and little seeds on the outside.', '红衣服，绿帽子，满身都是小芝麻。是什么水果？'), ['🍓', 'A strawberry', '草莓'], [['🍌', 'A banana', '香蕉'], ['🍇', 'Grapes', '葡萄'], ['🥝', 'A kiwi', '猕猴桃']], B('Best straight from the plant.', '刚摘下来最甜。')],
  ['r14', B('The more you take away, the bigger it gets.', '越挖越大，越填越小。是什么？'), ['🕳️', 'A hole', '洞'], [['⛰️', 'A hill', '山'], ['🎂', 'A cake', '蛋糕'], ['🎈', 'A balloon', '气球']], B('Think about it with a spade.', '拿把铲子想一想。')],
  ['r15', B('It wakes the whole village and never owned a clock.', '头戴红帽子，天亮就唱歌，叫大家起床。是什么？'), ['🐓', 'A rooster', '公鸡'], [['🦉', 'An owl', '猫头鹰'], ['🐈', 'A cat', '猫'], ['🐟', 'A fish', '鱼']], B('Whether we like it or not.', '不想起也得起。')],
  ['r17', B('Dressed in red, it stands at the door and swallows letters.', '穿红衣，站路边，只吃信，不吃饭。是什么？'), ['📮', 'A postbox', '邮筒'], [['🚒', 'A fire engine', '消防车'], ['🍎', 'An apple', '苹果'], ['🎈', 'A balloon', '气球']], B('Remember writing to it?', '还记得写信的日子吗？')],
  ['r18', B('I follow you in the sun and hide when it is dark.', '你走它也走，你停它也停，天一黑就不见。是什么？'), ['👤', 'Your shadow', '影子'], [['🐕', 'A dog', '小狗'], ['🚗', 'A car', '汽车'], ['🧒', 'A child', '小孩']], B('Longest in the evening.', '傍晚的时候最长。')],
  ['r19', B('Thin skin, sweet inside, a bunch of little lanterns hanging from a vine.', '藤上挂着一串串，又圆又甜紫灯笼。是什么水果？'), ['🍇', 'Grapes', '葡萄'], [['🍉', 'A watermelon', '西瓜'], ['🍌', 'A banana', '香蕉'], ['🍍', 'A pineapple', '菠萝']], B('One is never enough.', '吃了一颗还想吃。')],
  ['r20', B('It has wings but no feathers, and carries people over the sea.', '有翅膀没羽毛，载着人们天上跑。是什么？'), ['✈️', 'An aeroplane', '飞机'], [['🦅', 'An eagle', '老鹰'], ['🦋', 'A butterfly', '蝴蝶'], ['🚢', 'A ship', '轮船']], B('Where did your first one take you?', '你第一次坐飞机去哪里？')],
  ['r21', B('Green outside, red inside, black dots all through it. Cold is best.', '绿衣裳，红肚皮，里面藏着黑珠子，夏天吃它最凉快。'), ['🍉', 'A watermelon', '西瓜'], [['🍓', 'A strawberry', '草莓'], ['🥝', 'A kiwi', '猕猴桃'], ['🍎', 'An apple', '苹果']], B('Tap it and listen.', '拍一拍，听声音就知道甜不甜。')],
  ['r22', B('The more people use it, the shorter it gets. It gives light for others.', '身子白又长，头上发红光，自己流着泪，把别人照亮。'), ['🕯️', 'A candle', '蜡烛'], [['💡', 'A light bulb', '灯泡'], ['⭐', 'A star', '星星'], ['🖍️', 'A crayon', '蜡笔']], B('Like a good teacher.', '就像好老师。')],
  ['r16', B('White as cotton, floats across the sky, sometimes cries.', '像棉花，不能弹，飘在天上，会哭会散。是什么？'), ['☁️', 'A cloud', '云'], [['🐑', 'A sheep', '绵羊'], ['🪁', 'A kite', '风筝'], ['❄️', 'Snow', '雪']], B('And then we need the umbrella.', '它一哭，我们就要打伞。')],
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
  ['drink', ['🍞', 'Bread', '面包'], B('The others are drinks.', '其他都是喝的。'), [['🍵', 'Tea', '茶'], ['☕', 'Coffee', '咖啡'], ['🥛', 'Milk', '牛奶']]],
  ['round', ['📏', 'Ruler', '尺子'], B('The others are round.', '其他都是圆的。'), [['⚽', 'Ball', '球'], ['🍽️', 'Plate', '盘子'], ['🪙', 'Coin', '硬币']]],
  ['tools', ['🍰', 'Cake', '蛋糕'], B('The others are tools.', '其他都是工具。'), [['🔧', 'Spanner', '扳手'], ['🪛', 'Screwdriver', '螺丝刀'], ['🪚', 'Saw', '锯子']]],
  ['time', ['🧦', 'Socks', '袜子'], B('The others tell us the time or date.', '其他都能看时间日期。'), [['⌚', 'Watch', '手表'], ['📅', 'Calendar', '日历'], ['⏰', 'Alarm clock', '闹钟']]],
  ['fire', ['🧊', 'Ice', '冰块'], B('The others are hot.', '其他都是热的。'), [['🔥', 'Fire', '火'], ['☀️', 'Sun', '太阳'], ['♨️', 'Hot spring', '温泉']]],
];
export function odd({ seen, rng }) {
  const [id, bad, why, group] = fresh(ODD.map(s => Object.assign([...s], { id: 'odd-' + s[0] })), seen, rng);
  const o = ([pic, en, zh]) => opt(B(en, zh), pic);
  return { id: 'odd-' + id, kind: 'choice', skill: 'thinking', ask: B('Which one does not belong?', '哪一个跟别的不一样？'),
    hint: B('Three of them have something in common. What do they do?', '有三样是同一类的。它们有什么用？'), done: why,
    options: choices(o(bad), group.map(o), 3, rng) };
}
