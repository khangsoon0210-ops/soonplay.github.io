// The player's side. It never says "test", "score" or "Alzheimer's". One big button, and family one tap away.
import { $, esc, L, T, lang, setLang, icon, cup, telHref } from './ui.js';
import * as S from './store.js';
import * as N from './nudge.js';
import { play } from './player.js';
import { speak, hush, wake, chime, startRing, stopRing } from './sound.js';
import { buildSession, easyOne, TRIPS, nextTrip } from '../content/index.js';

let host, skip = 0, playing = null, shown = '', timer, off, openedAt = 0;
const today = () => S.sessions().filter(s => N.dayKey(new Date(s.start)) === N.dayKey(new Date()) && s.items?.length);
const lastPlayed = () => Math.max(0, ...S.sessions().map(s => s.items?.some(i => i.r !== 'read') ? s.last : 0));
const calls = () => { const s = S.settings(); return `${s.callPhone ? `<a class="call" href="${esc(telHref(s.callPhone))}">${icon('phone')}<span>${L('Call', '打给')} ${esc(s.callName || L('family', '家人'))}<small>${esc(s.callPhone)}</small></span></a>` : ''}`; };

export function mountTea(el) {
  host = el; host.className = 'tea-side'; home(); off = S.onChange(() => { if (!playing) home(); nudges(); });
  timer = setInterval(nudges, 5000); nudges(); mark(); document.addEventListener('visibilitychange', mark);
  return () => { off(); clearInterval(timer); document.removeEventListener('visibilitychange', mark); playing?.(); playing = null; stopRing(); hush(); shown = ''; $('#over')?.remove(); };
}
function mark() { if (document.visibilityState === 'visible' && Date.now() - openedAt > 60000) { openedAt = Date.now(); S.put('app/presence', { openedAt }); } }

function home() {
  const s = S.settings(), d = new Date(), h = d.getHours(), n = today().length, name = T(s.call), trip = nextTrip(s, S.sessions(), skip), key = JSON.stringify([s, n, lang(), h, trip]);
  if (host.dataset.key === key && $('#start', host)) return; host.dataset.key = key;
  const hi = h < 12 ? L('Good morning', '早上好') : h < 18 ? L('Good afternoon', '下午好') : L('Good evening', '晚上好');
  host.innerHTML = `<div class="home"><header class="bar"><p class="date">${esc(d.toLocaleDateString(lang() === 'zh' ? 'zh-CN' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }))}</p><button class="ghost" id="lang">${L('中文', 'English')}</button></header>
    <h1>${hi}${L(', ', '，')}${esc(name)}</h1>${cup(n ? .92 : .12, true)}
    <div class="trip"><span class="pic">${TRIPS[trip].pic}</span><p>${n ? L('Another cup? Next:', '再来一杯？下一个：') : L('With your tea today:', '今天喝茶，陪你：')}<b>${esc(T(TRIPS[trip].name))}</b></p><button class="ghost" id="swap">${L('Another', '换一个')}</button></div>
    <button class="main huge" id="start">${n ? L('One more cup', '再来一杯') : L('Start', '开始')}</button>${calls()}
    <footer><p>${s.who === 'me' ? '' : L('Your family can see how your tea time goes.', '家人看得到你喝茶时间的情况。')}</p><button class="tiny" id="fam">${s.who === 'me' ? L('My record and settings: press and hold', '记录和设置：请长按') : L('Family: press and hold', '家人：请长按')}</button></footer></div>`;
  $('#lang').onclick = () => { setLang(lang() === 'zh' ? 'en' : 'zh'); home(); };
  $('#start').onclick = () => begin(); $('#swap').onclick = () => { skip++; home(); };
  let t; const f = $('#fam'), open = () => { location.hash = 'family-today'; };
  f.onpointerdown = () => { t = setTimeout(open, 1500); }; f.onpointerup = f.onpointerleave = f.onpointercancel = () => clearTimeout(t); f.oncontextmenu = e => e.preventDefault(); f.onclick = e => { if (e.detail === 0) open(); };
}

