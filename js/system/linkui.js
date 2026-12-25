// The screens for linking phones: a panel in Set up, and the "type the code" page.
import { $, L, esc, icon, lang } from './ui.js';
import * as S from './store.js';
import * as K from './link.js';
import { policyButton, bindPolicy } from './privacy.js';
let shown = null, note = '', busy = false;
const why = e => ({ offline: L('No connection. Please check the internet and try again.', '没有网络，请检查后再试。'), code: L('That code does not work. Codes last 15 minutes and work once.', '这个连接码不对。每个码只能用一次，15 分钟内有效。') })[e?.why] || L('The server said no. Please try again later.', '服务器没有接受，请稍后再试。');
const clock = t => new Date(t).toLocaleTimeString(lang() === 'zh' ? 'zh-CN' : 'en-GB', { hour: '2-digit', minute: '2-digit' });

export function panel() {
  if (S.store.shared) return '';
  const head = `<h2 id="linkh">${L('Link two phones', '连接两台手机')}</h2>`;
  if (!K.canLink()) return `${head}<p>${L('See their play from your own phone, and send photos to theirs. This needs the online service, which is not switched on in this version.', '在自己的手机上看到游戏情况，还能发照片过去。这需要网络服务，这个版本还没有开通。')}</p>`;
  const what = `<p class="small">${L('Shared between your phones: play records, tasks, reminders, family facts, photos, messages and your recorded voice. They are scrambled on the phone first, so nobody else can read them, not even the makers of this app. Videos stay on the phone.', '手机之间会共享：游戏记录、安排、提醒、家人资料、照片、留言和录音。发送前先在手机上加密，别人看不到，连做这个应用的人也看不到。影片只留在原来的手机。')}</p>`;
  if (!K.link.on) return `${head}<p>${L('Start on the phone of the person who plays. Then type the code on yours.', '先在长辈的手机上按"开始连接"，再到你自己的手机输入连接码。')}</p>${what}<p>${L('By starting, you agree that this encrypted copy is kept online with Google Firebase, possibly in another country. You can delete it at any time.', '按下开始，就表示同意把这份加密的资料放在网上的 Google Firebase，可能在其他国家。随时可以删除。')}</p><div class="row"><button class="main" id="lstart" ${busy ? 'disabled' : ''}>${busy ? L('One moment…', '请稍等……') : L('This is their phone: start', '这是长辈的手机：开始连接')}</button><button class="second" id="ljoin">${L('This is my phone: type a code', '这是我的手机：输入连接码')}</button></div><p role="status">${note}</p>`;
  const w = K.waiting(), ok = K.link.state === 'ok';
  return `${head}<p class="lstate ${ok ? 'ok' : ''}">${icon(ok ? 'check' : 'undo')} ${ok ? L(`Linked. Last matched at ${clock(K.link.at)}.`, `已连接，${clock(K.link.at)} 同步过。`) : L(`Waiting for a connection. ${w ? w + ' changes will be sent later.' : ''}`, `等待网络。${w ? `有 ${w} 项修改，连上后会发送。` : ''}`)}</p>
    ${shown ? `<div class="codebox"><p>${L('On the other phone, choose "type a code" and enter:', '在另一台手机选"输入连接码"，然后输入：')}</p><b>${shown.slice(0, 4)} ${shown.slice(4)}</b><p class="small">${L('Works once, for 15 minutes. Give it only to family.', '只能用一次，15 分钟内有效。只告诉家人。')}</p></div>` : ''}
    <div class="row"><button class="main" id="lcode" ${busy ? 'disabled' : ''}>${busy ? L('One moment…', '请稍等……') : L('Add another phone', '再连接一台手机')}</button><button class="ghost del" id="lleave">${L('Unlink this phone', '断开这台手机')}</button><button class="ghost del" id="lerase">${L('Delete everything online', '删除网上的全部资料')}</button></div>${what}<p role="status">${note}</p>`;
}
export function bind(redraw) {
  const run = f => async () => { busy = true; note = ''; redraw(); try { await f(); } catch (e) { note = why(e); } busy = false; redraw(); };
  const sure = (id, f) => { const b = $(id); if (b) b.onclick = () => { if (b.dataset.sure) return f(); b.dataset.sure = 1; b.textContent = L('Tap again to confirm', '再按一次确认'); }; };
  if ($('#lstart')) $('#lstart').onclick = run(async () => { await K.startFamily(); shown = await K.makeCode(); });
  if ($('#lcode')) $('#lcode').onclick = run(async () => { shown = await K.makeCode(); });
  if ($('#ljoin')) $('#ljoin').onclick = () => { location.hash = 'join'; };
  sure('#lleave', run(async () => { await K.leave(false); shown = null; note = L('Unlinked. This phone keeps its own copy.', '已断开，这台手机还留着自己的一份资料。'); }));
  sure('#lerase', run(async () => { await K.leave(true); shown = null; note = L('Everything online has been deleted. Each phone keeps its own copy.', '网上的资料已全部删除，每台手机还留着自己的一份。'); }));
}

export function mountJoin(host, done) {
  let msg = ''; host.className = 'tea-side'; const has = S.sessions().length + S.people().length;
  const draw = (val = '') => {
    host.innerHTML = `<div class="setup"><div class="hd"><header class="bar"><a class="pill" href="#${S.settings().who ? 'family-setup' : 'start'}" id="jback">${icon('back')}<span>${L('Back', '返回')}</span></a></header><h1>${L('Type the code', '输入连接码')}</h1>
      <p>${L('On their phone: hold "Family", open Set up, and tap "start". It shows 8 letters and numbers.', '在长辈的手机上：长按"家人"，打开"设置"，按"开始连接"，会看到 8 位字母和数字。')}</p></div><div class="bd">${has ? `<p class="hint">${L('The records on this phone will be replaced by theirs.', '这台手机上原来的资料，会换成长辈手机里的。')}</p>` : ''}
      <div class="names"><label for="jcode"><span>${L('Code', '连接码')}</span><input id="jcode" value="${esc(val)}" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false"></label></div><p role="status">${msg}</p><button class="main huge" id="jgo" ${busy ? 'disabled' : ''}>${busy ? L('Linking…', '连接中……') : L('Link', '连接')}</button><p class="small">${L('By linking, you agree to the privacy policy. An encrypted copy is kept online.', '按下连接，就表示同意隐私政策。加密的资料会放在网上。')}</p>${policyButton()}</div></div>`; bindPolicy();
    $('#jgo').onclick = async () => { const v = $('#jcode').value; busy = true; msg = ''; draw(v); try { await K.join(v); busy = false; done(); } catch (e) { busy = false; msg = why(e); draw(v); } };
  };
  draw(); return () => {};
}
