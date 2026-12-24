// Memory that matters: his own family, a message from a friend, and questions with no wrong answer.
import { B, same, opt, pick, int, shuffle, fresh, choices } from './kit.js';
import { MONTHS } from './daily.js';

export const RELATIONS = { wife: B('wife', '妻子'), husband: B('husband', '丈夫'), daughter: B('daughter', '女儿'), son: B('son', '儿子'), granddaughter: B('granddaughter', '孙女'), grandson: B('grandson', '孙子'), dil: B('daughter-in-law', '儿媳妇'), sil: B('son-in-law', '女婿'), sister: B('sister', '姐妹'), brother: B('brother', '兄弟'), friend: B('friend', '朋友'), neighbour: B('neighbour', '邻居') };
export const PETS = { dog: B('dog', '狗'), cat: B('cat', '猫'), bird: B('bird', '鸟'), fish: B('fish', '鱼'), rabbit: B('rabbit', '兔子'), tortoise: B('tortoise', '乌龟') };
const PIC = { dog: '🐕', cat: '🐈', bird: '🐦', fish: '🐠', rabbit: '🐇', tortoise: '🐢' };
const OTHER = { person: { en: ['David', 'Susan', 'Peter', 'Mary', 'Helen'], zh: ['美玲', '志明', '国强', '秀英', '建华'] }, pet: { en: ['Rocky', 'Snowy', 'Ginger', 'Max'], zh: ['旺财', '小白', '阿黄', '咪咪'] } };

