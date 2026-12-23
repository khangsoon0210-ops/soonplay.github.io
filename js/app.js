// Starts the app and decides whose side to show. #tea is his, #family-* is yours.
import { $, L, setLang, lang, cup } from './system/ui.js';
import * as S from './system/store.js';
import { mountTea } from './system/tea.js';
import { mountFamily } from './system/family.js';

const app = $('#app'); let leave = null;
const remember = r => { try { localStorage.setItem('teatime:role', r); } catch {} }, role = () => { try { return localStorage.getItem('teatime:role'); } catch { return null; } };
function route() {
  leave?.(); leave = null; app.onfocusout = null; delete app.dataset.key;
  const h = location.hash.slice(1), want = h === 'tea' ? 'tea' : h.startsWith('family-') ? 'family' : h === 'start' ? null : role();
  if (want === 'tea') { remember('tea'); leave = mountTea(app); }
  else if (want === 'family') { remember('family'); leave = mountFamily(app, h.slice(7)); }
  else {
    app.className = 'tea-side';
    app.innerHTML = `<div class="home pick"><header class="bar"><span></span><button class="ghost" id="lang">${L('中文', 'English')}</button></header><h1>${L('Tea time', '喝茶时间')}</h1>${cup(.6, true)}<p class="lead">${L('Whose phone is this?', '这是谁的手机？')}</p><a class="main huge" href="#tea">${L("Dad's phone", '爸爸的手机')}</a><a class="second huge" href="#family-today">${L("Mine: I look after him", '我的手机：我来照顾他')}</a></div>`;
    $('#lang').onclick = () => { setLang(lang() === 'zh' ? 'en' : 'zh'); route(); };
  }
}
addEventListener('hashchange', route);
const slow = setTimeout(() => { $('#boot').textContent = '还在打开…… / Still opening…'; }, 9000);
S.open().then(() => { clearTimeout(slow); document.documentElement.lang = lang() === 'zh' ? 'zh-Hans' : 'en'; route(); });
