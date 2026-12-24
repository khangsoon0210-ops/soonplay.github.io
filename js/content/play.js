// Hands-on games: jigsaw (family photos too), memory cards, a gentle stretch, and the drum.
import { B, pick, int, shuffle, fresh } from './kit.js';
import { SCENES } from './scenes.js';
import { heroOf } from './draw.js';
import { WHO } from './who.js';

// ---- jigsaw: tap two pieces to swap them ----
const VIEW = { market: 10.8, bus: 10, pond: 4.6, birthday: 5, reunion: 9.8, train: 2.3, laundry: 2.4, teahouse: 7, beach: 4, moon: 9.4, wedding: 5, night: 2.4, fishing: 2.75 };
export function jigsaw({ level, rng, seen, people = [], who, want }) {
  const [cols, rows] = [[2, 2], [3, 2], [3, 3]][level - 1], n = cols * rows, withPhoto = people.filter(p => p.photo && p.name);
  let order; do order = shuffle([...Array(n).keys()], rng); while (order.filter((x, i) => x === i).length > n / 3);
  const p = withPhoto.length && (want === 'photo' || rng() < .6) ? fresh(withPhoto.map(x => ({ ...x, id: 'jig-' + x.id, was: x })), seen, rng).was : null, k = pick(Object.keys(VIEW), rng);
  return { id: p ? 'jig-' + p.id : 'jig-' + k, kind: 'jigsaw', skill: 'thinking', cols, rows, order, photo: p?.photo, picture: p ? null : SCENES[k](rng, 2, heroOf(who)).draw(VIEW[k]),
    ask: B('Put the picture back together. Tap two pieces to swap them.', '把图片拼好。按两块，就会交换。'), hint: B('The next piece to move is glowing.', '发亮的两块，换一换。'), done: p ? B(`It is ${p.name}!`, `原来是${p.name}！`) : B('What a nice picture.', '拼好了，真好看。') };
}

// ---- memory cards ----
const CARDS = [['🍎', 'Apple', '苹果'], ['🐟', 'Fish', '鱼'], ['🌸', 'Flower', '花'], ['🚲', 'Bicycle', '自行车'], ['🍵', 'Tea', '茶'], ['🐈', 'Cat', '猫'], ['⭐', 'Star', '星星'], ['☂️', 'Umbrella', '雨伞'], ['🥟', 'Dumpling', '饺子'], ['🏮', 'Lantern', '灯笼'], ['🚂', 'Train', '火车'], ['🌽', 'Corn', '玉米']];
export function match({ level, rng }) {
  const n = [3, 4, 6][level - 1], on = shuffle(CARDS, rng).slice(0, n);
  return { id: 'match-' + on.map(c => c[1]).sort().join('').slice(0, 24), kind: 'match', skill: 'memory', pairs: n, cards: shuffle([...on, ...on].map(([p, en, zh]) => ({ pic: p, t: B(en, zh) })), rng), ask: B('Find the pairs. Turn over two cards at a time.', '找出一样的两张，一次翻两张。'), hint: B('Take a quick look at them all.', '都翻开给你看一下。'), done: B(`All ${n} pairs.`, `${n}对，全找到了。`) };
}