function recorder(trip = '') {
  const id = S.newId(), rec = { start: Date.now(), last: Date.now(), lang: lang(), trip, items: [] };
  return { rec, add(i) { rec.items.push(i); rec.last = Date.now(); S.put('sessions/' + id, rec); }, end() { rec.finished = true; S.put('sessions/' + id, rec); } };
}
function begin() {
  wake(); stopRing(); $('#over')?.remove(); shown = '';
  const s = S.settings(), trip = nextTrip(s, S.sessions(), skip), R = recorder(trip), rounds = buildSession({ trip, who: s.who, loves: s.loves, work: s.work, off: s.off, people: S.people(), videos: S.list('videos'), sessions: S.sessions(), lang: lang(), cur: s.cur, length: s.length });
  playing = play(host, rounds, { onItem: R.add, onQuit: () => { playing = null; host.dataset.key = ''; home(); }, onEnd: () => { R.end(); skip = 0; ending(); } });
}
function ending() {
  const s = S.settings(), text = L('The cup is full. Thank you for your company.', '茶满了，谢谢你陪我。');
  host.innerHTML = `<div class="home end"><h1>${text}</h1>${cup(1, true)}<p class="lead">${L('Well done today. See you at the next cup.', '今天辛苦了，下一杯见。')}</p><button class="main huge" id="bye">${L('Done', '好')}</button>${calls()}</div>`;
  speak(text); $('#bye').onclick = () => { playing = null; host.dataset.key = ''; home(); };
}

function nudges() {
  if (!S.store.ready) return;
  const now = Date.now(), s = S.settings(); let n = S.get('app/nudge');
  const key = N.due(n, now, s, today().length > 0); if (key && !playing) { S.put('app/nudge', N.start(n, now, 'time', key)); return; }
  const m = N.tick(n, now, s, lastPlayed()); if (m !== n) { S.put('app/nudge', m); return; }
  const mode = !playing && N.showing(n, now, s) ? `${n.id}-${n.step}-${n.snoozed || 0}-${lang()}` : ''; if (mode === shown || (playing && n?.step === 5 && n.status === 'active' && $('#over'))) return;
  if (!mode && n?.status === 'done' && $('#over.s5')) return;   // answered: the thank-you stays until it is tapped
  shown = mode; stopRing(); $('#over')?.remove(); if (mode) overlay(n, s);
}
function overlay(n, s) {
  const o = document.createElement('div'), msg = T(s.msg), src = S.safeSrc(s.facePhoto); o.id = 'over'; o.className = 's' + n.step; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', L('Reminder', '提醒'));
  const face = src ? `<img src="${src}" alt="">` : n.step === 1 ? '' : cup(.8, true);
  if (n.step === 5) {
    o.innerHTML = `<div class="stay"><p class="lead">${L('Just one easy question, then you are free.', '只要一个简单的问题，答完就好。')}</p><div id="easy"></div><p>${L(`This screen closes by itself after ${s.stayMin} minutes.`, `${s.stayMin} 分钟后，这个画面会自己关掉。`)}</p>${calls()}${s.emergency ? `<a class="call sos" href="${esc(telHref(s.emergency))}">${icon('phone')}<span>${L('Emergency', '紧急求助')}<small>${esc(s.emergency)}</small></span></a>` : ''}</div>`;
    document.body.append(o); const R = recorder(); play($('#easy'), easyOne({ lang: lang() }), { bare: true, onItem: R.add, onEnd: () => { R.end(); $('#over')?.remove(); shown = ''; } }); return;
  }
  o.innerHTML = `<div class="card">${face}<p class="msg">${esc(n.step === 4 ? L(`${s.callName || 'Your family'} will call you soon. Or shall we start now?`, `${s.callName || '家人'}等一下会打给你。要不要现在就开始？`) : msg)}</p><button class="main" id="yes">${L('OK, let us start', '好，开始吧')}</button><button class="ghost" id="later">${L('Later', '等一下')}</button>${n.step > 2 ? calls() : ''}</div>`;
  document.body.append(o); $('#yes').onclick = begin; $('#later').onclick = () => { stopRing(); hush(); S.put('app/nudge', N.snooze(S.get('app/nudge'), Date.now())); };
  if (n.step === 3) startRing(); else chime(); if (n.step >= 2) setTimeout(() => shown && speak(msg), n.step === 3 ? 2600 : 1200);
}
