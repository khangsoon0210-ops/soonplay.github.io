// Four digits between the player's side and the family's side. It stops accidents; it is not a safe.
import { $, $$, L, icon } from './ui.js';
import * as S from './store.js';
let open = false;
export const locked = () => /^\d{4}$/.test(S.settings().pin || '') && !open;
export const lock = () => { open = false; };
export const unlock = () => { open = true; };
const digits = s => String(s || '').replace(/\D/g, '');

export function mountPin(host, done) {
  let got = '', forgot = false; host.className = 'tea-side';
  const want = () => forgot ? digits(S.settings().callPhone) : S.settings().pin;
  function draw(msg = '') {
    const n = want().length;
    host.innerHTML = `<div class="setup"><div class="hd"><header class="bar"><a class="pill" href="#tea">${icon('back')}<span>${L('Back to tea time', '回到喝茶时间')}</span></a></header>
      <h1>${forgot ? L('Your phone number', '你的电话号码') : L('Family only', '家人专用')}</h1><p>${msg || (forgot ? L('Type the first-call number you saved in Set up.', '请输入你在"设置"里填的第一个电话。') : L('Type your 4-digit PIN.', '请输入四位密码。'))}</p></div><div class="bd">
      <div class="dots" role="status" aria-label="${got.length} / ${n}">${[...Array(n)].map((_, i) => `<i class="${i < got.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>
      ${!forgot && digits(S.settings().callPhone).length >= 6 ? `<button class="ghost" id="lost">${L('Forgot the PIN?', '忘记密码？')}</button>` : ''}</div></div>`;
    $$('[data-k]').forEach(b => b.onclick = () => { got += b.dataset.k; if (got.length < want().length) return draw(); if (got === want()) { unlock(); done(); } else { got = ''; draw(L('That is not it. Try again.', '不对，再试一次。')); } });
    if ($('#lost')) $('#lost').onclick = () => { forgot = true; got = ''; draw(); };
  }
  draw(); return () => {};
}
