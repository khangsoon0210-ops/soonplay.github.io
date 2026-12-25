import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.self ??= globalThis;
const { issueLink, details, ISSUES, MAX } = await import('../js/system/feedback.js');
test('a report opens as a filled-in issue with odd characters intact', () => {
  const u = new URL(issueLink('broken', ' 声音 & "photo" #1?\nsecond line ', details('family-today', 'zh', 390, 844, 'UA')));
  assert.equal(u.origin + u.pathname, ISSUES); assert.equal(u.searchParams.get('title'), '[broken] 声音 & "photo" #1?');
  assert.equal(u.searchParams.get('body'), '声音 & "photo" #1?\nsecond line\n\n---\nPage: family-today | Language: zh | Screen: 390x844 | UA');
});
test('the longest Chinese report still fits in a link', () => assert.ok(issueLink('confusing', '茶'.repeat(MAX), details('family-today', 'zh', 390, 844, 'x'.repeat(250))).length < 8000));
