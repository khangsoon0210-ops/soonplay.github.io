import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { pics, known, EMOJI, arrived } from '../js/content/picture.js'; await arrived;
test('every emoji written in the content has a drawing', () => {
  const dir = new URL('../js/content/', import.meta.url), left = new Set();
  for (const f of readdirSync(dir).filter(f => f.endsWith('.js') && !f.startsWith('pics') && f !== 'picture.js')) for (const [e] of readFileSync(new URL(f, dir), 'utf8').matchAll(EMOJI)) if (!known(e)) left.add(`${f} ${e}`);
  assert.deepEqual([...left], []);
});
test('words stay, labels are left alone and unknown emoji are kept', () => {
  const s = pics('<b aria-label="🐟 fish">🐟 Fish 🦖</b>'); assert.ok(s.startsWith('<b aria-label="🐟 fish"><svg')); assert.ok(s.endsWith(' Fish 🦖</b>')); assert.equal((s.match(/<svg/g) || []).length, 1); assert.equal(pics(null), '');
});
