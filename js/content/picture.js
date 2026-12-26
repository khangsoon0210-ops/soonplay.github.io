// The borrowed set is large, so it comes in after the first screen; until then those few show as plain emoji.
// Turns the emoji written in the content into drawn pictures, so they look the same on every phone.
// Our own drawings come first, then the borrowed set; an emoji nobody has drawn (in a family message, say) stays as it is.
import { PICS } from './pics.js';
const bare = e => e.replaceAll('\uFE0F', ''), own = Object.fromEntries(Object.entries(PICS).map(([k, v]) => [bare(k), v]));
let MORE = {};
export const arrived = import('./pics-more.js').then(m => { MORE = m.MORE; }, () => {});
export const known = e => bare(e) in own || bare(e) in MORE;
export const shape = e => { const k = bare(e); return k in own ? [own[k], 64] : k in MORE ? [MORE[k], 32] : ['', 64]; };
export const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}\uFE0F?)*|[\uE000-\uE0FF]/gu;
const svg = e => { const [body, box] = shape(e); return `<svg class="px" viewBox="0 0 ${box} ${box}" aria-hidden="true">${body}</svg>`; };
// `html` is already escaped. Tags are stepped over, so labels for screen readers are left alone.
export const pics = html => String(html ?? '').replace(/<[^>]*>|[^<]+/g, x => x[0] === '<' ? x : x.replace(EMOJI, e => known(e) ? svg(e) : e));