// Only asks what the family has filled in. Returns null when there is nothing to ask.
export function family({ people, lang, level, seen, rng, now }) {
  const out = [];
  for (const p of people) {
    if (!p.name) continue;
    const pet = p.kind === 'pet', id = k => `fam-${k}-${p.id}`, n = p.name, rel = pet ? PETS[p.relation] : RELATIONS[p.relation];
    const who = pet || !rel ? same(n) : B(`${n}, your ${rel.en}`, `${rel.zh}${n}`);
    const kin = people.filter(q => q.id !== p.id && q.name && q.kind === p.kind), pool = xs => [...new Set([...xs.map(q => q.name), ...OTHER[pet ? 'pet' : 'person'][lang]])].filter(x => x !== n), names = pool(kin).slice(0, 4);
    const twins = kin.filter(q => q.relation === p.relation).map(q => q.name), others = pool(kin).filter(x => !twins.includes(x)).slice(0, 4); // with two dogs, the other dog's name is not a wrong answer
    const base = { skill: 'family', kind: 'choice', photo: p.photo, personId: p.id };
    if (p.photo) out.push({ ...base, id: id('who'), ask: B('Who is this?', '这是谁？'), hint: rel ? (pet ? B(`Your ${rel.en}.`, `是家里的${rel.zh}。`) : B(`This is your ${rel.en}.`, `是你的${rel.zh}。`)) : B(`The name starts with "${n[0]}".`, `名字第一个字是"${n[0]}"。`), done: B(`Yes, this is ${n}.`, `对，是${n}。`), ok: same(n), wrong: names.map(same) });
    if (pet) {
      if (rel) out.push({ ...base, id: id('petname'), pic: p.photo ? null : PIC[p.relation], ask: B(`What is the name of the ${rel.en}?`, `家里的${rel.zh}叫什么名字？`), hint: B(`It starts with "${n[0]}".`, `第一个字是"${n[0]}"。`), done: B(`Yes, ${n}!`, `对，就是${n}！`), ok: same(n), wrong: others.map(same) });
    } else if (rel) {
      const rels = Object.values(RELATIONS).filter(r => r !== rel);
      out.push({ ...base, id: id('rel'), ask: B(`Who is ${n} to you?`, `${n}是你的什么人？`), hint: B(`It starts with "${rel.en[0]}".`, `第一个字是"${rel.zh[0]}"。`), done: B(`Yes, ${n} is your ${rel.en}.`, `对，${n}是你的${rel.zh}。`), ok: rel, wrong: shuffle(rels, rng) });
    }
    const m = +p.month, d = +p.day, y = +p.year;
    if (m) {
      const M = MONTHS[m - 1], w = [1, 4, 7, 10].map(k => MONTHS[(m - 1 + k) % 12]);
      out.push({ ...base, id: id('month'), ask: B(`Which month is ${n}'s birthday?`, `${n}的生日在几月？`), hint: B(`It comes after ${MONTHS[(m + 10) % 12].en}.`, `在${MONTHS[(m + 10) % 12].zh}之后。`), done: B(`Yes, ${d ? M.en + ' ' + d : M.en}.`, `对，${M.zh}${d ? d + '日' : ''}。`), ok: M, wrong: w });
      if (d && level > 1) {
        const f = (a, b) => { const x = Math.min(b, new Date(2024, a, 0).getDate()); return B(`${MONTHS[a - 1].en} ${x}`, `${a}月${x}日`); }, d2 = d > 14 ? d - 9 : d + 9;
        out.push({ ...base, id: id('date'), ask: B(`When is ${n}'s birthday?`, `${n}的生日是哪一天？`), hint: B(`It is in ${M.en}.`, `在${M.zh}。`), done: B('That is the day.', '就是这一天。'), ok: f(m, d), wrong: [f(m, d2), f(m % 12 + 1, d), f((m + 5) % 12 + 1, d2)] });
      }
    }
    if (y) {
      const had = !m || now.getMonth() + 1 > m || (now.getMonth() + 1 === m && now.getDate() >= (d || 1)), age = now.getFullYear() - y - (had ? 0 : 1);
      if (age >= 0) out.push({ ...base, id: id('age'), ask: B(`How old is ${n} now?`, `${n}现在几岁？`), hint: B(`Born in ${y}.`, `${y}年出生的。`), done: B(`Yes, ${age}.`, `对，${age}岁。`), ok: B(`${age}`, `${age}岁`), wrong: [...new Set([age + 3, Math.max(0, age - 2), age + (age > 15 ? 10 : 6), age + 1])].filter(a => a !== age).map(a => B(`${a}`, `${a}岁`)) });
    }
    const tel = String(p.phone || '').replace(/\D/g, '');
    if (!pet && tel.length >= 6) out.push({ ...base, id: id('phone'), kind: 'dial', digits: tel, given: level === 3 ? 0 : tel.length - 4, peek: level === 1,
      ask: level === 3 ? B(`Call ${who.en}. What is the number?`, `打给${who.zh}，电话是多少？`) : B(`Call ${who.en}. Finish the number.`, `打给${who.zh}，把号码按完。`), hint: B('The next number is glowing.', '下一个数字亮起来了。'), done: B(`That is ${n}'s number. Good to know by heart.`, `这就是${n}的电话，记在心里最好。`) });
  }
  if (!out.length) return null;
  const q = fresh(out, seen, rng);
  return q.kind === 'dial' ? q : { ...q, options: choices(opt(q.ok), q.wrong.map(w => opt(w)), level, rng) };
}

