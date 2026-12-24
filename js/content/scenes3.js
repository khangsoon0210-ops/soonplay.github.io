// Stories, part three: morning tea, the vegetable patch, the beach, Mid-Autumn, a wedding.
import { B, opt, pick, int, shuffle, choices } from './kit.js';
import { COL, swatch, lerp, between, person, frame, num, near, pic } from './draw.js';

const o3 = ([p, en, zh]) => opt(B(en, zh), p), clamp = k => Math.min(1, Math.max(0, k));
const colours = (c, level, r) => choices(swatch(c), Object.keys(COL).filter(k => k !== c).map(swatch), level, r);

// ---- morning tea with dim sum ----
const steamer = (x, y, lid) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-25-15h50v15q-25 9-50 0z" fill="#d9a860"/><path d="M-25-8q25 9 50 0" fill="none" stroke="#a97838" stroke-width="2.5"/><ellipse cy="-15" rx="25" ry="7" fill="${lid ? '#c99347' : '#f4e3bf'}" stroke="#a97838" stroke-width="2.5"/>${lid ? '<path d="M-15-17q15 5 30 0M-9-20q9 3 18 0" stroke="#a97838" stroke-width="1.5" fill="none"/>' : '<circle cx="-10" cy="-17" r="6" fill="#fff"/><circle cx="3" cy="-19" r="6" fill="#fff"/><circle cx="13" cy="-16" r="5" fill="#fff"/>'}</g>`;
function teahouse(r, level, hero) {
  const n = int(2, 4, r), pot = pick(Object.keys(COL), r);
  const draw = t => {
    const cart = t < 8.6 ? lerp(560, 352, clamp(between(t, .4, 2.4))) : lerp(352, 600, between(t, 8.6, 10.6)), pour = between(t, 9.2, 10.2);
    return frame('th', ['#f3d7a0', '#e2b06d'], `
      ${[20, 134, 248, 362].map(x => `<rect x="${x}" y="26" width="92" height="112" fill="#fff1cf" stroke="#7c4a2a" stroke-width="6"/><path d="M${x + 46} 26v112M${x} 64h92M${x} 102h92M${x + 23} 64v38M${x + 69} 64v38" stroke="#7c4a2a" stroke-width="3"/>`).join('')}<rect y="222" width="480" height="78" fill="#8a5030"/>
      ${person(66, 262, { ...hero, arm: pour > 0 && pour < 1 ? 78 : t > 2.6 && t < 8 ? 40 : 15 })}${person(292, 258, { coat: '#2f8a4c', hair: '#8b8179', dir: -1, arm: 18 })}
      <ellipse cx="180" cy="238" rx="112" ry="20" fill="#5e2f1a"/><ellipse cx="180" cy="230" rx="112" ry="20" fill="#a5562e"/><path d="M180 250v44" stroke="#5e2f1a" stroke-width="16"/>
      ${[...Array(n)].map((_, i) => { const a = clamp(between(t, 2.7 + i * 1.2, 3.6 + i * 1.2)); return a > 0 ? steamer(lerp(cart, 142 + (i % 2) * 58, a), lerp(188, 234 - Math.floor(i / 2) * 19, a) - Math.sin(a * Math.PI) * 24, false) : ''; }).join('')}
      <g transform="translate(${(222 - (pour > 0 && pour < 1 ? 20 : 0)).toFixed(1)} ${pour > 0 && pour < 1 ? 196 : 218}) rotate(${pour > 0 && pour < 1 ? -26 : 0})"><path d="M-17-10q-15-3-20-15l6-3q5 9 16 8z" fill="${COL[pot][0]}"/><path d="M17-14q15-1 13 9t-14 9" fill="none" stroke="${COL[pot][0]}" stroke-width="5"/><path d="M-18-6q0-17 18-17t18 17q0 17-10 19h-16q-10-2-10-19z" fill="${COL[pot][0]}"/><circle cy="-25" r="4" fill="#2b1a12"/></g><path d="M186 224h15l-2 11h-11zM244 230h15l-2 11h-11z" fill="#fff"/>
      <g transform="translate(${cart.toFixed(1)} 0)"><path d="M-42 188H52v10H-42zM-42 236H52v9H-42z" fill="#a9b0b3"/><path d="M-38 188v66M48 188v66M52 190h16" stroke="#7d868a" stroke-width="5"/><circle cx="-36" cy="260" r="8" fill="#2b1a12"/><circle cx="46" cy="260" r="8" fill="#2b1a12"/>${steamer(-18, 187, 1)}${steamer(30, 187, 1)}${steamer(6, 170, 1)}${steamer(-14, 235, 1)}${steamer(30, 235, 1)}</g>${person(cart + 82, 268, { coat: '#c1281d', hair: '#2b211c', dir: t < 8.6 ? -1 : 1, walk: t < 2.4 || t > 8.6 ? t : 0, arm: 55 })}`);
  };
  const s1 = { id: 'n', t: 8.3, from: 2.6, ask: B('How many baskets are on your table?', '你们桌上有几笼点心？'), options: choices(opt(num(n, '笼')), near(n, '笼'), level, r), hint: B('Watch the waitress put them down.', '看着服务员一笼一笼放下来。'), done: B(`${n} baskets, piping hot.`, `${n}笼，热腾腾的。`) };
  return { id: 'teahouse', title: B('Morning tea', '饮早茶'), end: 11, draw, stops: [s1, { id: 'pot', t: 10.9, from: 9, ask: B('What colour is your teapot?', '你的茶壶是什么颜色？'), options: colours(pot, level, r), hint: B('Watch yourself pour the tea.', '再看一次你倒茶。'), done: B('Pour for your friend first.', '先给老朋友倒一杯。') }] };
}

