// More animated stories: New Year, a clinic visit, a train ride, fishing, the night market.
import { B, opt, pick, int, shuffle, choices } from './kit.js';
import { COL, swatch, lerp, between, person, frame, num, near, pic } from './draw.js';

const o3 = ([p, en, zh]) => opt(B(en, zh), p);
const lantern = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-34v12" stroke="#8f1a12" stroke-width="2"/><ellipse rx="19" ry="17" fill="#d8321f"/><path d="M-9-15q-7 15 0 30M0-17v34M9-15q7 15 0 30" stroke="#a81f15" stroke-width="2" fill="none"/><path d="M-9-19H9v4H-9zM-9 15H9v4H-9z" fill="#e9b13a"/><path d="M0 19v13M-3 19v10M3 19v10" stroke="#e9b13a" stroke-width="2"/></g>`;

// ---- the reunion dinner ----
const DISH = { fish: ['🐟', 'Fish', '鱼'], chicken: ['🍗', 'Chicken', '鸡'], dumpling: ['🥟', 'Dumplings', '饺子'], noodle: ['🍜', 'Noodles', '面'], greens: ['🥬', 'Greens', '青菜'], rice: ['🍚', 'Rice', '米饭'] };
function reunion(r, level, hero) {
  const n = int(4, 6, r), ks = shuffle(Object.keys(DISH), r), on = ks.slice(0, 3), looks = [['#2f8a4c', '#2b211c'], ['#c25b7a', '#3a2a22'], ['#2563b8', '#2b211c'], ['#f0b81c', '#5a3320'], ['#7a4a86', '#2b211c']];
  const xs = [...Array(n)].map((_, i) => 240 + (i - (n - 1) / 2) * (330 / (n - 1)));
  const draw = t => frame('rn', ['#d8452f', '#a92a1c'], `
    <path d="M0 0h480v22H0z" fill="#7c1a10"/>${[60, 170, 310, 420].map((x, i) => lantern(x, 58 + (i % 2) * 8, 1.05)).join('')}<g transform="translate(240 62) rotate(45)"><rect x="-27" y="-27" width="54" height="54" fill="#e9b13a"/><rect x="-22" y="-22" width="44" height="44" fill="#c1281d"/></g><text x="240" y="75" text-anchor="middle" font-size="36" font-weight="700" fill="#ffd97a">福</text>
    <rect y="236" width="480" height="64" fill="#7a3a22"/>
    ${xs.map((x, i) => i === 0 ? person(x, 252, { ...hero, arm: t > 9 ? 95 : 20 }) : person(x, 252 - (i % 2) * 3, { coat: looks[i - 1][0], hair: looks[i - 1][1], dir: x > 240 ? -1 : 1, small: i === n - 1 ? .8 : 1, dress: i % 2, arm: t > 9 ? 95 : 15 })).join('')}
    <ellipse cx="240" cy="236" rx="218" ry="34" fill="#5e2a17"/><ellipse cx="240" cy="228" rx="218" ry="34" fill="#a5562e"/><ellipse cx="240" cy="225" rx="112" ry="17" fill="#c97a46"/>
    ${on.map((k, i) => { const a = between(t, 1.4 + i * 1.8, 2.5 + i * 1.8); if (a <= 0) return ''; const x = lerp(500, 176 + i * 64, a), y = lerp(150, 222, a); return `<ellipse cx="${x.toFixed(1)}" cy="${(y + 6).toFixed(1)}" rx="31" ry="9" fill="#fff"/>${pic(x, y + 4, DISH[k][0], 36)}`; }).join('')}
    ${t > 9 ? xs.map((x, i) => `<path d="M${x + (x > 240 ? -34 : 26)} ${148 + (i % 2) * 4}h12l-2 14h-8z" fill="#ffd97a"/>`).join('') : ''}`);
  const s1 = { id: 'n', t: 5, from: .2, ask: B('How many people are at the table, with you?', '连你在内，桌边有几个人？'), options: choices(opt(num(n, '个')), near(n, '个'), level, r), hint: B('Count from left to right. You are the first.', '从左数到右，你是第一个。'), done: B(`${n} of you, all together.`, `${n}个人，团团圆圆。`) };
  const s2 = level === 1 ? { id: 'say', t: 9.6, from: 7.5, keep: true, ask: B('Everyone lifts a cup. What do you say?', '大家举杯，你说什么？'), options: choices(opt(B('Happy New Year!', '新年快乐！')), [opt(B('Good night!', '晚安！'))], 1, r), hint: B('Look at the red lanterns.', '看看红灯笼。'), done: B('Cheers!', '干杯！') }
    : { id: 'last', t: 7.6, from: 1.2, ask: B('Which dish came last?', '最后上的是哪一道菜？'), options: choices(o3(DISH[on[2]]), [on[0], on[1], ks[3]].map(k => o3(DISH[k])), level, r), hint: B('Watch the dishes come in again.', '再看一次上菜。'), done: B(`${DISH[on[2]][1]}. Help yourself.`, `是${DISH[on[2]][2]}，多吃点。`) };
  return { id: 'reunion', title: B('The reunion dinner', '团圆饭'), end: 11, draw, stops: [s1, s2] };
}

