// Starts the app and decides what to show: first-time set-up, the player's side (#tea), or the family's side (#family-*).
import { $, L, setLang, lang } from './system/ui.js';
import * as S from './system/store.js';
import { mountSetup } from './system/setup.js';
import { mountTea } from './system/tea.js';
import { locked, lock, mountPin } from './system/pin.js';
import { mountFamily } from './system/family.js';
import { mountJoin } from './system/linkui.js';
import { link, role, canLink, openLink } from './system/link.js';
import { syncReminders } from './system/phone.js';
import { arrived } from './content/picture.js';

const app = $('#app'); let leave = null;
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
function route() {
  leave?.(); leave = null; document.documentElement.dataset.side = location.hash.startsWith('#family-') && S.settings().who ? 'fam' : 'tea'; app.onfocusout = null; delete app.dataset.key;
  const h = location.hash.slice(1);
  // a family member's own phone never shows the player's side: a visit there would look like play
  const mine = link.on && role() === 'family';
  if (h === 'join' && canLink() && !link.on) leave = mountJoin(app, () => go('family-today'));
  else if (mine && !h.startsWith('family-')) { if (S.settings().who) return go('family-today'); leave = mountFamily(app, 'today'); }
  else if (!S.settings().who || h === 'start' && !locked()) leave = mountSetup(app, go);
  else if (h.startsWith('family-')) { if (locked()) { document.documentElement.dataset.side = 'tea'; leave = mountPin(app, route); } else leave = mountFamily(app, h.slice(7)); }
  else { lock(); leave = mountTea(app); }
}
addEventListener('hashchange', route);
// The phone's Back button (the Android app asks here): one small step back. Never out of a game by accident, and never from
// a game into the family's side. false = nowhere to go back to, so the phone may put the app away.
self.back = () => {
  const tap = s => { const e = $(s); e?.click(); return !!e; }, h = location.hash.slice(1), top = [...document.querySelectorAll('.look #shut')].at(-1);
  if (top) { top.click(); return true; }
  if ($('#over')) { tap('#over #later'); return true; }
  if ($('#quit')) { askStop(); return true; }
  if ($('.setup .pad')) return tap('.setup a.pill');
  if (h.startsWith('family-') && S.settings().who) { if (h !== 'family-today') go('family-today'); else if (link.on && role() === 'family') return false; else go('tea'); return true; }
  if (tap('#back') || tap('#jback') || tap('#home') || tap('#bye')) return true;
  if (h === 'start' && S.settings().who) { go('family-setup'); return true; }
  return false;
};
function askStop() {
  const o = document.createElement('div'); o.className = 'look'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', L('Stop?', '停下来？'));
  o.innerHTML = `<div><p class="says">${L('Shall we stop here?', '要停下来吗？')}</p><button class="main" id="shut">${L('Keep playing', '继续玩')}</button><button class="second" id="stopnow">${L('Stop here', '先到这里')}</button></div>`;
  app.append(o); $('#stopnow').onclick = () => { o.remove(); $('#quit')?.click(); }; const s = $('#shut', o); s.onclick = () => o.remove(); s.focus({ preventScroll: true });
}
const slow = setTimeout(() => { if ($('#boot')) $('#boot').textContent = '还在打开…… / Still opening…'; }, 9000);
S.open().then(() => { clearTimeout(slow);
  // the records are there but cannot be read right now: never offer a fresh start over them
  if (S.store.error === 'lost' && !S.settings().who) { $('#boot').innerHTML = '资料暂时打不开，请关掉再打开。<br>Your records cannot be opened right now. Please close the app and open it again.'; return; }
  document.documentElement.lang = lang() === 'zh' ? 'zh-Hans' : 'en'; openLink().catch(() => {}).then(() => S.settings().who && Promise.race([arrived, new Promise(r => setTimeout(r, 1500))])).then(route); S.onChange(syncReminders); syncReminders(); setInterval(syncReminders, 60000); });