// A friend's message now, one question about it a few games later: how remembering works in real life.
const FRIEND = [B('Ah Ming', '阿明'), B('Mrs Lim', '林太太'), B('Uncle Chen', '陈伯'), B('Mei', '阿美')];
const BRING = [['🍊', 'oranges', '橙子'], ['🍞', 'bread', '面包'], ['🌸', 'flowers', '花'], ['☂️', 'an umbrella', '雨伞'], ['📷', 'a camera', '相机'], ['♟️', 'the chess set', '象棋']];
const PLACE = [['🌳', 'the park', '公园'], ['🍵', 'the tea house', '茶楼'], ['🏠', 'my house', '我家'], ['🛍️', 'the market', '菜市场']];
export function message({ level, rng }) {
  const f = pick(FRIEND, rng), b = shuffle(BRING, rng), p = shuffle(PLACE, rng), h = int(2, 5, rng), o = ([pic, en, zh]) => opt(B(en, zh), pic);
  const note = level === 1 ? B(`Please bring ${b[0][1]} when we meet!`, `见面的时候，请带${b[0][2]}来！`)
    : level === 2 ? B(`Meet me at ${p[0][1]}. Please bring ${b[0][1]}.`, `我们在${p[0][2]}见，请带${b[0][2]}来。`)
    : B(`Meet me at ${p[0][1]} at ${h} o'clock. Please bring ${b[0][1]}.`, `下午${h}点，我们在${p[0][2]}见，请带${b[0][2]}来。`);
  const k = level === 1 ? 'bring' : pick(level === 2 ? ['bring', 'place'] : ['bring', 'place', 'time'], rng), key = `msg-${f.en}-${b[0][1]}-${p[0][1]}-${h}`;
  const q = k === 'bring' ? { ask: B(`What did ${f.en} ask you to bring?`, `${f.zh}请你带什么？`), options: choices(o(b[0]), b.slice(1).map(o), level, rng) }
    : k === 'place' ? { ask: B(`Where does ${f.en} want to meet?`, `${f.zh}说在哪里见面？`), options: choices(o(p[0]), p.slice(1).map(o), level, rng) }
    : { ask: B(`What time are you meeting ${f.en}?`, `你跟${f.zh}约了几点？`), options: choices(opt(B(`${h} o'clock`, `${h}点`)), [h + 1, h + 2, h - 1].map(n => opt(B(`${n} o'clock`, `${n}点`))), level, rng) };
  return [
    { id: key, kind: 'note', skill: 'memory', from: f, note, ask: B(`A message from ${f.en}. I will ask you about it later.`, `${f.zh}发来的消息，等一下我会问你。`) },
    { id: key + '-q', kind: 'choice', skill: 'memory', ...q, hint: B(`${f.en} said: "${note.en}"`, `${f.zh}说："${note.zh}"`), hintIsAnswer: true, done: B('You remembered.', '你记住了。') },
  ];
}