// ---- New Year's morning: lion dance and red packets ----
const lion = (x, y, c, t) => { const h = Math.sin(t * 9) * 5, s = Math.sin(t * 11) * 9; return `<g transform="translate(${x.toFixed(1)} ${y})"><path d="M-96 0l${-s} 0M-96-18L${-98 - s} 0M-74-18L${-74 + s} 0M-18-18L${-20 + s} 0M0-18L${2 - s} 0" stroke="#e9b13a" stroke-width="9" stroke-linecap="round"/><path d="M-118-30Q-112-66-60-62T10-52V-18Q-50-8-112-16Z" fill="${c}"/><path d="M-110-20q12 12 24 0t24 0 24 0 24 0 24 0" fill="none" stroke="#fff" stroke-width="7"/><path d="M-120-30q-16-6-18-24" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/><g transform="translate(26 ${(-52 + h).toFixed(1)})"><path d="M-34-26Q0-54 36-24Q46 8 30 26H-24Q-44 8-34-26z" fill="${c}"/><path d="M-32-24q-10-16 2-22 10 4 10 16M16-34q2-16 16-14 6 10-4 20" fill="${c}" stroke="#fff" stroke-width="5"/><circle cx="0" cy="-12" r="11" fill="#fff"/><circle cx="24" cy="-10" r="10" fill="#fff"/><circle cx="3" cy="-11" r="5" fill="#2b1a12"/><circle cx="26" cy="-9" r="5" fill="#2b1a12"/><circle cx="16" cy="4" r="6" fill="#e9b13a"/><path d="M-20 12h48l-6 ${(12 + Math.abs(h) * 1.6).toFixed(1)}h-36z" fill="#7c1a10"/><path d="M-20 12h48" stroke="#fff" stroke-width="6"/><path d="M4-34q0-14 8-18" stroke="#e9b13a" stroke-width="5" fill="none"/></g></g>`; };
function newyear(r, level, hero) {
  const kids = int(2, 4, r), c = pick(['yellow', 'green', 'blue'], r), kc = ['#2563b8', '#c25b7a', '#2f8a4c', '#f28a1c'];
  const draw = t => frame('ny', ['#9fdcf2', '#fdf0cf'], `
    <path d="M0 0h480v26H0z" fill="#a8482f"/><rect y="26" width="480" height="206" fill="#f1dfbd"/><rect x="60" y="68" width="112" height="164" fill="#8f1a12"/><path d="M116 68v164" stroke="#5e0f09" stroke-width="4"/><circle cx="106" cy="154" r="5" fill="#e9b13a"/><circle cx="126" cy="154" r="5" fill="#e9b13a"/>
    <path d="M32 66h22v132H32zM178 66h22v132h-22zM62 42h108v20H62z" fill="#d8321f"/><g font-size="17" font-weight="700" fill="#ffd97a" text-anchor="middle"><text x="43" y="90">春</text><text x="43" y="118">来</text><text x="43" y="146">花</text><text x="43" y="174">开</text><text x="189" y="90">家</text><text x="189" y="118">和</text><text x="189" y="146">人</text><text x="189" y="174">旺</text><text x="116" y="58" letter-spacing="6">新年好</text></g>
    ${lantern(222, 62, 1.1)}${lantern(16, 62, .9)}<rect y="232" width="480" height="68" fill="#cdb489"/>
    ${person(212, 250, { ...hero, arm: t > 1.6 && t < 2 + kids * 1.3 ? 62 : 15 })}
    ${[...Array(kids)].map((_, i) => { const a = between(t, .2 + i * .2, 1.6 + i * .2), x = lerp(520, 274 + i * 48, a), got = t > 2.6 + i * 1.3, p = between(t, 2 + i * 1.3, 2.7 + i * 1.3); return person(x, 256 + (i % 2) * 6, { coat: kc[i], hair: '#2b211c', dir: -1, small: .72, walk: a < 1 ? t : 0, arm: got ? 70 : 20 }) + (p > 0 ? pic(lerp(244, x - 22, p), lerp(196, 206 + (i % 2) * 6, p) - Math.sin(Math.min(1, p) * Math.PI) * 18, '🧧', 26) : ''); }).join('')}
    ${t > 8 ? lion(lerp(-60, 660, between(t, 8, 12.4)), 292, COL[c][0], t) : ''}${t > 8 ? [...Array(9)].map((_, i) => `<circle cx="${(i * 57 + t * 30) % 480}" cy="${(i * 41 + t * 70) % 220 + 20}" r="4" fill="${['#d8321f', '#e9b13a', '#2f8a4c'][i % 3]}"/>`).join('') : ''}`);
  const s1 = { id: 'n', t: 7.6, from: .1, ask: B('How many red packets did you give?', '你发了几个红包？'), options: choices(opt(num(kids, '个')), near(kids, '个'), level, r), hint: B('Watch again and count the red packets.', '再看一次，数一数红包。'), done: B(`${kids}. Lucky children!`, `${kids}个，孩子们真高兴！`) };
  const s2 = level === 1 ? { id: 'what', ask: B('What danced past your door?', '刚才什么从你家门口跳过去？'), options: choices(opt(B('A lion dance', '舞狮'), '🦁'), [opt(B('A bus', '巴士'), '🚌')], 1, r) } : { id: 'col', ask: B('What colour was the lion?', '舞狮是什么颜色？'), options: choices(swatch(c), Object.keys(COL).filter(k => k !== c).map(swatch), level, r) };
  return { id: 'newyear', title: B("New Year's morning", '大年初一'), end: 12.6, draw, stops: [s1, { t: 12.5, from: 8, hint: B('Watch it dance past again.', '再看它跳一次。'), done: B('Drums and luck for the whole year.', '锣鼓一响，全年吉祥。'), ...s2 }] };
}

