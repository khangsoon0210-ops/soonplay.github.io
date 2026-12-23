// Who is playing, and what they love. Everything that says "Dad", "she" or shows a hero comes from here.
import { B } from './kit.js';
export const WHO = {
  dad: { g: 'm', t: B('Dad', '爸爸'), call: B('Dad', '爸') }, mum: { g: 'f', t: B('Mum', '妈妈'), call: B('Mum', '妈') },
  grandpa: { g: 'm', t: B('Grandad', '爷爷'), call: B('Grandad', '爷爷') }, grandma: { g: 'f', t: B('Grandma', '奶奶'), call: B('Grandma', '奶奶') },
  gong: { g: 'm', t: B("Grandad (Mum's side)", '外公'), call: B('Grandad', '外公') }, po: { g: 'f', t: B("Grandma (Mum's side)", '外婆'), call: B('Grandma', '外婆') },
  husband: { g: 'm', t: B('Husband', '老公'), call: B('dear', '老公') }, wife: { g: 'f', t: B('Wife', '老婆'), call: B('dear', '老婆') },
  me: { g: 'y', t: B('Myself', '我自己'), call: B('friend', '朋友') }, other: { g: 'n', t: B('Someone else', '其他人'), call: B('friend', '朋友') },
};
const PRO = { m: ['he', 'his', 'him', 'has', '他'], f: ['she', 'her', 'her', 'has', '她'], n: ['they', 'their', 'them', 'have', 'TA'], y: ['you', 'your', 'you', 'have', '你'] };
export const pronoun = who => { const [he, his, him, has, ta] = PRO[WHO[who]?.g || 'n']; return { he, his, him, has, ta, He: he[0].toUpperCase() + he.slice(1), His: his[0].toUpperCase() + his.slice(1) }; };

export const LOVES = {
  cook: ['🍳', B('Cooking', '做菜')], garden: ['🪴', B('Plants', '种花种菜')], music: ['🎵', B('Music', '音乐')], ball: ['⚽', B('Football', '足球')], travel: ['🗺️', B('Travel', '旅行')],
  games: ['♟️', B('Chess, cards, mahjong', '下棋打牌')], fish: ['🎣', B('Fishing', '钓鱼')], craft: ['🧵', B('Sewing', '缝纫手工')], animals: ['🐕', B('Animals', '动物')], story: ['🎬', B('Films and stories', '电影故事')],
};
export const WORK = {
  teacher: ['🧑‍🏫', B('Teacher', '老师')], office: ['🗂️', B('Office', '办公室')], shop: ['🏪', B('Shop or business', '做生意')], driver: ['🚕', B('Driver', '司机')], factory: ['🏭', B('Factory', '工厂')],
  farm: ['🌾', B('Farming', '务农')], chef: ['👨‍🍳', B('Cook', '厨师')], care: ['🩺', B('Nurse or doctor', '医护')], build: ['🧱', B('Building trade', '建筑装修')], home: ['🏠', B('Looking after the home', '持家')],
};