// ---- the vegetable patch ----
const CROP = { carrot: ['🥕', 'Carrots', '胡萝卜'], tomato: ['🍅', 'Tomatoes', '番茄'], corn: ['🌽', 'Corn', '玉米'], aubergine: ['🍆', 'Aubergines', '茄子'], cucumber: ['🥒', 'Cucumbers', '黄瓜'] };
function garden(r, level, hero) {
  const n = int(3, 5, r), k = pick(Object.keys(CROP), r), xs = [...Array(n)].map((_, i) => 190 + i * 58), sow = 1 + n * .95;
  const draw = t => {
    const i = Math.floor((t - 1) / .95), at = t < 1 ? 150 : t < sow ? xs[Math.max(0, i)] - 34 : lerp(xs[n - 1] - 34, 96, between(t, sow, sow + 1.6)), water = t > sow + 2 && t < sow + 4, grow = clamp(between(t, sow + 2.6, sow + 5.4)), ripe = clamp(between(t, sow + 5.6, sow + 6.6));
    return frame('gd', ['#8fd3f0', '#e9f6dc'], `
      <circle cx="426" cy="46" r="24" fill="#ffdf5e"/><path d="M0 150Q120 110 240 142T480 132V200H0z" fill="#a5cf9a"/><path d="M0 176h480v124H0z" fill="#7fb56a"/>${[...Array(17)].map((_, j) => `<path d="M${j * 30} 176v-42l6-8 6 8v42z" fill="#fff"/>`).join('')}<path d="M0 150h480v7H0z" fill="#fff"/>
      <path d="M150 238h330v62H140q-6-40 10-62z" fill="#8a5a3a"/><path d="M168 256h312M158 280h322" stroke="#74482c" stroke-width="4"/>
      ${xs.map((x, j) => { const s = t > 1.6 + j * .95; return s ? (grow > 0 ? `<g transform="translate(${x} 256)"><path d="M0 0v${(-46 * grow).toFixed(1)}" stroke="#2f7d3a" stroke-width="5"/><path d="M0 ${(-20 * grow).toFixed(1)}q-20-3-22-19 20-2 22 19q2-20 22-19-2 16-22 19" fill="#3f9a48" transform="scale(${grow.toFixed(2)})"/></g>` : `<ellipse cx="${x}" cy="256" rx="13" ry="5" fill="#5e3a22"/><circle cx="${x}" cy="253" r="3.5" fill="#f4e3bf"/>`) : ''; }).join('')}
      ${ripe > 0 ? xs.map(x => `<g transform="translate(${x} ${(224 - ripe * 4).toFixed(1)}) scale(${ripe.toFixed(2)})">${pic(0, 0, CROP[k][0], 34)}</g>`).join('') : ''}
      ${person(at, 246, { ...hero, walk: t > sow && t < sow + 1.6 ? t : 0, dir: t > sow && t < sow + 1.6 ? -1 : 1, arm: t < sow ? 34 : water ? 62 : 12 })}
      ${water ? `<g transform="translate(142 190) rotate(18)"><path d="M-16-12h30v26h-30z" fill="#2563b8"/><path d="M14-4l22-14" stroke="#2563b8" stroke-width="6"/><path d="M-16-10q-14 0-14 10t14 10" fill="none" stroke="#2563b8" stroke-width="4"/></g><path d="${[...Array(12)].map((_, j) => `M${172 + j * 24} ${206 + (t * 130 + j * 23) % 46}l-3 11`).join('')}" stroke="#7cc4ea" stroke-width="3.5" stroke-linecap="round"/>` : ''}`);
  };
  const s1 = { id: 'n', t: sow + .3, from: .6, ask: B('How many seeds did you plant?', '你种下了几颗种子？'), options: choices(opt(num(n, '颗')), near(n, '颗'), level, r), hint: B('Count each time you bend your arm.', '看你一颗一颗种下去。'), done: B(`${n} seeds in a row.`, `${n}颗，排得整整齐齐。`) };
  return { id: 'garden', title: B('Your vegetable patch', '你的小菜园'), end: sow + 8, draw, stops: [s1, { id: 'crop', t: sow + 7.8, from: sow + 5, ask: B('What did you grow?', '种出了什么？'), options: choices(o3(CROP[k]), Object.keys(CROP).filter(x => x !== k).map(x => o3(CROP[x])), level, r), hint: B('Watch the plants once more.', '再看看菜长出来。'), done: B(`${CROP[k][1]}! You grew those.`, `${CROP[k][2]}！自己种的最香。`) }] };
}

