// Everyday thinking: money, clock, steps, safe choices, today's date.
import { B, same, opt, pick, int, shuffle, fresh, choices } from './kit.js';

const GOODS = [['🍊', 'oranges', '橙子'], ['🥟', 'dumplings', '饺子'], ['🥚', 'eggs', '鸡蛋'], ['🍞', 'bread', '面包'], ['🐟', 'fish', '鱼'], ['🥬', 'vegetables', '青菜'], ['🍜', 'noodles', '面']];
export function pay({ level, rng, cur }) {
  const [a, b] = shuffle(GOODS, rng);
  let price, big, hint;
  if (level === 1) {
    price = int(3, 18, rng); big = B(`${a[0]} The ${a[1]} cost ${cur}${price}`, `${a[0]} ${a[2]}一共 ${cur}${price}`);
    hint = B(`Start with the biggest note that is not more than ${cur}${price}.`, `先拿最大的、又不超过 ${cur}${price} 的那张。`);
  } else if (level === 2) {
    const n = int(2, 4, rng), each = int(2, 6, rng); price = n * each;
    big = B(`${a[0]} ${n} packs of ${a[1]}, ${cur}${each} each`, `${a[0]} ${a[2]} ${n} 份，每份 ${cur}${each}`);
    hint = B(`${Array(n).fill(each).join(' + ')} = ?`, `${Array(n).fill(each).join(' + ')} = ?`);
  } else {
    const x = int(6, 19, rng), y = int(4, 15, rng); price = x + y;
    big = B(`${a[0]} ${a[1]} ${cur}${x}, and ${b[0]} ${b[1]} ${cur}${y}`, `${a[0]} ${a[2]} ${cur}${x}，${b[0]} ${b[2]} ${cur}${y}`);
    hint = B(`${x} + ${y} = ?`, `${x} + ${y} = ?`);
  }
  return { id: `pay-${level}-${price}-${a[1]}`, kind: 'pay', skill: 'numbers', price, notes: level === 1 ? [1, 5, 10] : [1, 5, 10, 20], big,
    ask: B('Put the right money on the tray.', '把刚好的钱放到盘子里。'), hint, done: B(`${cur}${price}. Exactly right.`, `${cur}${price}，刚刚好。`) };
}
export function change({ level, rng, cur }) {
  const paid = level === 1 ? 10 : level === 2 ? 20 : 50, cost = int(2, paid - 2, rng), back = paid - cost;
  const g = pick(GOODS, rng), wrong = [...new Set([back + 1, back - 1, back + 2, back + 5, back + 10].filter(n => n > 0 && n !== back))];
  return { id: `change-${paid}-${cost}`, kind: 'choice', skill: 'numbers',
    big: B(`${g[0]} The ${g[1]} cost ${cur}${cost}. You pay with ${cur}${paid}.`, `${g[0]} ${g[2]} ${cur}${cost}，你给了 ${cur}${paid}。`),
    ask: B('How much do you get back?', '要找回多少钱？'), hint: B(`Count up from ${cost} to ${paid}.`, `从 ${cost} 数到 ${paid}，数了几下？`),
    done: B(`${paid} − ${cost} = ${back}`, `${paid} − ${cost} = ${back}`), options: choices(opt(same(cur + back)), wrong.map(n => opt(same(cur + n))), level, rng) };
}

