// Animated stories. draw(t) returns the picture at t seconds; the player pauses at each stop and asks.
// `from` is where the replay starts when he needs a hint. `keep` leaves the picture up while asking.
import { B, same, opt, pick, int, shuffle, choices } from './kit.js';

const COL = { red: ['#d23b2a', 'Red', '红色'], blue: ['#2563b8', 'Blue', '蓝色'], yellow: ['#f0b81c', 'Yellow', '黄色'], green: ['#2f8a4c', 'Green', '绿色'] };
const col = k => opt(B(COL[k][1], COL[k][2])), swatch = k => ({ ...col(k), color: COL[k][0] });
const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
const between = (t, a, b) => (t - a) / (b - a);

// a person seen from the side; (x,y) is the ground under the feet
function person(x, y, { coat, hat, hair = '#3a2a22', legs = '#41495a', walk = 0, dir = 1, arm = 0, dress }) {
  const s = Math.sin(walk * 7) * (walk ? 11 : 0);
  return `<g transform="translate(${x.toFixed(1)} ${y}) scale(${dir} 1)"><ellipse cx="0" cy="1" rx="22" ry="4" fill="#000" opacity=".16"/>
  <path d="M-4-42L${-5 - s} -2M4-42L${5 + s} -2" stroke="${legs}" stroke-width="9" stroke-linecap="round"/><path d="M${-9 - s} 0h12M${1 + s} 0h12" stroke="#2b211c" stroke-width="6" stroke-linecap="round"/>
  <path d="M-15-${dress ? 26 : 38}Q-17-84 0-86Q17-84 15-${dress ? 26 : 38}Z" fill="${coat}"/><path d="M4-${dress ? 26 : 38}Q14-60 6-85Q18-82 15-${dress ? 26 : 38}Z" fill="#000" opacity=".12"/>
  <g transform="rotate(${-arm} 2 -76)"><path d="M2-76L10-46" stroke="${coat}" stroke-width="10" stroke-linecap="round"/><circle cx="11" cy="-43" r="5" fill="#f0c19c"/></g>
  <circle cx="1" cy="-101" r="15" fill="#f0c19c"/><path d="M-14-101Q-16-118 1-118Q13-118 15-108Q4-112-3-106Q-6-98-10-94Z" fill="${hair}"/><circle cx="8" cy="-101" r="1.8" fill="#2b211c"/><path d="M7-94q4 2 6 0" stroke="#a8553d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${hat ? `<path d="M-16-109Q-15-128 1-128Q17-128 17-109Z" fill="${hat}"/><path d="M-22-108h46" stroke="${hat}" stroke-width="6" stroke-linecap="round"/><path d="M-16-112h32" stroke="#000" opacity=".2" stroke-width="3"/>` : ''}</g>`;
}
const animal = (x, y, k, t) => {
  const c = k === 'cat' ? '#e08a35' : k === 'dog' ? '#8a5a3a' : '#fff', l = Math.sin(t * 16) * 7;
  if (k === 'hen') return `<g transform="translate(${x.toFixed(1)} ${y})"><path d="M-2-8l${l / 2} 8M4-8l${-l / 2} 8" stroke="#e39a1d" stroke-width="3"/><path d="M-20-26Q-14-8 4-8Q18-10 16-32Q8-24-6-26Q-14-28-20-36Z" fill="${c}" stroke="#7a675a" stroke-width="1.5"/><circle cx="16" cy="-34" r="7" fill="${c}" stroke="#7a675a" stroke-width="1.5"/><path d="M12-41l3-6 3 5 4-3v6z" fill="#d23b2a"/><path d="M22-35l8 3-8 2z" fill="#e39a1d"/><circle cx="18" cy="-35" r="1.5"/></g>`;
  return `<g transform="translate(${x.toFixed(1)} ${y})"><path d="M-18-14L${-20 - l} 0M-10-14L${-10 + l} 0M12-14L${12 - l} 0M19-14L${21 + l} 0" stroke="${c}" stroke-width="5" stroke-linecap="round"/><rect x="-22" y="-28" width="46" height="17" rx="8.5" fill="${c}"/><path d="M-20-22Q-36-${k === 'cat' ? 34 : 26}-32-${k === 'cat' ? 48 : 38}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="29" cy="-33" r="11" fill="${c}"/>${k === 'cat' ? `<path d="M20-40l2-12 8 7zM30-44l7-8 2 12z" fill="${c}"/>` : `<path d="M22-42q-9 4-6 18 7 0 9-9z" fill="#5f3c26"/><rect x="34" y="-34" width="12" height="9" rx="4" fill="${c}"/>`}<circle cx="33" cy="-35" r="1.8"/></g>`;
};
const frame = (id, sky, body) => `<svg viewBox="0 0 480 300" role="img" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="480" height="300" fill="url(#${id})"/>${body}</svg>`;
const num = (n, unit) => B(`${n}`, `${n}${unit}`);
const near = (n, unit) => [n + 1, n - 1, n + 2, n + 3].filter(x => x > 0).map(x => opt(num(x, unit)));