// ---- at the clinic ----
function clinic(r, level, hero) {
  const no = int(12, 48, r), tone = pick(['red', 'blue', 'green'], r);
  const draw = t => {
    const show = t < 1.8 ? no - 2 : t < 3.6 ? no - 1 : no, call = t > 3.6, x = lerp(70, 268, between(t, 6.6, 8.6)), give = between(t, 9.2, 10.2);
    return frame('cl', ['#d9f0ec', '#c3e3de'], `
      <rect y="232" width="480" height="68" fill="#b9cfd0"/><path d="M0 232h480" stroke="#93b0b2" stroke-width="4"/><rect x="24" y="30" width="60" height="60" rx="8" fill="#fff"/><path d="M54 40v40M34 60h40" stroke="#2e7d46" stroke-width="13"/>
      <rect x="128" y="24" width="146" height="82" rx="9" fill="#24313a"/><text x="201" y="46" text-anchor="middle" font-size="14" font-weight="700" fill="#9fd4e4">请 · NOW</text><text x="201" y="93" text-anchor="middle" font-size="46" font-weight="700" fill="${call && Math.sin(t * 9) > 0 && t < 6.4 ? '#fff' : '#ffc93c'}">${show}</text>
      ${[0, 1, 2].map(i => `<path d="M${40 + i * 56} 206h40v10H${40 + i * 56}zM${40 + i * 56} 168h8v40h-8z" fill="#2f7f86"/><path d="M${46 + i * 56} 216v26M${74 + i * 56} 216v26" stroke="#4f6a6c" stroke-width="5"/>`).join('')}
      ${person(166, 252, { coat: '#d97a2b', hair: '#2b211c' })}<path d="M322 178h158v64H322z" fill="#e6c79c"/><path d="M314 168h166v13H314z" fill="#b98a5c"/><path d="M346 168v-22h34v22z" fill="#3b4a55"/>
      ${person(420, 236, { coat: '#fff', hair: '#5a4a42', dir: -1, arm: give > 0 ? 70 : 10 })}<path d="M410 162q-6 24 6 26t8-26" fill="none" stroke="#2b1a12" stroke-width="3"/>
      ${person(x, 262, { ...hero, walk: t > 6.6 && t < 8.6 ? t : 0, arm: give > .8 ? 60 : 5 })}
      ${give > 0 ? `<g transform="translate(${lerp(386, 304, give).toFixed(1)} ${lerp(160, 190, give).toFixed(1)})"><rect x="-13" y="-17" width="26" height="36" rx="5" fill="${COL[tone][0]}"/><rect x="-15" y="-25" width="30" height="10" rx="3" fill="#fff" stroke="#8a9b9c" stroke-width="1.5"/><rect x="-9" y="-7" width="18" height="15" fill="#fff"/></g>` : ''}`);
  };
  const s1 = { id: 'no', t: 6.4, from: 3.7, ask: B('Your number was called. What was it?', '叫到你了，是几号？'), options: choices(opt(num(no, '号')), [no - 1, no + 10, no % 10 * 10 + Math.floor(no / 10)].filter((x, i, a) => x !== no && a.indexOf(x) === i).map(x => opt(num(x, '号'))), level, r), hint: B('Look at the board on the wall.', '看看墙上的号码牌。'), done: B(`Number ${no}. In you go.`, `${no}号，请进。`) };
  const s2 = level === 1 ? { id: 'gave', ask: B('What did the doctor give you?', '医生给了你什么？'), options: choices(opt(B('Medicine', '药'), '💊'), [opt(B('A cake', '蛋糕'), '🍰')], 1, r) } : { id: 'tone', ask: B('What colour was the medicine bottle?', '药瓶是什么颜色？'), options: choices(swatch(tone), Object.keys(COL).filter(k => k !== tone).map(swatch), level, r) };
  return { id: 'clinic', title: B('At the clinic', '在诊所'), end: 11.4, draw, stops: [s1, { t: 11.2, from: 8.8, hint: B("Watch the doctor's hand.", '看看医生的手。'), done: B('Ask if anything is not clear. Doctors like questions.', '不清楚就问，医生不会嫌烦。'), ...s2 }] };
}

