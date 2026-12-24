// Name that tune, reading everyday papers, and festival questions.
import { B, same, opt, pick, int, shuffle, fresh, choices } from './kit.js';

// Traditional tunes, all out of copyright. [note, beats]; 60 is middle C.
const t = s => s.trim().split(/\s+/).map(x => x.split(':').map(Number)).map(([n, d = 1]) => [n, d]);
export const TUNES = {
  jasmine: [B('Jasmine Flower', '茉莉花'), 96, t('64 64:.5 67:.5 69:.5 72:.5 72:.5 69:.5 67 67:.5 69:.5 67:2'), B('A folk song everyone hums.', '人人都会哼的民歌。')],
  tigers: [B('Two Tigers (Frère Jacques)', '两只老虎'), 116, t('60 62 64 60 60 62 64 60 64 65 67:2 64 65 67:2'), B('Running so fast!', '跑得快，跑得快！')],
  star: [B('Twinkle Twinkle Little Star', '小星星'), 108, t('60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2'), B('Up above the world so high.', '一闪一闪亮晶晶。')],
  birthday: [B('Happy Birthday', '生日快乐歌'), 108, t('67:.75 67:.25 69 67 72 71:2 67:.75 67:.25 69 67 74 72:2'), B('Who has a birthday soon?', '家里谁快过生日了？')],
  newyear: [B('Happy New Year', '新年好'), 112, t('60:.5 60:.5 60 55 64:.5 64:.5 64 60 60:.5 64:.5 67 67 65:.5 64:.5 62:2'), B('Happy New Year to you all!', '祝福大家新年好！')],
  bells: [B('Jingle Bells', '铃儿响叮当'), 144, t('64 64 64:2 64 64 64:2 64 67 60:1.5 62:.5 64:3'), B('Jingle all the way.', '叮叮当，叮叮当。')],
  joy: [B('Ode to Joy', '欢乐颂'), 120, t('64 64 65 67 67 65 64 62 60 60 62 64 64:1.5 62:.5 62:2'), B('Beethoven wrote it when he could no longer hear.', '贝多芬写这首曲子时，耳朵已经听不见了。')],
  auld: [B('Auld Lang Syne', '友谊地久天长'), 100, t('60 65:1.5 65:.5 65 69 67:1.5 65:.5 67 69 65:1.5 65:.5 69 72 74:3'), B('For old friends.', '敬老朋友。')],
};
export function tune({ level, rng, seen, want }) {
  const ks = Object.keys(TUNES), k = want || fresh(ks.map(x => ({ id: 'tune-' + x, x })), seen, rng).x, [name, bpm, notes, fact] = TUNES[k];
  return { id: 'tune-' + k, kind: 'tune', skill: 'memory', bpm, notes, ask: B('Which tune is this?', '这是哪一首歌？'), hint: B('Hum along. The words will come.', '跟着哼一哼，歌词就想起来了。'), done: B(`${name.en}. ${fact.en}`, `《${name.zh}》，${fact.zh}`), options: choices(opt(name), ks.filter(x => x !== k).map(x => opt(TUNES[x][0])), level, rng) };
}

