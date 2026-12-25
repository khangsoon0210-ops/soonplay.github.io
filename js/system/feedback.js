// "Send feedback" for people testing the app. Nothing is sent by the app itself: the tester opens a filled-in GitHub issue,
// or passes the same text on by chat. Only what is shown in the box goes along, never names, records or settings.
import { $, L, esc, icon, lang } from './ui.js';
import { native, share } from './phone.js';
export const ISSUES = 'https://github.com/khangsoon0210-ops/soonplay.github.io/issues/new';
export const MAX = 600; // Chinese grows nine times longer inside a link, and GitHub refuses very long links
const KINDS = () => [['broken', L('Something broke', '有东西坏了')], ['confusing', L('Something confused me', '有地方看不懂')], ['idea', L('I have an idea', '我有个建议')]];

export const details = (where, l, w, h, ua) => `Page: ${where || 'set-up'} | Language: ${l} | Screen: ${w}x${h} | ${ua}`;
export const issueLink = (kind, text, info) => `${ISSUES}?${new URLSearchParams({ title: `[${kind}] ${[...text.trim().split('\n')[0]].slice(0, 60).join('')}`, body: `${text.trim()}\n\n---\n${info}` })}`;

export const feedbackButton = () => `<button class="ghost" data-feedback="1">${icon('share')} ${L('Send feedback', '提意见')}</button>`;
export function bindFeedback() { document.querySelectorAll('[data-feedback]').forEach(b => { b.onclick = () => openFeedback(b); }); }

let draft = { kind: 'broken', text: '' }; // kept if the box is closed by accident
function openFeedback(from) {
  const info = details(location.hash.slice(1), lang(), innerWidth, innerHeight, navigator.userAgent);
  const o = document.createElement('div'); o.className = 'look feedback'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'fbh');
  o.innerHTML = `<div class="fb"><h2 id="fbh">${L('Send feedback', '提意见')}</h2>
    <label for="fbk"><span>${L('What is it about?', '是哪一种？')}</span><select id="fbk">${KINDS().map(([k, t]) => `<option value="${k}" ${k === draft.kind ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label for="fbt"><span>${L('What happened?', '发生了什么事？')}</span><textarea id="fbt" rows="5" maxlength="${MAX}">${esc(draft.text)}</textarea></label>
    <p>${L('Please leave out real names, phone numbers and health details.', '请不要写真实姓名、电话号码或健康资料。')}${native ? '' : ' ' + L('Feedback on GitHub is public and needs a free account.', 'GitHub 上的意见是公开的，要有免费账号。')}</p>
    <p class="info">${L('Also included:', '还会附上：')} ${esc(info)}</p>
    ${native ? '' : `<a class="main" id="fbg" target="_blank" rel="noopener">${L('Continue on GitHub', '到 GitHub 提交')}</a>`}
    <button class="${native ? 'main' : 'second'}" id="fbs">${native || navigator.share ? L('Send by chat or email', '用聊天或邮件发送') : L('Copy to send by chat', '复制，用聊天发送')}</button>
    <p id="fbm" role="status"></p><button class="second" id="shut">${L('Close', '关闭')}</button></div>`;
  // on the body, because the family's pages redraw themselves every half minute
  document.body.append(o);
  let sent = false; const t = $('#fbt', o), k = $('#fbk', o), g = $('#fbg', o), say = m => { $('#fbm', o).textContent = m; };
  const read = () => { draft = { kind: k.value, text: t.value }; if (g) g.href = issueLink(draft.kind, draft.text, info); };
  const ready = () => { read(); if (draft.text.trim()) return true; say(L('Please write a few words first.', '请先写几个字。')); t.focus(); return false; };
  t.oninput = k.onchange = read; read();
  if (g) g.onclick = e => { if (ready()) sent = true; else e.preventDefault(); };
  $('#fbs', o).onclick = async () => {
    if (!ready()) return; const text = `Tea time 喝茶时间 [${draft.kind}]\n${draft.text.trim()}\n\n${info}`;
    if (!native && navigator.share) { try { await navigator.share({ text }); sent = true; return; } catch (e) { if (e.name === 'AbortError') return; } }
    const r = await share(text); sent = r !== 'failed'; say(r === 'copied' ? L('Copied. Paste it into a chat.', '复制好了，贴到聊天里就行。') : r === 'failed' ? L('It could not be copied. Please select the text above and copy it.', '复制不了，请选上面的文字自己复制。') : '');
  };
  const shut = () => { o.remove(); if (sent) draft = { kind: 'broken', text: '' }; removeEventListener('hashchange', shut); if (from.isConnected) from.focus({ preventScroll: true }); };
  addEventListener('hashchange', shut); $('#shut', o).onclick = shut; o.onkeydown = e => { if (e.key === 'Escape') shut(); }; t.focus();
}