// ---- looking out of the train ----
const PASS = { hill: ['⛰️', 'A mountain', '高山'], sheep: ['🐑', 'Sheep', '羊群'], boat: ['⛵', 'A sailing boat', '帆船'], house: ['🏡', 'A cottage', '小屋'], tower: ['🗼', 'A tower', '高塔'], cow: ['🐄', 'A cow', '奶牛'], tree: ['🌴', 'A palm tree', '椰子树'] };
function train(r, level, hero) {
  const ks = shuffle(Object.keys(PASS), r), n = level === 1 ? 2 : 3, on = ks.slice(0, n), step = 2.4, end = 1 + n * step + 1;
  const draw = t => {
    const run = t * 150;
    return frame('tr', ['#d9c39a', '#c7ab7c'], `
      <rect x="112" y="28" width="350" height="170" rx="22" fill="#6b4429"/><svg x="122" y="38" width="330" height="150" viewBox="0 0 330 150"><rect width="330" height="150" fill="#9ad7f0"/><circle cx="282" cy="30" r="15" fill="#ffdf5e"/><path d="M${-(run * .2 % 220)} 104q55-42 110 0t110 0 110 0 110 0 110 0 110 0V150H-300z" fill="#a5cf9a"/><rect y="104" width="330" height="46" fill="#6fae69"/><path d="M0 134h330" stroke="#5c9456" stroke-width="6" stroke-dasharray="26 34" stroke-dashoffset="${run.toFixed(0)}"/>
      ${on.map((k, i) => { const a = between(t, 1 + i * step, 1 + (i + 1) * step); return a > -.05 && a < 1.05 ? pic(lerp(385, -55, a), 118, PASS[k][0], 74) : ''; }).join('')}<path d="M${(400 - run * 1.6 % 620).toFixed(0)} 0h12v150h-12z" fill="#7c5a3a" opacity=".55"/></svg><path d="M287 38v150" stroke="#6b4429" stroke-width="8"/>
      <rect y="214" width="480" height="86" fill="#8f5a34"/><path d="M18 128q0-22 22-22h26q12 0 12 14v136H18z" fill="#2f7f86"/><path d="M18 206h92v50H18z" fill="#3b969e"/>
      ${person(92, 286 + Math.sin(t * 14) * 1.2, { ...hero, small: 1.25, arm: 15 })}<path d="M214 214h146v12H214z" fill="#c28552"/><path d="M286 226v60" stroke="#74462a" stroke-width="10"/><path d="M256 214v-20h26v20z" fill="#fff"/><path d="M282 198q10 0 8 7t-10 5" fill="none" stroke="#fff" stroke-width="4"/>${pic(326, 212, '🍊', 24)}`);
  };
  const o = k => o3(PASS[k]);
  const s1 = { id: 'first', t: 1 + step + .1, from: .6, ask: B('What did you just see outside?', '窗外刚才经过的是什么？'), options: choices(o(on[0]), ks.slice(n).map(o), level, r), hint: B('Look out of the window again.', '再看看窗外。'), done: B(`${PASS[on[0]][1]}.`, `是${PASS[on[0]][2]}。`) };
  const s2 = level === 3 ? { id: 'not', ask: B('Which one did you NOT see?', '哪一样，你没有看到？'), from: .6, options: choices(o(ks[n]), on.map(o), 3, r), done: B('That one must be further on.', '那个，可能还在前面。') } : { id: 'last', ask: B('And what came last?', '最后看到的是什么？'), from: end - step - 1, options: choices(o(on.at(-1)), ks.slice(n).map(o), level, r), done: B('What a view.', '风景真好。') };
  return { id: 'train', title: B('By the train window', '火车窗外'), end, draw, stops: [s1, { t: end - .1, hint: B('Let us ride that bit again.', '那一段，我们再坐一次。'), ...s2 }] };
}