// ---- a day at the beach ----
const TOOK = { glasses: ['🕶️', 'Your sunglasses', '墨镜'], sandal: ['🩴', 'Your sandal', '拖鞋'], snack: ['🍪', 'Your biscuit', '饼干'], hat: ['🧢', 'Your cap', '帽子'] };
function beach(r, level, hero) {
  const sail = pick(Object.keys(COL), r), took = pick(Object.keys(TOOK), r);
  const draw = t => {
    const bx = lerp(-70, 560, between(t, .4, 6.4)), cx = t < 9.2 ? lerp(520, 250, clamp(between(t, 7, 9))) : lerp(250, 540, between(t, 9.6, 12)), has = t > 9.2, wv = Math.sin(t * 1.4) * 8;
    return frame('bc', ['#7fd0f2', '#d9f4f6'], `
      <circle cx="78" cy="48" r="25" fill="#ffdf5e"/><path d="M330 60q9-18 28-10 14-15 32 0 19-2 18 12h-78z" fill="#fff"/><path d="M0 118h480v100H0z" fill="#3a9cc4"/><path d="M0 118h480v26H0z" fill="#5cb6d6"/>
      <g transform="translate(${bx.toFixed(1)} ${(140 + Math.sin(t * 2) * 3).toFixed(1)}) rotate(${(Math.sin(t * 1.6) * 3).toFixed(1)})"><path d="M-34 0h68l-11 17h-46z" fill="#7c4a2a"/><path d="M0 0v-76" stroke="#5e3a22" stroke-width="4"/><path d="M4-74L38-8H4z" fill="${COL[sail][0]}"/><path d="M-4-64L-26-8h22z" fill="#fff"/></g>
      <path d="M0 ${(196 + wv * .4).toFixed(1)}q60 ${(16 + wv).toFixed(1)} 120 0t120 0 120 0 120 0V300H0z" fill="#bfe8ef"/><path d="M0 ${(208 + wv * .5).toFixed(1)}q60 ${(14 + wv).toFixed(1)} 120 0t120 0 120 0 120 0V300H0z" fill="#f4dca6"/>
      <path d="M128 270V146" stroke="#8a5a3a" stroke-width="6"/><path d="M42 160q14-54 86-56 72 2 86 56-22-12-43 0-21-12-43 0-22-12-43 0-21-12-43 0z" fill="#d8321f"/><path d="M128 104q-26 16-43 56 21-12 43 0 21-12 43 0-17-40-43-56z" fill="#fff"/>
      <ellipse cx="236" cy="272" rx="62" ry="12" fill="#2f7f86"/><path d="M182 272h108" stroke="#fff" stroke-width="4" stroke-dasharray="12 9"/>${has ? '' : pic(250, 272, TOOK[took][0], 32)}${person(104, 282, { ...hero, arm: t > 9.4 ? 95 : 12 })}
      ${t > 7 ? `<g transform="translate(${cx.toFixed(1)} ${(276 + Math.abs(Math.sin(t * 13)) * -4).toFixed(1)})"><path d="M-18 0l-11 9M-13 3l-7 9M18 0l11 9M13 3l7 9" stroke="#c1281d" stroke-width="4" stroke-linecap="round"/><ellipse rx="21" ry="13" fill="#e2492f"/><path d="M-19-6q-15-5-11-19M19-6q15-5 11-19" stroke="#e2492f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-31" cy="-27" r="7" fill="#e2492f"/><circle cx="31" cy="-27" r="7" fill="#e2492f"/><circle cx="-6" cy="-15" r="4.5" fill="#fff"/><circle cx="6" cy="-15" r="4.5" fill="#fff"/><circle cx="-6" cy="-15" r="2"/><circle cx="6" cy="-15" r="2"/></g>${has ? pic(cx, 246, TOOK[took][0], 32) : ''}` : ''}`);
  };
  return { id: 'beach', title: B('A day at the beach', '在海边'), end: 12.4, draw, stops: [{ id: 'sail', t: 6.6, from: .6, ask: B('What colour was the big sail?', '那艘船的大帆是什么颜色？'), options: colours(sail, level, r), hint: B('Watch the boat go by again.', '再看一次小船经过。'), done: B('Off to the horizon.', '开到天边去了。') }, { id: 'took', t: 12.2, from: 8, ask: B('Hey! What did the crab take?', '哎呀！螃蟹拿走了什么？'), options: choices(o3(TOOK[took]), Object.keys(TOOK).filter(k => k !== took).map(k => o3(TOOK[k])), level, r), hint: B('Look at the crab again.', '再看看那只螃蟹。'), done: B('Cheeky thing!', '真是个小调皮！') }] };
}