const face = (h, m) => {
  const a = (deg, len, w, c) => { const r = (deg - 90) * Math.PI / 180; return `<line x1="50" y1="50" x2="${(50 + len * Math.cos(r)).toFixed(1)}" y2="${(50 + len * Math.sin(r)).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const nums = [...Array(12)].map((_, i) => { const r = ((i + 1) * 30 - 90) * Math.PI / 180; return `<text x="${(50 + 36 * Math.cos(r)).toFixed(1)}" y="${(50 + 36 * Math.sin(r) + 3.6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#2a1a10">${i + 1}</text>`; }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#2a1a10" stroke-width="4"/>${nums}${a(h * 30 + m / 2, 19, 5, '#2a1a10')}${a(m * 6, 28, 3.2, '#c1281d')}<circle cx="50" cy="50" r="3.5" fill="#2a1a10"/></svg>`;
};
const WHEN = [B('Afternoon tea is at', '下午茶是'), B('The doctor said to come at', '医生约了'), B('The TV show starts at', '电视节目开始的时间是'), B('Your friend is coming at', '老朋友要来，约了')];
export function clock({ level, rng }) {
  const h = int(1, 12, rng), m = level === 1 ? 0 : pick(level === 2 ? [0, 30] : [15, 30, 45], rng), t = `${h}:${String(m).padStart(2, '0')}`;
  const bad = [[h % 12 + 1, m], [(h + 5) % 12 + 1, m], [h, (m + 30) % 60]].map(([a, b]) => [a, b]), w = pick(WHEN, rng);
  const o = ([a, b]) => ({ t: same(''), svg: face(a, b), label: `${a}:${String(b).padStart(2, '0')}` });
  return { id: `clock-${t}`, kind: 'choice', skill: 'daily', big: B(`${w.en} ${t}.`, `${w.zh} ${t}。`), ask: B('Which clock is it?', '是哪一个钟？'),
    hint: B(`The short dark hand shows the hour. Look for ${h}.`, `黑色短针指的是"几点"。找找 ${h}。`), done: B(`Yes, ${t}.`, `对，${t}。`),
    options: choices(o([h, m]), bad.map(o), level, rng) };
}

const ORDER = [
  ['tea', B('Making a cup of tea', '泡一杯茶'), [['🚰', 'Fill the kettle', '装水'], ['🔥', 'Boil the water', '把水烧开'], ['🫖', 'Pour it on the tea leaves', '倒进茶叶里'], ['🍵', 'Drink it', '喝茶']]],
  ['out', B('Going out', '出门'), [['👕', 'Get dressed', '穿好衣服'], ['👞', 'Put on shoes', '穿鞋'], ['🔑', 'Take the keys and lock the door', '拿钥匙，锁门'], ['🚌', 'Take the bus', '坐巴士']]],
  ['rice', B('Cooking rice', '煮饭'), [['🌾', 'Measure the rice', '量米'], ['💧', 'Wash it and add water', '洗米，加水'], ['🍚', 'Press "cook"', '按"煮饭"'], ['🥢', 'Eat', '开饭']]],
  ['wash', B('Washing clothes', '洗衣服'), [['🧺', 'Collect the clothes', '收集脏衣服'], ['🧼', 'Add soap and wash', '加洗衣液，洗'], ['☀️', 'Hang them in the sun', '晒太阳'], ['👔', 'Fold them away', '叠好收起来']]],
  ['plant', B('Growing a plant', '种一棵菜'), [['🕳️', 'Dig a hole', '挖个小洞'], ['🌰', 'Drop in the seed', '放种子'], ['💧', 'Water it', '浇水'], ['🥬', 'Pick the vegetables', '收菜']]],
  ['letter', B('Posting a parcel', '寄包裹'), [['📦', 'Pack the box', '装箱'], ['✍️', 'Write the address', '写地址'], ['🏤', 'Go to the post office', '去邮局'], ['😊', 'Your friend opens it', '朋友收到了']]],
  ['newyear', B('Getting ready for New Year', '准备过年'), [['🧹', 'Clean the house', '大扫除'], ['🏮', 'Hang the lanterns and couplets', '挂灯笼，贴春联'], ['🍲', 'Eat the reunion dinner', '吃团圆饭'], ['🧧', 'Give out red packets', '发红包']]],
  ['fishing', B('Going fishing', '去钓鱼'), [['🪱', 'Put bait on the hook', '挂鱼饵'], ['🎣', 'Cast the line', '抛竿'], ['⏳', 'Wait quietly', '静静地等'], ['🐟', 'Pull in the fish', '收竿，鱼来了']]],
  ['travel', B('Going on a trip', '出门旅行'), [['🧳', 'Pack the case', '收拾行李'], ['🎫', 'Show the ticket', '检票'], ['🚆', 'Ride the train', '坐火车'], ['📷', 'Take photos', '到了，拍照']]],
  ['bath', B('Having a wash', '洗澡'), [['🛁', 'Check the water is not too hot', '试试水温'], ['🧼', 'Soap and rinse', '抹肥皂，冲干净'], ['🧻', 'Dry yourself', '擦干身体'], ['👕', 'Put on clean clothes', '换上干净衣服']]],
  ['photo', B('A family photo', '拍全家福'), [['📞', 'Ask everyone to come', '叫大家来'], ['👨‍👩‍👧', 'Stand close together', '站在一起'], ['📸', 'Say cheese!', '说"茄子"！'], ['🖼️', 'Hang it on the wall', '挂在墙上']]],
  ['market', B('Going to the market', '去菜市场'), [['📝', 'Write the list', '写购物单'], ['🥬', 'Choose the vegetables', '挑菜'], ['💰', 'Pay for them', '付钱'], ['🍲', 'Cook them at home', '回家做菜']]],
  ['bill', B('Paying a bill', '交电费'), [['📬', 'The bill arrives', '收到账单'], ['👓', 'Check the amount', '看清金额'], ['💳', 'Pay it', '付钱'], ['📁', 'Keep the receipt', '收好收据']]],
  ['doctor', B('Seeing the doctor', '看医生'), [['📞', 'Make an appointment', '预约'], ['🪑', 'Wait for your name', '等叫号'], ['🩺', 'Talk to the doctor', '跟医生说'], ['💊', 'Collect the medicine', '拿药']]],
  ['tree', B('From seed to fruit', '从种子到果实'), [['🌰', 'Seed', '种子'], ['🌱', 'Little shoot', '小苗'], ['🌳', 'Big tree', '大树'], ['🍎', 'Fruit', '结果']]],
];
export function order({ seen, level, rng, want }) {
  const list = ORDER.map(s => Object.assign([...s], { id: 'order-' + s[0] })), [id, title, all] = list.find(s => s[0] === want) || fresh(list, seen, rng);
  const steps = (level === 1 ? [all[0], all[1], all[3]] : all).map(([pic, en, zh], i) => ({ n: i, pic, t: B(en, zh) }));
  return { id: 'order-' + id, kind: 'order', skill: 'planning', big: title, ask: B('What do we do first? Then what?', '先做什么？再做什么？'), steps, cards: shuffle(steps, rng),
    hint: B('Picture yourself doing it. What do your hands reach for?', '想象自己正在做，手先去拿什么？'), done: B('That is the way to do it.', '就是这个顺序。') };
}

// Safety and scams: useful in real life, and the answer always explains why.
const LIFE = [
  ['bank', B('Someone phones: "I am from the bank. Tell me your password."', '有人打电话来："我是银行的，请告诉我你的密码。"'), ['Hang up and tell family', '挂断，告诉家人'], [['Tell them the password', '把密码告诉他'], ['Send them some money', '给他转点钱']], B('A real bank never asks for your password.', '真的银行不会问你的密码。')],
  ['prize', B('A message says: "You won a big prize! Pay a small fee to collect it."', '收到短信："恭喜中大奖！先付手续费才能领。"'), ['Ignore it and ask family', '不理它，问问家人'], [['Pay the fee quickly', '赶快付手续费'], ['Send your bank card number', '把银行卡号发过去']], B('Real prizes do not ask for money first.', '真的奖品不会先收钱。')],
  ['gas', B('You smell gas in the kitchen.', '你在厨房闻到煤气味。'), ['Open windows, go out, call for help', '开窗，出去，打电话求助'], [['Light a match to look', '点火柴看看'], ['Close the door and nap', '关上门睡一觉']], B('Fresh air first, and no flame or switches.', '先通风，不点火，也不碰电灯开关。')],
  ['wet', B('There is water on the floor.', '地板上有一滩水。'), ['Wipe it dry, or ask someone to', '擦干，或叫人来擦'], [['Walk across it quickly', '快快走过去'], ['Leave it for tomorrow', '明天再说']], B('A dry floor keeps everyone on their feet.', '地板干了，大家都不会滑倒。')],
  ['door', B('A stranger knocks and says he must check your meter now.', '陌生人敲门，说要马上进来查电表。'), ['Keep the door shut and call family', '不开门，打给家人'], [['Let him in right away', '马上让他进来'], ['Go and leave the door open', '走开，门开着']], B('Someone honest will not mind waiting.', '正派的人不介意等一等。')],
  ['lost', B('You are outside and not sure of the way home.', '你在外面，一时想不起回家的路。'), ['Stop, and call family or ask shop staff', '停下来，打给家人或问店员'], [['Keep walking faster', '越走越快'], ['Get on any bus', '随便上一辆巴士']], B('Staying in one place makes you easy to find.', '待在原地，家人最容易找到你。')],
  ['med', B('You cannot remember if you took your medicine this morning.', '想不起今天早上有没有吃药。'), ['Check the pill box or ask family', '看看药盒，或问家人'], [['Take it again to be safe', '再吃一次保险'], ['Stop taking it for good', '以后都不吃了']], B('Taking it twice can be harmful, so always check first.', '重复吃药有危险，先确认再说。')],
  ['pot', B('Soup is cooking on the stove and the doorbell rings.', '炉子上正煮着汤，门铃响了。'), ['Turn off the stove, then go', '先关火，再去开门'], [['Go out for a chat', '出去聊天'], ['Turn the fire up', '把火开大']], B('Stove off first. The visitor can wait.', '先关火，客人可以等一下。')],
  ['kid', B('A caller sobs: "Grandpa, Grandma, I am in trouble! Send money, and do not tell anyone!"', '电话里有人哭着说："我出事了，快汇钱，别告诉别人！"'), ['Hang up and ring the real family member', '挂断，自己打给家里人问'], [['Send the money at once', '马上汇钱'], ['Give your bank card to a messenger', '把银行卡交给来拿的人']], B('"Do not tell anyone" is the sign of a trick.', '一说"别告诉别人"，多半是骗子。')],
  ['link', B('A message: "Your parcel is stuck. Click here and enter your card number."', '短信说："包裹被扣，点这里输入银行卡号。"'), ['Do not click; show family', '不要点，拿给家人看'], [['Click and type it in', '点进去填'], ['Send it to all your friends', '转发给朋友们']], B('A real delivery does not need your card number like this.', '真的快递不会这样要卡号。')],
  ['cure', B('Someone sells a pill that "cures everything" for a lot of money.', '有人推销"包治百病"的药，很贵。'), ['Ask your doctor first', '先问医生'], [['Buy ten boxes', '买十盒'], ['Stop your own medicine', '停掉自己的药']], B('If one pill cured everything, we would all be young.', '真有这种药，大家都不会老了。')],
  ['dizzy', B('You stand up and feel dizzy.', '站起来，觉得头晕。'), ['Sit down, and tell someone', '坐下来，告诉别人'], [['Go down the stairs', '马上下楼梯'], ['Climb on a chair', '爬上椅子']], B('Next time, get up slowly.', '下次起身，慢一点。')],
  ['road', B('The little man at the crossing is red, but there is no car.', '过马路，红灯，但是没有车。'), ['Wait for green', '等绿灯'], [['Run across', '跑过去'], ['Stand in the road', '站到马路中间']], B('A minute is nothing.', '等一分钟，不算什么。')],
  ['smell', B('The milk smells sour.', '牛奶闻起来酸酸的。'), ['Throw it away', '倒掉'], [['Drink it quickly', '赶快喝掉'], ['Give it to a guest', '给客人喝']], B('When in doubt, throw it out.', '不确定，就别喝。')],
  ['hot', B('It is very hot today and you feel thirsty.', '今天很热，你觉得口渴。'), ['Drink water and stay in the shade', '喝水，待在阴凉的地方'], [['Put on a thick coat', '穿上厚外套'], ['Go for a run at noon', '中午去跑步']], B('A few sips, often.', '少量多次，慢慢喝。')],
];
export function life({ seen, level, rng }) {
  const [id, big, ok, wrong, why] = fresh(LIFE.map(s => Object.assign([...s], { id: 'life-' + s[0] })), seen, rng);
  return { id: 'life-' + id, kind: 'choice', skill: 'daily', big, ask: B('What is the best thing to do?', '怎么做最好？'), hint: B('Which one keeps you and your money safe?', '哪一个让人和钱都安全？'),
    done: why, options: choices(opt(B(...ok)), wrong.map(w => opt(B(...w))), Math.min(level, 2), rng) };
}

const DAYS = ['Sunday 星期日', 'Monday 星期一', 'Tuesday 星期二', 'Wednesday 星期三', 'Thursday 星期四', 'Friday 星期五', 'Saturday 星期六'].map(s => B(...s.split(' ')));
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => B(m, `${i + 1}月`));
export function today({ level, rng, now }) {
  const d = now.getDay(), m = now.getMonth(), k = pick(level === 1 ? ['day', 'part'] : ['day', 'month', 'next'], rng), rest = (list, i) => list.filter((_, j) => j !== i).map(x => opt(x));
  if (k === 'part') {
    const h = now.getHours(), P = [B('Morning', '早上'), B('Afternoon', '下午'), B('Evening', '晚上')], i = h < 12 ? 0 : h < 18 ? 1 : 2;
    return { id: 'today-part', kind: 'choice', skill: 'daily', ask: B('Look outside. What time of day is it?', '看看窗外，现在是什么时候？'), hint: B('Have you had lunch yet?', '吃过午饭了吗？'), done: B(`Yes, it is ${P[i].en.toLowerCase()}.`, `对，现在是${P[i].zh}。`), options: choices(opt(P[i]), rest(P, i), level, rng) };
  }
  if (k === 'month') return { id: 'today-month', kind: 'choice', skill: 'daily', ask: B('Which month are we in?', '现在是几月？'), hint: B(`Last month was ${MONTHS[(m + 11) % 12].en}.`, `上个月是${MONTHS[(m + 11) % 12].zh}。`), done: B(`Yes, ${MONTHS[m].en} ${now.getFullYear()}.`, `对，${now.getFullYear()}年${m + 1}月。`), options: choices(opt(MONTHS[m]), rest(MONTHS, m), level, rng) };
  const nx = (d + 1) % 7;
  if (k === 'next') return { id: 'today-next', kind: 'choice', skill: 'daily', ask: B('What day is tomorrow?', '明天是星期几？'), hint: B(`Today is ${DAYS[d].en}.`, `今天是${DAYS[d].zh}。`), done: B(`Tomorrow is ${DAYS[nx].en}.`, `明天是${DAYS[nx].zh}。`), options: choices(opt(DAYS[nx]), rest(DAYS, nx), level, rng) };
  return { id: 'today-day', kind: 'choice', skill: 'daily', ask: B('What day is it today?', '今天是星期几？'), hint: B(`Yesterday was ${DAYS[(d + 6) % 7].en}.`, `昨天是${DAYS[(d + 6) % 7].zh}。`), done: B(`Yes, it is ${DAYS[d].en}.`, `对，今天是${DAYS[d].zh}。`), options: choices(opt(DAYS[d]), rest(DAYS, d), level, rng) };
}