const CHAT = [
  ['place', B('If we go out this weekend, where to?', '这个周末出去走走，去哪里好？'), ['🌊 The sea|🌊 海边', '⛰️ The hills|⛰️ 山上', '🍜 Somewhere with good food|🍜 有好吃的地方']],
  ['food', B('What shall the family cook tonight?', '今晚家里煮什么好？'), ['🐟 Steamed fish|🐟 蒸鱼', '🍲 Soup|🍲 煲汤', '🍜 Noodles|🍜 面']],
  ['child', B('As a child, what did you like best?', '小时候，你最喜欢什么？'), ['⚽ Playing outside|⚽ 在外面玩', '📖 Stories|📖 听故事', "🍚 Mother's cooking|🍚 妈妈煮的菜"]],
  ['music', B('Which music shall we play?', '放点什么音乐好？'), ['🎶 Old love songs|🎶 老情歌', '🎻 Opera or classical|🎻 戏曲或古典', '🤫 Quiet is best|🤫 安静最好']],
  ['job', B('What was the best part of working?', '以前上班，最好的是什么？'), ['🤝 The people|🤝 同事朋友', '💪 The work itself|💪 工作本身', '💰 Pay day|💰 发工资那天']],
  ['advice', B('A young person asks you for advice. What matters most?', '年轻人向你请教，什么最重要？'), ['👨‍👩‍👧 Family|👨‍👩‍👧 家人', '💪 Hard work|💪 勤劳', '🙂 Being kind|🙂 善良']],
  ['season', B('Which time of day do you enjoy most?', '一天里，你最喜欢什么时候？'), ['🌅 Early morning|🌅 清早', '☕ Afternoon|☕ 下午', '🌙 Evening|🌙 晚上']],
  ['mood', B('How are you feeling today?', '今天心情怎么样？'), ['😊 Good|😊 很好', '😐 So-so|😐 一般', '😔 Not so good|😔 不太好']],
  ['trip', B('If you could go back to one place, which?', '如果能回到一个地方，想回哪里？'), ['🏡 My childhood home|🏡 小时候的家', '🏫 My old school|🏫 以前的学校', '✈️ A place I travelled to|✈️ 旅行去过的地方']],
  ['show', B('What would you like to teach a young person?', '你最想教年轻人什么？'), ['🍳 How to cook|🍳 做菜', '🔧 How to fix things|🔧 修东西', '💬 How to get on with people|💬 做人的道理']],
  ['proud', B('What are you most proud of?', '这辈子，你最骄傲的是什么？'), ['👨‍👩‍👧 My family|👨‍👩‍👧 我的家人', '💼 My work|💼 我的工作', '🤝 The people I helped|🤝 帮过的人']],
  ['festival', B('Which day of the year do you like best?', '一年里，你最喜欢哪一天？'), ['🧧 New Year|🧧 过年', '🎂 A birthday|🎂 生日', '🥮 Mid-Autumn|🥮 中秋']],
  ['snack', B('What was the best treat when you were small?', '小时候，什么零食最好吃？'), ['🍬 Sweets|🍬 糖果', '🥜 Peanuts|🥜 花生', '🍧 Something cold|🍧 冰的']],
  ['friend', B('What makes a good friend?', '好朋友，最要紧的是什么？'), ['👂 Someone who listens|👂 肯听你说话', '😄 Someone who makes me laugh|😄 会逗你笑', '🛡️ Someone I can trust|🛡️ 信得过']],
  ['rain', B('It is raining outside. What do you feel like doing?', '外面下雨了，你想做什么？'), ['🍵 Tea by the window|🍵 在窗边喝茶', '📺 A good film|📺 看部好电影', '😴 A nap|😴 睡个午觉']],
  ['smellgood', B('Which smell takes you back?', '哪种味道，会让你想起从前？'), ['🍚 Rice cooking|🍚 刚煮好的饭', '🌾 Grass after rain|🌾 雨后的青草', '🧼 Clean laundry|🧼 晒过的衣服']],
  ['teach', B('Which dish of yours should the family learn?', '你的哪道拿手菜，该教给家里人？'), ['🍲 A soup|🍲 一锅好汤', '🥟 Something wrapped|🥟 包的点心', '🍳 A quick stir-fry|🍳 一道小炒']],
  ['first', B('What did you buy with your first pay?', '第一次领工资，你买了什么？'), ['🎁 Something for my parents|🎁 给爸妈的礼物', '👔 Clothes|👔 新衣服', '💰 I saved it|💰 存起来了']],
  ['letter', B('If you wrote to yourself at twenty, what would you say?', '写信给二十岁的自己，你会说什么？'), ['💪 Do not worry so much|💪 别担心太多', '❤️ Love your family|❤️ 多爱家人', '🌏 See the world|🌏 多出去看看']],
  ['photo', B('Which photo shall we look at together?', '我们一起看哪张照片好？'), ['💒 The wedding|💒 结婚照', '👶 The children small|👶 孩子小时候', '🏞️ A holiday|🏞️ 去旅行那次']],
  ['walk', B('Who would you like to walk with this evening?', '今天傍晚，想跟谁去散步？'), ['👨‍👩‍👧 The family|👨‍👩‍👧 家人', '👴 An old friend|👴 老朋友', '🌙 Just me and the moon|🌙 我和月亮']],
  ['call', B('Who shall we call this week?', '这个星期，想打电话给谁？'), ['👵 A relative|👵 亲戚', '👴 An old friend|👴 老朋友', '👧 The children|👧 孩子们']],
];
export function chat({ seen, rng }) {
  const [id, ask, o] = fresh(CHAT.map(s => Object.assign([...s], { id: 'chat-' + s[0] })), seen, rng);
  return { id: 'chat-' + id, kind: 'opinion', skill: 'chat', ask, options: o.map(s => ({ t: B(...s.split('|')) })), done: B('Thank you for telling me.', '谢谢你告诉我。') };
}