function market(r, level) {
  const n = int(2, 4, r), hat = pick(['red', 'blue', 'green', 'yellow'], r), pet = pick(['cat', 'dog', 'hen'], r), dress = pick(['#7a4a86', '#c25b7a', '#3f6f77'], r);
  const oranges = [...Array(9)].map((_, i) => [318 + (i % 5) * 18 + (i > 4 ? 9 : 0), i > 4 ? 162 : 177]);
  const draw = t => {
    const x = lerp(-40, 232, t / 4), walking = t < 4 ? t : 0;
    let got = '';
    for (let i = 0; i < n; i++) { const k = between(t, 4.6 + i * 1.1, 5.4 + i * 1.1); if (k <= 0) continue; const p = Math.min(1, k); got += `<circle cx="${lerp(320 + i * 18, 262 + (i % 2) * 12 - 4, p)}" cy="${(lerp(177, 214 - Math.floor(i / 2) * 9, p) - Math.sin(p * Math.PI) * 48).toFixed(1)}" r="9" fill="#f28a1c" stroke="#c96a0c" stroke-width="1.5"/>`; }
    const run = between(t, 9.6, 12);
    return frame('mk', ['#8fd0e6', '#fbe6b4'], `
      <path d="M0 150V96h52v-26h44v40h58V82h60v68z" fill="#e5b98a"/><path d="M12 108h12v14H12zM32 108h12v14H32zM64 84h10v14H64zM80 84h10v14H80zM112 122h12v14h-12zM166 96h12v14h-12zM188 96h12v14h-12z" fill="#a9724a"/>
      <rect y="150" width="480" height="150" fill="#d9a66b"/><path d="M0 212h480v88H0z" fill="#c78f55"/><path d="M0 212h480" stroke="#b57f47" stroke-width="3"/>
      <rect x="300" y="60" width="9" height="180" fill="#7a4a2b"/><rect x="452" y="60" width="9" height="180" fill="#7a4a2b"/>
      ${person(388, 236, { coat: '#fff', hair: '#8b8179', dir: -1, arm: t > 4.4 && t < 4.6 + n * 1.1 ? 40 : 0 })}
      <path d="M288 58h184l-12 38H300z" fill="#d23b2a"/><path d="M319 58h31l-4 38h-29zM381 58h31l3 38h-31zM443 58h29l-12 38h-14z" fill="#fff"/>
      <path d="M296 186h170v52H296z" fill="#8f5a34"/><path d="M296 186h170v9H296z" fill="#b57a4b"/><path d="M312 204h138M312 220h138" stroke="#74462a" stroke-width="3"/>
      ${oranges.map(([a, b], i) => i < n && t > 4.6 + i * 1.1 ? '' : `<circle cx="${a}" cy="${b}" r="9" fill="#f28a1c" stroke="#c96a0c" stroke-width="1.5"/>`).join('')}${[0, 1, 2].map(i => `<path d="M418 ${182 - i * 7}q18-12 34-4" stroke="#f3cf3a" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}
      ${person(x, 262, { coat: dress, hat: COL[hat][0], walk: walking, dress: 1, arm: t > 4.4 ? 26 : 8 })}
      ${t > 4 ? `<path d="M246 216h40l-6 26h-28z" fill="#b98545" stroke="#855a28" stroke-width="2"/><path d="M250 216q16-34 32 0" fill="none" stroke="#855a28" stroke-width="3"/>` : ''}${got}
      ${run > 0 && run < 1 ? animal(lerp(-50, 530, run), 288, pet, t) : ''}`);
  };
  const A = { cat: ['A cat', '猫'], dog: ['A dog', '狗'], hen: ['A hen', '母鸡'] }, P = { cat: '🐈', dog: '🐕', hen: '🐔' }, a = k => opt(B(...A[k]), P[k]);
  const s1 = { t: 4.6 + n * 1.1, from: 4, id: 'n', ask: B('How many oranges did she buy?', '她买了几个橙子？'), options: choices(opt(num(n, '个')), near(n, '个'), level, r), hint: B('Watch again and count them going into the basket.', '再看一次，数一数放进篮子的橙子。'), done: B(`${n} oranges.`, `${n}个橙子。`) };
  const s2 = pick([{ id: 'pet', ask: B('Which animal ran past?', '刚才跑过去的是什么动物？'), from: 9.2, options: choices(a(pet), Object.keys(A).filter(k => k !== pet).map(a), Math.min(level, 2), r), done: B('Quick little thing!', '跑得真快！') },
    { id: 'hat', ask: B('What colour was her hat?', '她的帽子是什么颜色？'), from: 1.5, to: 4, options: choices(swatch(hat), Object.keys(COL).filter(k => k !== hat).map(swatch), level, r), done: B(`${COL[hat][1]}.`, `${COL[hat][2]}。`) }].slice(0, level === 1 ? 1 : 2), r);
  return { id: 'market', title: B('A morning at the market', '早上的菜市场'), end: 12.2, draw, stops: [s1, { t: 12.2, hint: B('Let us look at that part again.', '那一段，我们再看一次。'), ...s2 }] };
}

function bus(r, level) {
  const um = pick(Object.keys(COL), r), no = pick([12, 28, 35, 47, 63, 80], r);
  const draw = t => {
    const rain = t > 2.4, open = Math.min(1, Math.max(0, between(t, 3.2, 3.9))), bx = lerp(700, 236, 1 - (1 - Math.min(1, Math.max(0, between(t, 7.2, 10)))) ** 2), aboard = t > 12;
    let drops = ''; if (rain) for (let i = 0; i < 46; i++) { const x = i * 53 % 500, y = (i * 97 + t * 420) % 320; drops += `M${x} ${y.toFixed(0)}l-5 15`; }
    return frame('bs', rain ? ['#7f95a8', '#c3ccd0'] : ['#8ecbe8', '#e9f1dd'], `
      <path d="M0 176V70h70v-24h64v60h54V62h78v44h60V34h72v80h82v62z" fill="${rain ? '#6f8291' : '#7fa9b8'}"/><path d="${[...Array(24)].map((_, i) => `M${14 + (i % 12) * 39} ${120 + (i > 11 ? 24 : 0)}h12v13h-12z`).join('')}" fill="#fff" opacity=".45"/>
      <rect y="176" width="480" height="54" fill="#b9ad9b"/><rect y="230" width="480" height="70" fill="#4e5257"/><path d="M0 268h480" stroke="#f3d35a" stroke-width="4" stroke-dasharray="30 22"/><path d="M0 230h480" stroke="#ddd3c2" stroke-width="5"/>
      ${rain ? '<ellipse cx="120" cy="284" rx="46" ry="6" fill="#8fa3b0" opacity=".7"/><ellipse cx="400" cy="250" rx="34" ry="5" fill="#8fa3b0" opacity=".7"/>' : '<circle cx="420" cy="48" r="24" fill="#ffd34d"/>'}
      <rect x="66" y="84" width="6" height="142" fill="#5b6066"/><rect x="44" y="68" width="50" height="32" rx="5" fill="#c1281d"/><path d="M54 80h30v10H54z" fill="#fff"/>
      ${aboard ? '' : person(158, 226, { coat: '#40597a', hair: '#cfc9c2', arm: open ? 150 : 0 })}
      ${open && !aboard ? `<g transform="translate(146 108) scale(${open.toFixed(2)} 1)"><path d="M0 48V-34" stroke="#3b2c24" stroke-width="4"/><path d="M-62-4Q-54-54 0-58Q54-54 62-4Q46-14 31-4Q16-14 0-4Q-16-14-31-4Q-46-14-62-4Z" fill="${COL[um][0]}"/><path d="M0-58Q26-40 31-4Q46-14 62-4Q54-54 0-58Z" fill="#000" opacity=".14"/></g>` : ''}
      ${t > 7 ? `<g transform="translate(${bx.toFixed(1)} 118)"><rect width="260" height="112" rx="14" fill="#1f7a6d"/><rect y="66" width="260" height="14" fill="#f4e3b2"/><rect x="12" y="20" width="44" height="78" rx="4" fill="#d8eef0" stroke="#145449" stroke-width="3"/><path d="M34 20v78" stroke="#145449" stroke-width="3"/>${[68, 118, 168, 214].map(x => `<rect x="${x}" y="24" width="${x > 200 ? 34 : 42}" height="34" rx="4" fill="#d8eef0"/>`).join('')}<rect x="66" y="-20" width="78" height="34" rx="5" fill="#16110e"/><text x="105" y="6" text-anchor="middle" font-size="27" font-weight="700" fill="#ffc93c">${no}</text>${[52, 208].map(x => `<circle cx="${x}" cy="112" r="19" fill="#23211f"/><circle cx="${x}" cy="112" r="8" fill="#a9a59e"/>`).join('')}</g>` : ''}
      ${rain ? `<path d="${drops}" stroke="#e8f1f5" stroke-width="2" opacity=".7"/>` : ''}`);
  };
  const s1 = pick([{ id: 'um', ask: B('What colour is his umbrella?', '他的雨伞是什么颜色？'), options: choices(swatch(um), Object.keys(COL).filter(k => k !== um).map(swatch), level, r), hint: B('Watch him open it again.', '再看一次他开伞。'), done: B(`${COL[um][1]}.`, `${COL[um][2]}。`) }], r);
  const s2 = level === 1 ? { id: 'next', keep: true, ask: B('The bus is here. What will he do next?', '巴士来了，他接下来会做什么？'), options: choices(opt(B('Get on the bus', '上车')), [opt(B('Plant a tree', '种树')), opt(B('Go to sleep', '睡觉'))], 1, r), hint: B('He was waiting at the bus stop.', '他一直在车站等。'), done: B('On he gets. Dry at last!', '上车啦，不用淋雨了！') }
    : { id: 'no', ask: B('What number was the bus?', '来的是几号巴士？'), options: choices(opt(num(no, '号')), [no + 10, no % 10 * 10 + Math.floor(no / 10), no - 5].filter(x => x !== no && x > 0).map(x => opt(num(x, '号'))), level, r), hint: B('Watch the front of the bus as it comes.', '车来的时候，看看上面的号码。'), done: B(`Number ${no}.`, `${no}号。`) };
  return { id: 'bus', title: B('Waiting for the bus', '等巴士'), end: 13.2, draw, stops: [{ t: 6.2, from: 2.6, ...s1 }, { t: 10.8, from: 7, ...s2 }] };
}

function kitchen(r, level) {
  const cups = int(2, 4, r), pot = pick(['red', 'blue', 'green'], r), who = pick(['phone', 'door'], r);
  const draw = t => {
    const x = t < 6.6 ? 236 : lerp(236, 520, between(t, 6.6, 9)), boil = t > 3.2, fire = '#ff9a2e';
    return frame('kt', ['#f7dfae', '#f1cb8b'], `
      <path d="M0 0h480v170H0z" fill="none"/><path d="${[...Array(13)].map((_, i) => `M${i * 40} 60v110`).join('')}M0 60h480M0 97h480M0 134h480" stroke="#e2b873" stroke-width="2"/>
      <rect x="28" y="24" width="92" height="84" rx="4" fill="#9fd4e4" stroke="#fff" stroke-width="7"/><path d="M74 24v84M28 66h92" stroke="#fff" stroke-width="5"/>
      <rect x="300" y="50" width="150" height="12" fill="#8f5a34"/>${[...Array(cups)].map((_, i) => `<path d="M${312 + i * 34} 28h22v14q0 8-11 8t-11-8z" fill="#fff" stroke="#2563b8" stroke-width="2"/>`).join('')}
      <rect y="176" width="480" height="16" fill="#8f5a34"/><rect y="192" width="480" height="78" fill="#c98f58"/><path d="M160 192v78M320 192v78" stroke="#a87142" stroke-width="3"/><rect y="270" width="480" height="30" fill="#a65f3d"/>
      <rect x="40" y="164" width="104" height="14" rx="3" fill="#3b3a39"/><circle cx="60" cy="184" r="5" fill="#eee"/><circle cx="124" cy="184" r="5" fill="#eee"/>
      ${t > 1.2 ? `<path d="M72 164q3-${12 + Math.sin(t * 18) * 3} 8 0q4-${15 + Math.cos(t * 15) * 3} 9 0q5-${15 + Math.sin(t * 13) * 3} 9 0q4-12 9 0z" fill="${fire}"/><path d="M80 164q4-7 8 0zM94 164q4-7 8 0z" fill="#3b7bd6"/>` : ''}
      <path d="M58 116h68q6 0 5 8l-5 28q-1 6-8 6H66q-7 0-8-6l-5-28q-1-8 5-8z" fill="${COL[pot][0]}"/><path d="M108 116h18q6 0 5 8l-5 28q-1 6-8 6h-10z" fill="#000" opacity=".15"/><path d="M54 116h76" stroke="#2b211c" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="109" r="5" fill="#2b211c"/><path d="M50 126H40M134 126h10" stroke="#2b211c" stroke-width="6" stroke-linecap="round"/>
      ${boil ? [0, 1, 2].map(i => { const k = (t * .5 + i / 3) % 1; return `<path d="M${76 + i * 16} ${102 - k * 50}q7-8 0-16t0-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('') : ''}
      ${person(x > 236 ? x : x - lerp(0, 66, between(t, 0, 1)) + lerp(0, 66, between(t, 1.6, 2.6)), 284, { coat: '#6b8f3a', hair: '#cfc9c2', walk: t > 6.6 || t < 1 || (t > 1.6 && t < 2.6) ? t : 0, dir: t < 1.6 ? -1 : 1 })}
      ${t > 4.6 && t < 7.4 ? (who === 'phone' ? `<g transform="translate(400 150) rotate(${Math.sin(t * 30) * 5})"><rect x="-26" y="-4" width="52" height="28" rx="6" fill="#c1281d"/><path d="M-30-8q30-22 60 0v10h-14v-8q-16-6-32 0v8h-14z" fill="#8f1a12"/><circle cx="0" cy="10" r="8" fill="#fff"/></g>` : `<g transform="translate(414 128) rotate(${Math.sin(t * 24) * 16} 0 -18)"><path d="M-18 8Q-14-24 0-24T18 8z" fill="#f0b81c"/><circle cy="12" r="5" fill="#a87b0a"/></g>`) + `<path d="M366 128l-14-8M364 146h-16M448 124l14-8M452 142h16" stroke="#c1281d" stroke-width="4" stroke-linecap="round"/>` : ''}`);
  };
  const s1 = { id: 'who', t: 6.4, from: 4.2, ask: B('What made that noise?', '刚才是什么在响？'), options: choices(who === 'phone' ? opt(B('The telephone', '电话'), '☎️') : opt(B('The doorbell', '门铃'), '🔔'), [who === 'phone' ? opt(B('The doorbell', '门铃'), '🔔') : opt(B('The telephone', '电话'), '☎️'), opt(B('The radio', '收音机'), '📻')], Math.min(level, 2), r), hint: B('Watch the right-hand side.', '看看右边。'), done: B('And off he goes to answer it.', '他要去看看了。') };
  const s2 = level < 3 ? { id: 'forgot', keep: true, ask: B('He left the kitchen. What did he forget?', '他走开了，忘了做什么？'), options: choices(opt(B('To turn off the stove', '关火'), '🔥'), [opt(B('To put on a hat', '戴帽子'), '🧢'), opt(B('To feed the fish', '喂鱼'), '🐠')], Math.min(level, 2), r), hint: B('Look at the pot on the left.', '看看左边的锅。'), done: B('Stove off first, then the door or phone.', '先关火，再去接电话或开门。') }
    : { id: 'cups', ask: B('How many cups were on the shelf?', '架子上有几个杯子？'), options: choices(opt(num(cups, '个')), near(cups, '个'), 3, r), hint: B('Look at the top right.', '看看右上角。'), done: B(`${cups} cups.`, `${cups}个。`) };
  return { id: 'kitchen', title: B('Soup on the stove', '炉子上的汤'), end: 10, draw, stops: [s1, { t: 9.6, from: level < 3 ? 6.6 : 0, to: level < 3 ? 9.6 : 3, ...s2 }] };
}

function pond(r, level) {
  const ducks = int(2, 4, r), kite = pick(Object.keys(COL), r);
  const draw = t => {
    const k = between(t, 5.4, 8.4), kx = lerp(250, 470, k), ky = lerp(66, -40, k);
    return frame('pd', ['#7cc4ea', '#dff0e6'], `
      <circle cx="66" cy="50" r="24" fill="#ffd34d"/><path d="M${(t * 6) % 560 - 80} 60q10-22 32-14q16-18 36 0q22-2 20 14z" fill="#fff"/>
      <path d="M0 160Q90 104 190 146T380 128T480 150V190H0z" fill="#8fbf8a"/><path d="M0 176Q140 140 260 170T480 164V300H0z" fill="#5fa35c"/>
      <path d="M410 172V116" stroke="#6b4429" stroke-width="12"/><circle cx="410" cy="94" r="36" fill="#3f8347"/><circle cx="436" cy="108" r="24" fill="#357540"/>
      <path d="M-10 236Q120 200 260 214T490 232V300H-10z" fill="#3d8fb5"/><path d="M20 262h50M120 280h70M280 258h60M380 280h60" stroke="#8fcbe2" stroke-width="3" stroke-linecap="round"/>
      ${person(150, 208, { coat: '#d97a2b', hair: '#2b211c', arm: t < 8 ? 115 : 60 })}
      ${t < 5.4 ? `<path d="M172 122Q220 110 ${kx} ${ky + 26}" stroke="#fff" stroke-width="1.6" fill="none"/>` : ''}
      <g transform="translate(${kx.toFixed(1)} ${(ky + Math.sin(t * 2.4) * 5).toFixed(1)}) rotate(${12 + (k > 0 ? k * 70 : 0)})"><path d="M0-34L24 0L0 34L-24 0Z" fill="${COL[kite][0]}"/><path d="M0-34L24 0H0zM0 34L-24 0H0z" fill="#fff" opacity=".35"/><path d="M0 34q10 12 0 22t2 20" stroke="${COL[kite][0]}" stroke-width="3" fill="none"/></g>
      ${[...Array(ducks)].map((_, i) => { const x = lerp(-60 - i * 62, 420 - i * 62, between(t, .6, 5)), y = 262 + (i % 2) * 8 + Math.sin(t * 4 + i) * 2; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-24-8Q-20 12 2 12Q22 10 20-8Q6 0-8-6Q-16-8-24-16Z" fill="#fff"/><path d="M-10 2q12 8 22-4" stroke="#c9d3d6" stroke-width="2" fill="none"/><path d="M12-4Q10-24 20-26" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="21" cy="-27" r="9" fill="#fff"/><path d="M28-29l13 4-13 4z" fill="#f0951c"/><circle cx="23" cy="-29" r="1.8"/></g>`; }).join('')}`);
  };
  const s1 = { id: 'ducks', t: 5.2, from: .6, ask: B('How many ducks are there?', '有几只鸭子？'), options: choices(opt(num(ducks, '只')), near(ducks, '只'), level, r), hint: B('Watch them swim past again.', '再看它们游过去，数一数。'), done: B(`${ducks} ducks.`, `${ducks}只鸭子。`) };
  const s2 = pick([{ id: 'kite', ask: B('What colour is the kite?', '风筝是什么颜色？'), options: choices(swatch(kite), Object.keys(COL).filter(k => k !== kite).map(swatch), level, r), hint: B('Look up at the sky.', '看看天上。'), done: B(`${COL[kite][1]}.`, `${COL[kite][2]}。`) },
    { id: 'gone', ask: B('What happened to the kite?', '风筝怎么了？'), options: choices(opt(B('The wind carried it away', '被风吹走了')), [opt(B('It fell in the water', '掉进水里')), opt(B('He put it in a bag', '他收进袋子里'))], Math.min(level, 2), r), hint: B('Watch the string.', '看看那条线。'), done: B('The string broke, and up it went.', '线断了，飞走了。') }], r);
  return { id: 'pond', title: B('By the pond', '池塘边'), end: 9, draw, stops: [s1, { t: 8.6, from: 5, ...s2 }] };
}

export const SCENES = { market, bus, kitchen, pond };
export function watch({ level, rng, seen, videos = [] }) {
  const all = [...Object.keys(SCENES).map(id => ({ id: 'scene-' + id, k: id })), ...videos.filter(v => v.stops?.length && v.src).map(v => ({ id: 'video-' + v.id, v }))];
  const f = all.filter(x => !seen.has(x.id)), c = pick(f.length ? f : all, rng);
  const base = { id: c.id, kind: 'watch', skill: 'attention', ask: B('Watch closely. It will stop and ask you something.', '仔细看，等一下会停下来问你。') };
  if (c.k) return { ...base, source: 'scene', ...SCENES[c.k](rng, level), id: c.id };
  const v = c.v;
  return { ...base, source: 'video', src: v.src, title: same(v.title || ''), stops: [...v.stops].sort((a, b) => a.t - b.t).map((s, i) => ({ t: s.t, from: Math.max(0, s.t - 8), id: 'q' + i, ask: same(s.q), options: choices(opt(same(s.a)), (s.wrong || []).filter(Boolean).map(w => opt(same(w))), 3, rng), hint: B('Let us watch that part again.', '那一段，我们再看一次。'), done: same(s.a) })) };
}
