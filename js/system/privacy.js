// Agreement to the privacy policy (privacy.html). Asked in set-up before anything is saved, and again when the policy changes.
import { $, L, lang, icon } from './ui.js';
import * as S from './store.js';
export const POLICY = 2; // raise this when the meaning of privacy.html changes
export const agreed = () => S.settings().consent?.v === POLICY;
export const consent = who => ({ v: POLICY, at: Date.now(), by: who === 'me' ? 'self' : 'family' });

const POINTS = () => [
  ['check', L('The app keeps play records, mood, medicine ticks and the family details you add. Some of this is health information.', '应用会存游戏记录、心情、吃药打勾，还有你填的家人资料。其中有些是健康资料。')],
  ['save', L('It stays on this phone. Something goes online only if you link phones (encrypted) or play with another person.', '资料放在这台手机里。只有连接手机（会加密），或者跟真人下棋，才会有东西放到网上。')],
  ['people', L('The family can see how play is going.', '家人看得到玩得怎么样。')],
  ['close', L('No advertising, and nothing is sold. You can delete everything at any time.', '没有广告，不卖资料，随时可以全部删除。')],
];
export const points = () => `<ul class="points">${POINTS().map(([i, t]) => `<li>${icon(i)}<span>${t}</span></li>`).join('')}</ul>`;
export const policyButton = () => `<button class="second" data-policy="1">${L('Read the full privacy policy', '看完整的隐私政策')}</button>`;
export function bindPolicy() { document.querySelectorAll('[data-policy]').forEach(b => { b.onclick = openPolicy; }); }

export function openPolicy() {
  const o = document.createElement('div'); o.className = 'look policy'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', L('Privacy policy', '隐私政策'));
  o.innerHTML = `<div><iframe src="privacy.html#${lang()}" title="${L('Privacy policy', '隐私政策')}"></iframe><button class="main" id="shut">${L('Close', '关闭')}</button></div>`;
  $('#app').append(o); const b = $('#shut', o); b.onclick = () => o.remove(); b.focus({ preventScroll: true });
}

// For someone who set the app up before this policy, or an older version of it.
export const askAgain = () => agreed() || !S.settings().who ? '' : `<section class="again"><h2>${L('Please read and agree', '请看一看，再同意')}</h2>${points()}<div class="row">${policyButton()}<button class="main" id="c-agree">${S.settings().who === 'me' ? L('I agree', '我同意') : L('They agree, or I may decide for them', '对方同意了，或我有权替对方决定')}</button></div></section>`;
export function bindAgain() { if ($('#c-agree')) $('#c-agree').onclick = () => S.saveSettings({ consent: consent(S.settings().who) }); }
