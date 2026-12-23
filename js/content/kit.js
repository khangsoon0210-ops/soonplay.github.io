// Small helpers shared by every game. A game never touches storage or the screen:
// it only returns a "round" (plain data) that the player in js/system draws.
export const B = (en, zh) => ({ en, zh });                      // one text in both languages
export const same = s => ({ en: String(s), zh: String(s) });    // names, numbers
export const pick = (a, r) => a[Math.floor(r() * a.length)];
export const int = (lo, hi, r) => lo + Math.floor(r() * (hi - lo + 1));
export function shuffle(a, r) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
export const fresh = (list, seen, r) => {                       // prefer something not used lately
  const f = list.filter(x => !seen.has(x.id));
  return pick(f.length ? f : list, r);
};
// 2 answers at level 1, 3 at level 2, 4 at level 3
export const choices = (ok, wrong, level, r) =>
  shuffle([{ ...ok, ok: true }, ...shuffle(wrong, r).slice(0, level)], r);
export const opt = (text, pic) => ({ t: text, pic });
export const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