// ---- Mid-Autumn night ----
const LAMP = { rabbit: ['🐇', 'A rabbit', '兔子'], fish: ['🐠', 'A fish', '鱼'], star: ['⭐', 'A star', '星星'], flower: ['🌸', 'A flower', '花'] };
function moon(r, level, hero) {
  const n = int(3, 5, r), lamp = pick(Object.keys(LAMP), r);
  const draw = t => {
    const my = lerp(210, 78, clamp(between(t, 0, 4))), kx = lerp(540, 356, clamp(between(t, 6.4, 8.6))), eat = between(t, 5.2, 6), sw = Math.sin(t * 3) * 7;
    return frame('mo', ['#141f4a', '#4b4584'], `
      ${[[40, 40], [100, 80], [190, 30], [300, 60], [440, 36], [410, 100]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${1.4 + i % 3 * .5}" fill="#fff"/>`).join('')}<circle cx="250" cy="${my.toFixed(1)}" r="66" fill="#fff4cf" opacity=".16"/><circle cx="250" cy="${my.toFixed(1)}" r="48" fill="#fff0bd"/><g fill="#efd993"><circle cx="234" cy="${(my - 12).toFixed(1)}" r="9"/><circle cx="268" cy="${(my + 12).toFixed(1)}" r="12"/><circle cx="262" cy="${(my - 24).toFixed(1)}" r="6"/></g>
      <path d="M0 196Q120 160 240 190T480 178V300H0z" fill="#26365a"/><path d="M0 222h480v78H0z" fill="#3a3358"/><path d="M0 92q60 18 96 4 26-16 44 6M0 78q30-14 60 4" stroke="#1a1538" stroke-width="7" fill="none" stroke-linecap="round"/>${[[30, 92], [62, 100], [92, 92], [124, 92], [44, 80]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#d98a2b"/>`).join('')}
      ${person(92, 266, { ...hero, arm: eat > 0 && eat < 1 ? 78 : 24 })}${person(300, 262, { coat: '#c25b7a', hair: '#3a2a22', dress: 1, bun: 1, dir: -1, arm: 20 })}
      <path d="M126 226h144v11H126z" fill="#8f5a34"/><path d="M142 237v52M254 237v52" stroke="#74462a" stroke-width="8"/><ellipse cx="192" cy="225" rx="58" ry="8" fill="#fff"/>
      ${[...Array(n)].map((_, i) => { const gone = i === n - 1 && eat > 0, x = 192 + (i - (n - 1) / 2) * 23; return gone ? (eat < 1 ? `<g transform="translate(${lerp(x, 122, eat).toFixed(1)} ${lerp(216, 186, eat).toFixed(1)})"><rect x="-10" y="-8" width="20" height="14" rx="4" fill="#d9943a"/></g>` : '') : `<rect x="${(x - 10).toFixed(1)}" y="208" width="20" height="14" rx="4" fill="#d9943a" stroke="#9a5f1c" stroke-width="1.5"/><path d="M${(x - 5).toFixed(1)} 212h10M${(x - 5).toFixed(1)} 216h10" stroke="#9a5f1c" stroke-width="1.3"/>`; }).join('')}
      ${t > 6.4 ? `${person(kx, 282, { coat: '#f0b81c', hair: '#2b211c', dir: -1, small: .74, walk: t < 8.6 ? t : 0, arm: 62 })}<g transform="translate(${(kx - 34).toFixed(1)} 196) rotate(${sw.toFixed(1)})"><path d="M0-6v20" stroke="#e9b13a" stroke-width="2.5"/><circle cy="32" r="30" fill="#ffd97a" opacity=".3"/><circle cy="32" r="20" fill="#ffb84a"/>${pic(0, 43, LAMP[lamp][0], 28)}</g>` : ''}`);
  };
  const left = level === 3, s1 = left ? { id: 'left', t: 6.3, from: 3, ask: B('You ate one. How many mooncakes are left?', '你吃了一个，盘子里还剩几个月饼？'), options: choices(opt(num(n - 1, '个')), [n, n + 1, n - 2].filter(x => x > 0).map(x => opt(num(x, '个'))), 3, r), done: B(`${n} − 1 = ${n - 1}`, `${n} − 1 = ${n - 1}`) } : { id: 'n', t: 5, from: 2, ask: B('How many mooncakes are on the plate?', '盘子里有几个月饼？'), options: choices(opt(num(n, '个')), near(n, '个'), level, r), done: B(`${n}. One for each of us.`, `${n}个，大家分着吃。`) };
  return { id: 'moon', title: B('Mid-Autumn night', '中秋的月亮'), end: 10.4, draw, stops: [{ hint: B('Look at the white plate.', '看看那个白盘子。'), ...s1 }, { id: 'lamp', t: 10.2, from: 7, ask: B("What was on the child's lantern?", '小朋友的灯笼上是什么？'), options: choices(o3(LAMP[lamp]), Object.keys(LAMP).filter(k => k !== lamp).map(k => o3(LAMP[k])), level, r), hint: B('Watch the child walk in again.', '再看小朋友走过来。'), done: B('Did you have one when you were small?', '你小时候也提过灯笼吗？') }] };
}

// ---- a wedding ----
function wedding(r, level, hero) {
  const c = pick(Object.keys(COL), r), n = int(2, 4, r), xs = [58, 118, 372, 430].slice(0, 4), order = [0, 3, 1, 2].slice(0, n).sort(), gc = ['#2563b8', '#2f8a4c', '#7a4a86', '#f28a1c'];
  const draw = t => {
    const s = lerp(.55, 1.12, clamp(between(t, .4, 4.6))), y = lerp(196, 268, clamp(between(t, .4, 4.6))), w = t < 4.6 ? t : 0, cheer = t > 8;
    return frame('wd', ['#f9d3d6', '#f6b9bd'], `
      <path d="M176 0h128v196H176z" fill="#fff3ee"/><path d="M150 196V96q0-84 90-84t90 84v100" fill="none" stroke="#c1281d" stroke-width="13"/>${[...Array(13)].map((_, i) => { const a = Math.PI * (1 + i / 12); return `<circle cx="${(240 + Math.cos(a) * 90).toFixed(1)}" cy="${(98 + Math.sin(a) * 84).toFixed(1)}" r="9" fill="${i % 2 ? '#fff' : '#e88aa2'}"/>`; }).join('')}<text x="240" y="92" text-anchor="middle" font-size="58" font-weight="700" fill="#c1281d">囍</text>
      <path d="M0 196h480v104H0z" fill="#d99a86"/><path d="M190 196h100l70 104H120z" fill="#c1281d"/><path d="M190 196L120 300M290 196l70 104" stroke="#e9b13a" stroke-width="4"/>
      ${order.map((j, i) => person(xs[j], 262 + (j % 3) * 6, { ...(i === 0 ? hero : { coat: gc[j], hair: '#2b211c', dress: j % 2 }), dir: xs[j] > 240 ? -1 : 1, arm: cheer ? 120 + Math.sin(t * 9 + j) * 18 : t > 3 ? 40 + Math.sin(t * 12 + j) * 14 : 10 })).join('')}
      ${person(214, y, { coat: '#2b2f3a', hair: '#2b211c', small: s, walk: w, arm: 10 })}<g transform="translate(262 ${y}) scale(${s.toFixed(2)})"><path d="M-16-60Q-20-84 0-86 20-84 16-60L32 0H-30z" fill="#fff"/><path d="M-16-60Q-20-84 0-86 20-84 16-60z" fill="#f2e6e6"/><circle cx="1" cy="-101" r="15" fill="#f0c19c"/><path d="M-14-98Q-18-119 1-119 20-119 17-99 13-110 1-110-9-110-14-98z" fill="#3a2a22"/><path d="M-10-117Q-34-90-32-34" fill="none" stroke="#fff" stroke-width="7" opacity=".85"/><circle cx="-4" cy="-101" r="1.8"/><circle cx="7" cy="-101" r="1.8"/><path d="M-3-94q4 4 8 0" stroke="#a8553d" stroke-width="1.8" fill="none"/><path d="M-10-54h20l-6 16h-8z" fill="#3f8a45"/>${[[-9, -60], [0, -65], [9, -60], [-4, -55], [5, -55]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" fill="${COL[c][0]}" stroke="#fff" stroke-width="1"/>`).join('')}</g>
      ${t > 4.4 ? [...Array(26)].map((_, i) => `<rect x="${(i * 47 + Math.sin(t + i) * 14) % 480}" y="${((i * 61 + t * 62) % 310 - 10).toFixed(1)}" width="7" height="10" rx="2" fill="${['#c1281d', '#e9b13a', '#fff', '#e88aa2'][i % 4]}" transform="rotate(${i * 40} ${(i * 47) % 480} ${((i * 61 + t * 62) % 310).toFixed(1)})" opacity=".9"/>`).join('') : ''}`);
  };
  const s2 = level === 1 ? { id: 'wish', t: 9, from: 5, keep: true, ask: B('What do you wish them?', '你要对新人说什么？'), options: choices(opt(B('A long and happy marriage!', '百年好合！')), [opt(B('Get well soon!', '早日康复！'))], 1, r), hint: B('Look at the big red sign.', '看看那个大红"囍"字。'), done: B('And a cup to the happy couple.', '敬新人一杯！') } : { id: 'n', t: 9, from: 5, ask: B('How many guests were clapping, with you?', '连你在内，有几个客人在拍手？'), options: choices(opt(num(n, '个')), near(n, '个'), level, r), hint: B('Look on both sides of the red carpet.', '红地毯两边都看看。'), done: B(`${n} of you.`, `${n}个人。`) };
  return { id: 'wedding', title: B('A wedding', '喝喜酒'), end: 10, draw, stops: [{ id: 'fl', t: 5.4, from: 1.6, ask: B("What colour were the bride's flowers?", '新娘手上的花是什么颜色？'), options: colours(c, level, r), hint: B("Look at the bride's hands.", '看看新娘的手。'), done: B('Beautiful.', '真漂亮。') }, s2] };
}

export const MORE3 = { teahouse, garden, beach, moon, wedding };
