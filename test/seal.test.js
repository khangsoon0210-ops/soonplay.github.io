import test from 'node:test'; import assert from 'node:assert/strict'; import * as Z from '../js/system/seal.js';
test('what is sealed can be read back only with the same key, in the same place', async () => {
  const a = await Z.useKey(Z.randomKey()), b = await Z.useKey(Z.randomKey()), v = { name: '小美', photo: 'x'.repeat(90000) }, s = await Z.seal(a, v, 'fam1people~a');
  assert.deepEqual(await Z.unseal(a, s, 'fam1people~a'), v); assert.ok(!Buffer.from(s, 'base64').toString().includes('小美')); assert.notEqual(s, await Z.seal(a, v, 'fam1people~a'));
  await assert.rejects(Z.unseal(b, s, 'fam1people~a')); await assert.rejects(Z.unseal(a, s, 'fam1people~b')); await assert.rejects(Z.unseal(a, s.slice(0, -8) + 'AAAAAAA=', 'fam1people~a'));
});
test('pairing codes are easy to read out and lead both phones to the same place', async () => {
  for (let i = 0; i < 300; i++) { const c = Z.newCode(); assert.ok(Z.goodCode(c), c); assert.doesNotMatch(c, /[01ILO]/); }
  assert.equal(Z.cleanCode(' ab3d-e5f7 '), 'AB3DE5F7'); assert.ok(!Z.goodCode('ABC')); const [x, y, z] = [await Z.fromCode('AB3DE5F7'), await Z.fromCode('AB3DE5F7'), await Z.fromCode('AB3DE5F8')];
  assert.equal(x.id, y.id); assert.notEqual(x.id, z.id); assert.match(x.id, /^[0-9a-f]{40}$/); const k = Z.randomKey(); assert.equal(await Z.unseal(y.key, await Z.seal(x.key, k, 'pair'), 'pair'), k); await assert.rejects(Z.unseal(z.key, await Z.seal(x.key, k, 'pair'), 'pair'));
});
