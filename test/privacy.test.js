// The policy says the same things in every language, and names the buttons the app really has.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const file = n => readFileSync(new URL('../' + n, import.meta.url), 'utf8'), page = file('privacy.html'), part = l => page.match(new RegExp(`<article id="${l}"[\\s\\S]*?</article>`))[0], count = (s, re) => (s.match(re) || []).length;
test('English, Malay and Chinese have the same sections, points and places to fill in', () => {
  for (const l of ['ms', 'zh']) for (const re of [/<h2/g, /<li>/g, /<p[ >]/g, /<b>/g, /\[YOUR NAME OR COMPANY\]/g, /\[PRIVACY EMAIL\]/g, /\[SERVER LOCATION\]/g]) assert.equal(count(part(l), re), count(part('en'), re), `${l} ${re}`);
});
test('the version in the policy is the one people agree to', () => { const v = file('js/system/privacy.js').match(/POLICY = (\d+)/)[1]; assert.ok(part('en').includes(`Version ${v},`)); assert.ok(part('ms').includes(`Versi ${v},`)); assert.ok(part('zh').includes(`第 ${v} 版`)); });
test('every button the policy sends people to exists', () => {
  const app = ['family', 'linkui'].map(n => file(`js/system/${n}.js`)).join('');
  for (const s of ['Set up', 'Delete everything', 'Link two phones', 'Delete everything online', 'Save a backup']) { assert.ok(part('en').includes(`<b>${s}</b>`), s); assert.ok(part('ms').includes(`<b>${s}</b>`), s); assert.ok(app.includes(`'${s}'`), s); }
  for (const s of ['设置', '删除全部资料', '连接两台手机', '删除网上的全部资料', '保存备份']) { assert.ok(part('zh').includes(`<b>${s}</b>`), s); assert.ok(app.includes(`'${s}'`), s); }
});
