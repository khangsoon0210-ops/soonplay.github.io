// index.html names every file the app starts with, so a phone fetches them together and not one after another.
// If this fails after adding or removing a file, paste the printed lines into index.html.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { dirname, join, posix } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
test('every module is fetched at once', () => {
  const seen = new Set(), walk = f => { if (seen.has(f)) return; seen.add(f); for (const [, p] of readFileSync(join(root, f), 'utf8').matchAll(/^\s*(?:import|export)\s[^'"]*?from\s*['"](\.[^'"]+)['"]/gm)) walk(posix.join(posix.dirname(f), p)); };
  walk('js/app.js'); seen.delete('js/app.js'); const want = [...seen].sort().map(f => `<link rel="modulepreload" href="${f}">`), have = [...readFileSync(join(root, 'index.html'), 'utf8').matchAll(/<link rel="modulepreload" href="[^"]+">/g)].map(m => m[0]).sort();
  assert.deepEqual(have, want, '\n' + want.join('\n'));
});