// ---- a morning's fishing ----
function fishing(r, level, hero) {
  const n = int(2, 4, r), odd = pick(['boot', 'hat', 'key'], r), ODD = { boot: ['🥾', 'An old boot', '旧靴子'], hat: ['👒', 'A straw hat', '草帽'], key: ['🔑', 'A key', '钥匙'] }, step = 1.9, tail = 1 + n * step;
  const draw = t => {
    const i = Math.floor((t - 1) / step), a = (t - 1) / step - i, up = t > 1 && t < tail && a > .45, last = between(t, tail + .8, tail + 2.2), got = Math.max(0, Math.min(n, i + (a > .92 ? 1 : 0))), dip = t > 1 && t < tail && a > .25 && a < .45 || last > -.4 && last < 0 ? 9 : Math.sin(t * 3) * 3;
    const fly = k => [lerp(330, 126, k), lerp(212, 206, k) - Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) * 90];
    return frame('fs', ['#f9c98f', '#fdeccb'], `
      <circle cx="364" cy="78" r="28" fill="#fff0b8"/><path d="M0 170Q80 116 180 150T360 132T480 158V200H0z" fill="#a9b88a"/><path d="M0 186h480v114H0z" fill="#4f9fbe"/><path d="M${20 + Math.sin(t) * 6} 216h60M210 246h74M380 226h64M300 280h90" stroke="#a7dbe9" stroke-width="4" stroke-linecap="round"/>
      <path d="M0 236h196v15H0z" fill="#a5673a"/><path d="M26 251v49M96 251v49M168 251v49" stroke="#7c4a2a" stroke-width="10"/><path d="M0 243h196" stroke="#8a5530" stroke-width="2"/>
      ${person(78, 238, { ...hero, arm: up || last > 0 && last < 1 ? 100 : 72 })}<path d="M112 168L216 ${up || last > 0 && last < 1 ? 74 : 112}" stroke="#6b4429" stroke-width="4" stroke-linecap="round"/>${up || last > 0 && last < 1 ? '' : `<path d="M216 112Q280 130 330 ${(208 + dip).toFixed(1)}" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="330" cy="${(208 + dip).toFixed(1)}" r="7" fill="#d8321f"/><path d="M323 ${(208 + dip).toFixed(1)}h14" stroke="#fff" stroke-width="4"/>`}
      <path d="M108 206h40l-5 32h-30z" fill="#8a9ba3"/><path d="M108 206h40" stroke="#5f7079" stroke-width="5"/>${[...Array(got)].map((_, k) => `<path d="M${114 + k * 8} 206q-4-12 3-16" stroke="#e08a35" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}
      ${up && a <= .92 ? (() => { const k = (a - .45) / .47, [x, y] = fly(k); return pic(x, y, '🐟', 40, -30 - k * 60); })() : ''}${last > 0 ? (() => { const k = Math.min(1, last), [x, y] = fly(k * .72); return pic(x, y, ODD[odd][0], 46, k * 40); })() : ''}`);
  };
  const o = k => o3(ODD[k]);
  const s1 = { id: 'n', t: tail + .2, from: .6, ask: B('How many fish did you catch?', '你钓到几条鱼？'), options: choices(opt(num(n, '条')), near(n, '条'), level, r), hint: B('Count them as they fly into the bucket.', '看着鱼飞进桶里，数一数。'), done: B(`${n} fish. Dinner is sorted.`, `${n}条，晚饭有着落了。`) };
  return { id: 'fishing', title: B('A morning of fishing', '早上去钓鱼'), end: tail + 3, draw, stops: [s1, { id: 'odd', t: tail + 2.9, from: tail + .6, ask: B('And what is that on the hook?!', '咦，最后钓上来的是什么？'), options: choices(o(odd), Object.keys(ODD).filter(k => k !== odd).map(o), Math.min(level, 2), r), hint: B('Watch the last one come up again.', '再看最后一次收竿。'), done: B('Well, that is a story to tell!', '这下有故事可讲了！') }] };
}

// ---- the night market ----
const SNACK = { corn: ['🌽', 'Corn', '玉米'], skewer: ['🍢', 'Skewers', '串串'], ice: ['🍧', 'Shaved ice', '刨冰'], bun: ['🥟', 'Dumplings', '饺子'], noodle: ['🍜', 'Noodles', '汤面'], tofu: ['🍮', 'Pudding', '布丁'] };
function night(r, level, hero) {
  const ks = shuffle(Object.keys(SNACK), r), on = ks.slice(0, 3), ball = pick(['red', 'blue', 'yellow', 'green'], r), roof = ['#c1281d', '#2f7f86', '#8a5a9e'];
  const draw = t => {
    const stop = [1.6, 4.4], x = t < 1.6 ? lerp(-30, 84, t / 1.6) : t < 3.2 ? 84 : t < 4.4 ? lerp(84, 236, between(t, 3.2, 4.4)) : t < 6 ? 236 : lerp(236, 300, between(t, 6, 7)), walk = t < 1.6 || t > 3.2 && t < 4.4 || t > 6 && t < 7 ? t : 0, b = between(t, 8, 11);
    return frame('nm', ['#1b2453', '#5b3f78'], `
      <circle cx="424" cy="44" r="18" fill="#fff4cf"/>${[30, 90, 200, 260, 350].map((a, i) => `<circle cx="${a}" cy="${22 + i % 3 * 16}" r="1.8" fill="#fff"/>`).join('')}<path d="M0 66Q120 104 240 72T480 70" fill="none" stroke="#2b1a12" stroke-width="2"/>${[...Array(9)].map((_, i) => `<circle cx="${28 + i * 53}" cy="${88 + Math.sin(i * 1.4) * 8}" r="8" fill="${i % 2 ? '#ffd97a' : '#ff9a6b'}"/><circle cx="${28 + i * 53}" cy="${88 + Math.sin(i * 1.4) * 8}" r="17" fill="#ffd97a" opacity=".18"/>`).join('')}
      <rect y="236" width="480" height="64" fill="#3a2b4a"/>
      ${on.map((k, i) => `<g transform="translate(${24 + i * 152} 0)"><path d="M8 128h8v110H8zM114 128h8v110h-8z" fill="#6b4429"/><path d="M-4 128h138l-12-26H8z" fill="${roof[i]}"/><path d="M18 102h20l-4 26H12zM58 102h20l2 26H56zM96 102h20l6 26h-20z" fill="#fff" opacity=".85"/><rect x="8" y="150" width="114" height="38" fill="#ffe9b8"/>${pic(65, 183, SNACK[k][0], 36)}<path d="M2 188h126v50H2z" fill="#a5673a"/><path d="M2 188h126v8H2z" fill="#c28552"/></g>`).join('')}
      ${person(x, 276, { ...hero, walk, arm: stop.some(s => t > s + .3 && t < s + 1.6) ? 80 : 10 })}${stop.map((s, i) => { const k = between(t, s + .3, s + 1.1); return k > 0 && t < s + 1.6 ? pic(lerp(x, x + 30, k), lerp(180, 206, k) - Math.sin(Math.min(1, k) * Math.PI) * 14, SNACK[on[i]][0], 36) : ''; }).join('')}
      ${person(446, 288, { coat: "#f0b81c", hair: '#5a3320', dir: -1, small: .74, arm: b > 0 ? 130 : 100 })}<g transform="translate(${(428 + Math.max(0, b) * 20).toFixed(1)} ${(176 - Math.max(0, b) * 190).toFixed(1)})"><path d="M0 18Q${b > 0 ? 8 : 2} 34 ${b > 0 ? -4 : 6} 48" stroke="#fff" stroke-width="1.6" fill="none"/><ellipse rx="17" ry="20" fill="${COL[ball][0]}"/><path d="M-7-8q2-7 7-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-4 23L0 18l4 5z" fill="${COL[ball][0]}"/></g>`);
  };
  const o = k => o3(SNACK[k]);
  const s1 = level === 3 ? { id: 'not', ask: B('Which stall did you NOT buy from?', '哪一摊，你没有买？'), from: .8, options: choices(o(on[2]), [on[0], on[1], ks[3]].slice(0, 2).map(o), 2, r), done: B('Next time, then.', '下次再吃。') } : { id: 'first', ask: B('What did you eat first?', '你先吃了什么？'), from: 1, to: 3.2, options: choices(o(on[0]), ks.slice(3).map(o), level, r), done: B(`${SNACK[on[0]][1]}. Good choice.`, `${SNACK[on[0]][2]}，好眼光。`) };
  return { id: 'night', title: B('The night market', '逛夜市'), end: 11.2, draw, stops: [{ t: 6.8, hint: B('Watch what goes into your hand.', '看看你手里拿了什么。'), ...s1 }, { id: 'ball', t: 11, from: 7, to: 9.2, ask: B('The balloon flew away! What colour was it?', '气球飞走了！是什么颜色的？'), options: choices(swatch(ball), Object.keys(COL).filter(k => k !== ball).map(swatch), level, r), hint: B('Look at the child on the right.', '看看右边的小朋友。'), done: B(`${COL[ball][1]}. Shall we buy another?`, `${COL[ball][2]}，再买一个给他吧。`) }] };
}

export const MORE = { reunion, newyear, clinic, train, fishing, night };
