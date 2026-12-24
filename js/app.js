// Starts the app and decides what to show: first-time set-up, the player's side (#tea), or the family's side (#family-*).
import { $, setLang, lang } from './system/ui.js';
import * as S from './system/store.js';
import { mountSetup } from './system/setup.js';
import { mountTea } from './system/tea.js';
import { locked, lock, mountPin } from './system/pin.js';
import { mountFamily } from './system/family.js';
import { mountJoin } from './system/linkui.js';
import { link, role, canLink, openLink } from './system/link.js';
import { syncReminders } from './system/phone.js';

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
const slow = setTimeout(() => { if ($('#boot')) $('#boot').textContent = '还在打开…… / Still opening…'; }, 9000);
S.open().then(() => { clearTimeout(slow);
  // the records are there but cannot be read right now: never offer a fresh start over them
  if (S.store.error === 'lost' && !S.settings().who) { $('#boot').innerHTML = '资料暂时打不开，请关掉再打开。<br>Your records cannot be opened right now. Please close the app and open it again.'; return; }
  document.documentElement.lang = lang() === 'zh' ? 'zh-Hans' : 'en'; openLink().catch(() => {}).then(route); S.onChange(syncReminders); syncReminders(); setInterval(syncReminders, 60000); });