// ---- small papers we read every week ----
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const paper = (head, rows, color = '#c1281d') => `<svg class="paper" viewBox="0 0 340 ${96 + rows.length * 46}" role="img"><rect x="3" y="3" width="334" height="${90 + rows.length * 46}" rx="14" fill="#fff" stroke="#2b1a12" stroke-width="3"/><path d="M4.500 58V17q0-12 12-12h307q12 0 12 12v41z" fill="${color}"/><text x="170" y="43" text-anchor="middle" font-size="27" font-weight="700" fill="#fff">${esc(head)}</text>${rows.map(([a, c], i) => `<text x="22" y="${100 + i * 46}" font-size="21" fill="#6a5546">${esc(a)}</text><text x="318" y="${100 + i * 46}" text-anchor="end" font-size="26" font-weight="700" fill="#2b1a12">${esc(c)}</text>${i ? `<path d="M22 ${68 + i * 46}h296" stroke="#eadfd2" stroke-width="2"/>` : ''}`).join('')}</svg>`.replace('4.500', '4.5');
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const hh = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
export function read({ level, rng, seen, lang, cur, want }) {
  const L = (a, b) => lang === 'zh' ? b : a, k = want || fresh(['ticket', 'label', 'hours', 'bill'].map(x => ({ id: 'read-' + x, x })), seen, rng).x, out = (svg, q) => ({ id: 'read-' + k, kind: 'choice', skill: 'daily', svg, hint: B('Read it line by line with your finger.', '用手指着，一行一行看。'), ...q });
  if (k === 'ticket') {
    const h = int(8, 17, rng), m = pick([0, 15, 30, 45], rng), car = int(2, 9, rng), seat = int(10, 39, rng), svg = paper(L('Train ticket', '火车票'), [[L('Leaves at', '开车时间'), hh(h, m)], [L('Coach', '车厢'), car], [L('Seat', '座位'), seat]], '#2f7f86');
    return level === 1 ? out(svg, { ask: B('What time does the train leave?', '火车几点开？'), done: B('Be there ten minutes early.', '早十分钟到最安心。'), options: choices(opt(same(hh(h, m))), [hh(h + 1, m), hh(h - 1, m)].map(x => opt(same(x))), 1, rng) })
      : level === 2 ? out(svg, { ask: B('Which seat is yours?', '你坐几号座位？'), done: B('By the window, I hope.', '希望是靠窗的。'), options: choices(opt(same(seat)), [seat + 1, car, seat + 10].map(x => opt(same(x))), 2, rng) })
      : out(svg, { ask: B('You want to be there 30 minutes early. When?', '想提早30分钟到，几点到？'), done: B('Time for a cup of tea.', '还能喝杯茶。'), options: choices(opt(same(m >= 30 ? hh(h, m - 30) : hh(h - 1, m + 30))), [hh(h, m), m >= 30 ? hh(h - 1, m - 30) : hh(h, m + 30), hh(h + 1, m)].map(x => opt(same(x))), 3, rng) });
  }
  if (k === 'label') {
    const n = int(2, 3, rng), each = int(1, 2, rng), svg = paper(L('Vitamin C', '维生素C'), [[L('Every day', '每天'), L(`${n} times`, `${n}次`)], [L('Each time', '每次'), L(`${each} tablet${each > 1 ? 's' : ''}`, `${each}粒`)], [L('When', '时间'), L('After meals', '饭后')]], '#d9822b');
    const often = { ask: B('How many times a day?', '一天吃几次？'), done: B('Always read the label, every time.', '每次都看清楚标签。'), options: choices(opt(B(`${n} times`, `${n}次`)), [n + 1, n + 3].map(x => opt(B(`${x} times`, `${x}次`))), level, rng) };
    const meal = { ask: B('Before or after meals?', '饭前吃，还是饭后吃？'), done: B('The label tells you.', '标签上写得很清楚。'), options: choices(opt(B('After meals', '饭后')), [opt(B('Before meals', '饭前')), opt(B('At midnight', '半夜'))], level, rng) };
    return level < 3 ? out(svg, pick([often, meal], rng))
      : out(svg, { ask: B('How many tablets in a whole day?', '一整天，一共吃几粒？'), done: B(`${n} × ${each} = ${n * each}`, `${n} × ${each} = ${n * each}`), options: choices(opt(B(`${n * each}`, `${n * each}粒`)), [...new Set([n * each + 1, n * each + 3, n * each + 2])].map(x => opt(B(`${x}`, `${x}粒`))), 3, rng) });
  }
  if (k === 'hours') {
    const a = int(8, 10, rng), z = int(5, 8, rng), D = [B('Monday', '星期一'), B('Wednesday', '星期三'), B('Sunday', '星期日')], c = pick(D, rng), svg = paper(L('Tea shop', '茶叶店'), [[L('Opens', '开门'), L(`${a} am`, `早上${a}点`)], [L('Closes', '关门'), L(`${z} pm`, `${z < 6 ? '下午' : '晚上'}${z}点`)], [L('Day off', '休息'), c[lang]]], '#2e7d46');
    return level === 1 ? out(svg, { ask: B('Which day is the shop closed?', '哪一天不开门？'), done: B('No walking there for nothing.', '这样就不会白跑一趟。'), options: choices(opt(c), D.filter(x => x !== c).map(x => opt(x)), 1, rng) }) : out(svg, { ask: B(`It is ${z + 1} pm. Can you still buy tea?`, `现在晚上${z + 1}点，还买得到茶叶吗？`), done: B(`It closed at ${z}.`, `${z}点就关门了。`), options: choices(opt(B('No, it is closed', '买不到，关门了')), [opt(B('Yes, it is open', '买得到，还开着')), opt(B('Only on Mondays', '星期一才行'))], Math.min(level, 2), rng) });
  }
  const amt = int(21, 89, rng), d = int(12, 27, rng), svg = paper(L('Electricity bill', '电费单'), [[L('To pay', '要付'), cur + amt], [L('Pay by', '最后日期'), L(`the ${nth(d)}`, `${d}日`)]], '#45588f');
  return level === 1 ? out(svg, { ask: B('How much is the bill?', '要付多少钱？'), done: B(`${cur}${amt}.`, `${cur}${amt}。`), options: choices(opt(same(cur + amt)), [amt + 10, amt - 3].map(x => opt(same(cur + x))), 1, rng) }) : out(svg, { ask: B(`Today is the ${nth(d - 2)}. How many days are left to pay?`, `今天${d - 2}日，还剩几天可以付？`), done: B('No rush, but do not forget.', '不急，但别忘了。'), options: choices(opt(B('2 days', '2天')), [5, 1, 10].map(x => opt(B(`${x} day${x > 1 ? 's' : ''}`, `${x}天`))), level, rng) });
}

