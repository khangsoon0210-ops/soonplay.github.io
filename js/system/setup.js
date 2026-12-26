// First time only: who will play, what we call them, what they love, what they used to do.
import { $, $$, esc, L, T, icon, lang, setLang, face, enter } from './ui.js';
import * as S from './store.js';
import { room } from './art.js';
import { canLink } from './link.js';
import { careVoice, careRing, bindCare } from './care.js';
import { onPhone } from './phone.js';
import { agreed, consent, points, policyButton, bindPolicy } from './privacy.js';
import { feedbackButton, bindFeedback } from './feedback.js';
import { pics } from '../content/picture.js';
import { WHO, LOVES, WORK, pronoun } from '../content/who.js';

export function mountSetup(host, done) {
  const a = { who: '', call: null, loves: [], work: '', agree: agreed(), ...pickOld() }; let step = 0, hello = !S.settings().who; // the welcome screen comes once, on a new phone
  function pickOld() { const s = S.settings(); return s.who ? { who: s.who, call: s.call, loves: s.loves, work: s.work } : {}; }
  const me = () => a.who === 'me', nm = () => a.call?.[lang()] || T(WHO[a.who]?.call), P = () => pronoun(a.who);
  const Q = [
    () => [L('Who is going to play?', '谁来喝茶、玩游戏？'), L('Choose the person this phone is set up for.', '选一下，这是帮谁设置的。'), `<div class="tiles who">${Object.entries(WHO).map(([k, w]) => `<button data-v="${k}" aria-pressed="${a.who === k}">${face(w.g, k)}<span>${esc(T(w.t))}</span></button>`).join('')}</div>${canLink() ? `<a class="second" href="#join">${L('I have a link code from their phone', '我有长辈手机上的连接码')}</a>` : ''}`],
    () => [me() ? L('What shall we call you?', '怎么称呼你？') : L(`What do you call ${P().him}?`, `你平时怎么叫${P().ta}？`), L('The app will use this to say hello.', '打招呼的时候会用到。'), `<div class="names"><label for="czh"><span>中文</span><input id="czh" value="${esc(a.call?.zh ?? WHO[a.who].call.zh)}" maxlength="16"></label><label for="cen"><span>English</span><input id="cen" value="${esc(a.call?.en ?? WHO[a.who].call.en)}" maxlength="16"></label></div>`],
    () => [me() ? L('What do you love?', '你喜欢什么？') : L(`What does ${nm()} love?`, `${nm()}喜欢什么？`), L('Choose as many as you like. The games will follow.', '可以选好几个，游戏会跟着变。'), `<div class="tiles">${Object.entries(LOVES).map(([k, [p, t]]) => `<button data-m="${k}" aria-pressed="${a.loves.includes(k)}"><span class="pic">${pics(p)}</span><span>${esc(T(t))}</span></button>`).join('')}</div>`],
    () => [me() ? L('What was your work?', '你以前做什么工作？') : L(`What was ${nm()}'s work?`, `${nm()}以前做什么工作？`), L('There is a game where the old expert is needed again.', '有个游戏，会请老前辈回去帮忙。'), `<div class="tiles">${Object.entries(WORK).map(([k, [p, t]]) => `<button data-w="${k}" aria-pressed="${a.work === k}"><span class="pic">${pics(p)}</span><span>${esc(T(t))}</span></button>`).join('')}</div>`],
    () => [L('Before anything is saved', '保存之前，先说清楚'), me() ? L('Please read this and agree.', '请看一看，再同意。') : L(`Please explain this to ${nm()} too.`, `也请说给${nm()}听。`), `${points()}<label class="agree" for="agree"><input id="agree" type="checkbox" ${a.agree ? 'checked' : ''}><span>${me() ? L('I agree.', '我同意。') : L(`${nm()} agrees, or I have the legal right to decide for ${P().him}.`, `${nm()}同意了，或者我依法有权替${P().ta}决定。`)}</span></label>${policyButton()}`],
    () => [L('All set', '准备好了'), me() ? L('Your first cup is ready.', '第一杯茶泡好了。') : L(`Next, hand the phone to ${nm()}, or fill in family names and birthdays first. That makes the best questions.`, `现在可以把手机交给${nm()}，或者先填家人的名字和生日，题目会更亲切。`), `${face(WHO[a.who]?.g || 'n', a.who).replace('class="face"', 'class="face hero1"')}${careVoice()}${careRing()}<div class="stack"><button class="main huge" id="go">${me() ? L('Start', '开始') : L(`Open ${nm()}'s side`, `打开${nm()}的画面`)}</button><button class="second" id="fam">${me() ? L('Add my family first', '先填我的家人') : L('Add the family first', '先填家人资料')}</button></div>`],
  ];
  const save = () => S.saveSettings({ who: a.who, call: a.call || WHO[a.who].call, loves: a.loves, work: a.work, consent: agreed() && S.settings().who === a.who ? S.settings().consent : consent(a.who), ...(S.settings().msgOwn ? {} : { msg: null }) });
  function welcome() {
    host.className = 'tea-side'; host.innerHTML = `<div class="home2 hello"><div class="view">${room({ tea: .8 })}<header class="bar"><span></span><button class="pill" id="lang">${L('中文', 'English')}</button></header></div>
      <div class="sheet"><h1>${L('Tea time', '喝茶时间')}</h1><p class="lead">${L('A few gentle games with your tea, and family close by.', '喝杯茶，玩几个小游戏，家人就在身边。')}</p><button class="main huge" id="hello">${L('Get started', '开始')} ${icon('next')}</button>${feedbackButton()}</div></div>`;
    scrollTo(0, 0); $('#lang').onclick = () => { setLang(lang() === 'zh' ? 'en' : 'zh'); draw(); }; $('#hello').onclick = () => { hello = false; draw(); }; bindFeedback();
  }
  let seen = -1; // the step on screen: a tap on a tile redraws it without moving
  function draw() {
    if (hello) return welcome();
    const [h, p, body] = Q[step](), last = step === Q.length - 1;
    host.className = 'tea-side'; host.innerHTML = `<div class="setup"><div class="hd"><header class="bar">${step ? `<button class="ghost" id="back">${icon('undo')}<span>${L('Back', '上一步')}</span></button>` : '<span></span>'}<span class="prog" role="img" aria-label="${L(`Step ${step + 1} of ${Q.length}`, `第 ${step + 1} 步，共 ${Q.length} 步`)}">${Q.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</span><button class="ghost" id="lang">${L('中文', 'English')}</button></header>
      <h1>${esc(h)}</h1><p>${esc(p)}</p></div><div class="bd">${body}${last ? feedbackButton() : ''}</div>${last || step === 0 ? '' : `<div class="dock"><button class="main huge" id="ok">${step === 4 ? L('Agree and go on', '同意，继续') : step > 1 && !(step === 2 ? a.loves.length : a.work) ? L('Skip', '跳过') : L('Next', '下一步')}</button></div>`}</div>`; scrollTo(0, 0); if (seen !== step) { seen = step; enter(host); }
    $('#lang').onclick = () => { keep(); setLang(lang() === 'zh' ? 'en' : 'zh'); draw(); }; if ($('#back')) $('#back').onclick = e => { if (!e.currentTarget.isConnected) return; keep(); step--; draw(); }; if ($('#ok')) $('#ok').onclick = e => { if (!e.currentTarget.isConnected) return; keep(); step++; if (step === Q.length - 1) save(); draw(); };
    $$('[data-v]').forEach(b => b.onclick = () => { if (a.who !== b.dataset.v) { a.call = null; a.agree = false; } a.who = b.dataset.v; step = 1; draw(); });
    $$('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m, y = scrollY; a.loves = a.loves.includes(k) ? a.loves.filter(x => x !== k) : [...a.loves, k]; draw(); scrollTo(0, y); });
    $$('[data-w]').forEach(b => b.onclick = () => { const y = scrollY; a.work = a.work === b.dataset.w ? '' : b.dataset.w; draw(); scrollTo(0, y); });
    bindPolicy(); bindFeedback(); if ($('#agree')) { $('#ok').disabled = !a.agree; $('#agree').onchange = e => { a.agree = e.target.checked; $('#ok').disabled = !a.agree; }; }
    if (last) { bindCare(); $('#go').onclick = () => done('tea'); $('#fam').onclick = () => done('family-facts'); }
  }
  const keep = () => { if ($('#czh')) a.call = { zh: $('#czh').value.trim() || WHO[a.who].call.zh, en: $('#cen').value.trim() || WHO[a.who].call.en }; };
  draw(); return onPhone(() => { if (step === Q.length - 1) draw(); });
}