// ---- a gentle stretch, sitting down. Nothing here is scored. ----
// Each pose gives the two arms as [shoulder, elbow] degrees and a head turn, for k going 0..1..0.
const MOVE = [
  ['up', B('Raise both arms, then lower them', '双手举高，再放下'), k => ({ l: [20 + 145 * k, 8], r: [20 + 145 * k, 8], h: 0 })],
  ['wide', B('Open your arms wide', '张开双臂，再收回来'), k => ({ l: [12 + 78 * k, 70 * (1 - k)], r: [12 + 78 * k, 70 * (1 - k)], h: 0 })],
  ['shoulder', B('Touch your shoulders', '双手摸摸肩膀'), k => ({ l: [22 + 36 * k, 140 * k], r: [22 + 36 * k, 140 * k], h: 0 })],
  ['turn', B('Turn your head slowly, left and right', '慢慢转头，左边，右边'), (k, i) => ({ l: [14, 10], r: [14, 10], h: (i % 2 ? 1 : -1) * 13 * k })],
  ['one', B('One arm up, then the other', '左手举高，换右手'), (k, i) => ({ l: [16 + (i % 2 ? 0 : 150 * k), 8], r: [16 + (i % 2 ? 150 * k : 0), 8], h: 0 })],
  ['clap', B('Clap your hands', '拍拍手'), k => ({ l: [38, 78 - 44 * k], r: [38, 78 - 44 * k], h: 0 })],
];
export function move({ level, rng, who }) {
  const ms = shuffle(MOVE, rng).slice(0, level === 1 ? 2 : 3), hero = heroOf(who), f = WHO[who]?.g === 'f';
  const arm = ([a, e], side) => `<g transform="translate(${side * 27} 128) rotate(${-side * a})"><path d="M0 0v42" stroke="${hero.coat}" stroke-width="17" stroke-linecap="round"/><g transform="translate(0 42) rotate(${side * e})"><path d="M0 0v34" stroke="${hero.coat}" stroke-width="15" stroke-linecap="round"/><circle cy="44" r="10" fill="#f0c19c"/></g></g>`;
  const figure = ({ l, r, h }) => `<svg viewBox="0 0 320 300" aria-hidden="true"><rect width="320" height="300" fill="#cfe8dc"/><path d="M0 238h320v62H0z" fill="#a9cdbb"/><g transform="translate(160 0)"><path d="M-48 118h96v110h-96z" fill="#8f5a34"/><path d="M-60 214h120v18H-60z" fill="#a9703f"/><path d="M-52 232v50M52 232v50" stroke="#74462a" stroke-width="10"/><path d="M-18 220v54M18 220v54" stroke="#41495a" stroke-width="22" stroke-linecap="round"/><path d="M-34 280h28M6 280h28" stroke="#2b211c" stroke-width="12" stroke-linecap="round"/><path d="M-36 222q-6-104 36-108 42 4 36 108z" fill="${hero.coat}"/>${arm(l, -1)}${arm(r, 1)}
    <g transform="translate(${h} 0)">${f ? `<circle cy="34" r="13" fill="${hero.hair}"/>` : ''}<circle cy="78" r="32" fill="#f0c19c"/><path d="M-32 76Q-36 42 0 42T32 76Q24 56 0 56T-32 76z" fill="${hero.hair}"/><circle cx="${-11 + h * .5}" cy="80" r="3.500"/><circle cx="${11 + h * .5}" cy="80" r="3.500"/><path d="M${-9 + h * .5} 92q9 8 18 0" stroke="#a8553d" stroke-width="3" fill="none" stroke-linecap="round"/></g></g></svg>`.replaceAll('3.500', '3.5');
  return { id: 'move-' + ms.map(m => m[0]).join(''), kind: 'move', skill: 'body', ask: B('Sit well back in your chair. Go slowly, and stop if anything hurts.', '坐稳，慢慢来，不舒服就停下来。'), moves: ms.map(([id, name, at]) => ({ id, name, draw: (k, i) => figure(at(k, i)) })), times: 6, done: B('Your body feels it too.', '身体也舒服多了。') };
}

// ---- the drum: listen, then beat it back ----
export function beat({ level, rng }) {
  const n = int(level + 1, level + 3, rng), gaps = [...Array(n - 1)].map(() => level === 1 ? .75 : pick(level === 2 ? [.5, .9] : [.35, .6, 1], rng));
  return { id: 'beat-' + n, kind: 'beat', skill: 'attention', n, gaps, ask: B('Listen to the drum. Then beat it the same number of times.', '听鼓声，然后敲一样多下。'), hint: B(`It was ${n} beats.`, `刚才敲了${n}下。`), done: B(`${n} beats. You have rhythm.`, `${n}下，节奏感真好。`) };
}