// ---- festivals ----
const b = s => B(...s.split('|'));
const FEST = `
What is inside a red packet?|红包里面装的是什么？ ; Money and good wishes|钱和祝福 ; A key|钥匙 ; Tea leaves|茶叶 ; Do not open it in front of the giver.|别当着人家的面拆。
What does the family do on New Year's Eve?|年三十晚上，一家人做什么？ ; Eat the reunion dinner|吃团圆饭 ; Go to school|去上学 ; Plant rice|种田 ; Everybody comes home.|再远也要回家。
Why is there always fish at New Year?|过年为什么一定要有鱼？ ; It sounds like "plenty left over"|年年有"余" ; It is cheap|因为便宜 ; It has no bones|因为没有刺 ; So leave a little on the plate.|所以要留一点，不能吃光。
Why do people hang the word "luck" upside down?|"福"字为什么倒着贴？ ; "Upside down" sounds like "arrived"|"倒"了，福就"到"了 ; By mistake|贴错了 ; It looks taller|看起来比较高 ; Luck has arrived.|福到了！
Which colour is everywhere at New Year?|过年到处都是什么颜色？ ; Red|红色 ; Grey|灰色 ; Purple|紫色 ; It frightened the monster Nian, they say.|听说年兽最怕红色。
When do we do the big house cleaning?|大扫除在什么时候做？ ; Before New Year|过年前 ; On New Year's Day|大年初一 ; In summer|夏天 ; Sweep on the first day and you sweep out the luck.|初一扫地，会把好运扫走。
Two mandarin oranges. What do they wish you?|送两个柑橘，是什么意思？ ; Good luck|大吉大利 ; Get well soon|早日康复 ; Goodbye|再见 ; Always in pairs.|好事要成双。
What do we eat at Mid-Autumn?|中秋节吃什么？ ; Mooncakes|月饼 ; Rice dumplings|粽子 ; Birthday cake|生日蛋糕 ; With tea, under the full moon.|配着茶，看着月亮。
What do we eat at the Dragon Boat Festival?|端午节吃什么？ ; Rice dumplings in leaves|粽子 ; Mooncakes|月饼 ; Ice cream|冰淇淋 ; Sweet or savoury?|你爱吃甜的，还是咸的？
What do we look at on Mid-Autumn night?|中秋晚上，大家看什么？ ; The full moon|圆圆的月亮 ; The clock|时钟 ; The rain|下雨 ; Chang'e lives up there with a rabbit.|嫦娥和玉兔就住在上面。
Which instrument leads the lion dance?|舞狮的时候，跟着什么走？ ; The drum|鼓 ; The piano|钢琴 ; The flute|笛子 ; You feel it in your chest.|咚咚咚，心也跟着跳。
What do we eat on the last day of New Year, the Lantern Festival?|正月十五元宵节，吃什么？ ; Sweet round dumplings|汤圆 ; Bread|面包 ; Corn|玉米 ; Round, like a family together.|圆圆的，团团圆圆。`.trim().split('\n').map((l, i) => { const [q, ok, w1, w2, fact] = l.split(' ; ').map(b); return { id: 'fest-' + i, q, ok, wrong: [w1, w2], fact, year: i < 7 || i > 9 }; });
export function festival({ level, rng, seen, want }) {
  const x = fresh(want === 'newyear' ? FEST.filter(f => f.year) : FEST, seen, rng);
  return { id: x.id, kind: 'choice', skill: 'knowledge', ask: x.q, done: x.fact, hint: B('Think of the table at home that day.', '想想那天，家里的样子。'), options: choices(opt(x.ok), x.wrong.map(w => opt(w)), Math.min(level, 2), rng) };
}
// The lunar date decides which festival journey is due: 'newyear' (three weeks before, until the Lantern
// Festival), 'moon' (the fortnight around Mid-Autumn), or '' on ordinary days.
export function season(d) {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d).map(x => [x.type, x.value])), m = p.month, n = +p.day;
    return m === '12' && n >= 8 || m === '1' && n <= 15 ? 'newyear' : m === '8' && n >= 3 && n <= 17 ? 'moon' : '';
  } catch { return d.getMonth() === 0 && d.getDate() > 15 || d.getMonth() === 1 && d.getDate() < 20 ? 'newyear' : ''; }
}
