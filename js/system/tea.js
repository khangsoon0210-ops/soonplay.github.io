// The player's side. It never says "test", "score" or "Alzheimer's". One big button; family is one tap away.
import { $, $$, esc, L, T, lang, setLang, icon, cup, telHref, face, enter } from './ui.js';
import * as S from './store.js';
import * as N from './nudge.js';
import { play } from './player.js';
import { speak, hush, wake, chime, startRing, stopRing, sfx } from './sound.js';
import { room, cover, wear, postmark, mood, art, leaves } from './art.js';
import { KINDS, tasksOn, stateOf, early, dueNow, postcards, freshNote } from './daily.js';
import { voice, playVoice } from './voice.js';
import { pics } from '../content/picture.js';
import { openPeople } from './people.js';
import { allowed } from './online.js';
import { BOARDS, LEVELS, boardPic, load, playBoard } from './board.js';
import { WHO } from '../content/who.js';
import { RELATIONS } from '../content/memory.js';
import { buildSession, easyOne, TRIPS, PLACES, tripsFor, nextTrip } from '../content/index.js';

let host, view = 'home', chosen = '', playing = null, shown = '', timer, off, openedAt = 0; const told = new Set();
const day = () => N.dayKey(new Date());
const today = () => S.sessions().filter(s => N.dayKey(new Date(s.start)) === day() && s.items?.length);
const lastPlayed = () => Math.max(0, ...S.sessions().map(s => s.items?.some(i => i.r !== 'read') ? s.last : 0));
const doneToday = () => S.get('done/' + day()) || {};
const locale = () => lang() === 'zh' ? 'zh-CN' : 'en-GB', clock = t => new Date(t).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
const nice = (d, o) => new Date(d).toLocaleDateString(locale(), o);
const callLink = (n, who, cls = 'call') => `<a class="${cls}" href="${esc(telHref(n))}">${icon('phone')}<span>${L('Call', '打给')} ${esc(who)}<small>${esc(n)}</small></span></a>`;
const calls = () => { const s = S.settings(); return s.callPhone ? callLink(s.callPhone, s.callName || L('family', '家人')) : ''; };
const tripNow = () => { const s = S.settings(), ks = tripsFor(s); return ks.includes(chosen) ? chosen : nextTrip(s, S.sessions()); };

export function mountTea(el) {
  host = el; view = 'home'; host.className = 'tea-side'; host.style.zoom = S.settings().size || 1; draw(); enter(host); off = S.onChange(() => { if (!playing) draw(); nudges(); });
  timer = setInterval(() => { nudges(); if (!playing && view !== 'end') draw(); }, 5000); nudges(); mark(); document.addEventListener('visibilitychange', mark);
  return () => { off(); clearInterval(timer); document.removeEventListener('visibilitychange', mark); playing?.(); playing = null; host.style.zoom = ''; wear(host); stopRing(); hush(); shown = ''; $('#over')?.remove(); };
}
function mark() { if (document.visibilityState === 'visible') nudges(); if (document.visibilityState === 'visible' && Date.now() - openedAt > 60000) { openedAt = Date.now(); S.put('app/presence', { openedAt }); } }
const show = v => { view = v; host.dataset.key = ''; hush(); draw(); scrollTo(0, 0); enter(host); };

// Redraws only when something on this screen really changed, so nothing jumps under a finger.
function draw() {
  if (view === 'end') return;
  const s = S.settings(), d = new Date(), tasks = tasksOn(S.list('tasks'), d), done = doneToday();
  const key = JSON.stringify([view, s, lang(), d.getHours(), tripNow(), today().length, tasks.map(t => [t.id, t.name, t.time, stateOf(t, done, d), early(t, done, d)]), view === 'call' ? S.people() : view === 'album' ? S.sessions().length : 0, freshNote(S.list('notes'), Date.now())?.id, view === 'album' ? S.list('notes').map(n => [n.id, n.heart]) : 0, S.saved('done/' + day())]);
  if (host.dataset.key === key) return; host.dataset.key = key; wear(host, view === 'home' ? '' : view === 'plan' ? 'cook' : view === 'call' ? 'friend' : view === 'album' ? 'party' : '');
  ({ home, album, boards, plan: planPage, call: callPage, trips })[view]();
}
const page = (title, sub, body, pic = '') => {
  host.innerHTML = `<div class="page2"><div class="hd"><header class="bar"><button class="pill" id="home">${icon('back')}<span>${L('Home', '回主页')}</span></button></header><div class="ttl"><div><h1>${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</div>${pic ? art(pic) : ''}</div></div><div class="bd">${body}</div></div>`;
  $('#home').onclick = () => show('home');
};

function home() {
  const s = S.settings(), d = new Date(), h = d.getHours(), n = today().length, trip = tripNow(), tasks = tasksOn(S.list('tasks'), d), done = doneToday(), now = dueNow(tasks, done, d)[0], left = tasks.filter(t => !done[t.id]).length, nt = freshNote(S.list('notes'), Date.now());
  const hi = h < 12 ? L('Good morning', '早上好') : h < 18 ? L('Good afternoon', '下午好') : L('Good evening', '晚上好'), photo = S.safeSrc(s.facePhoto || S.people().find(p => p.photo)?.photo), cards = postcards(S.sessions()).length;
  host.innerHTML = `<div class="home2"><div class="view">${room({ tea: n ? .95 : .2, photo })}<p class="meow" role="status" hidden></p><header class="bar"><p class="date">${esc(nice(d, { weekday: 'long' }))}<b>${esc(nice(d, { day: 'numeric', month: 'long' }))}</b></p><button class="pill" id="lang">${L('中文', 'English')}</button></header></div>
    <div class="sheet"><h1>${hi}${L(', ', '，')}${esc(T(s.call))}</h1>
    ${now ? `<div class="due">${art(now.kind)}<p>${L('Now', '现在')} · ${esc(now.time)}<b>${esc(now.name || T(KINDS[now.kind]?.[1]))}</b></p><button class="second" id="see">${L('See', '看看')}</button></div>` : ''}
    ${nt ? `<button class="letter" id="note">${S.safeSrc(nt.photo) ? `<img src="${S.safeSrc(nt.photo)}" alt="">` : art('card')}<span><small>${esc(nt.by || L('Your family', '家人'))} ${L('sent you something', '发来了')}</small><b>${esc(nt.text || L('A photo for you', '一张照片'))}</b></span></button>` : ''}
    <button class="ticket" id="start"><span class="cover">${cover(trip, s.who)}</span><span class="tk"><small>${n ? L('Another cup?', '再来一杯？') : L('With your tea today', '今天喝茶，陪你')}</small><b>${esc(T(TRIPS[trip].name))}</b><span class="go">${L('Start', '开始')} ${icon('next')}</span></span></button>
    <div class="ways"><button id="swap">${art('trip')}<span>${L('Another journey', '换个地方')}</span></button>${boardsOn().length ? `<button id="d-board">${art('board')}<span>${L('Play chess', '下棋')}</span></button>` : ''}</div>
    <nav class="doors"><button id="d-plan">${art('list')}${L("Today's list", '今天的事')}${left ? `<i>${left}</i>` : ''}</button><button id="d-album">${art('card')}${L('My postcards', '我的明信片')}${cards ? `<i class="q">${cards}</i>` : ''}</button><button id="d-call">${art('phone')}${L('Call family', '打给家人')}</button></nav>
    <footer><p>${s.who === 'me' ? '' : L('Your family can see how your tea time goes.', '家人看得到你喝茶时间的情况。')}</p><button class="tiny" id="fam">${s.who === 'me' ? L('My record and settings: press and hold', '记录和设置：请长按') : L('Family: press and hold', '家人：请长按')}</button></footer></div></div>`;
  $('#lang').onclick = () => { setLang(lang() === 'zh' ? 'en' : 'zh'); draw(); };
  if (nt) $('#note').onclick = () => openNote(nt);
  $('.cat', host).onclick = () => { wake(); sfx('meow'); const b = $('.meow', host), says = [L('Meow. You look well today.', '喵～今天气色真好。'), L('Meow. Is it tea time?', '喵～该喝茶了吧？'), L('Purr… stay a while.', '呼噜……多坐一会儿。'), L('Meow. I like it here.', '喵～这里真舒服。')]; b.textContent = says[Math.floor(Math.random() * says.length)]; b.hidden = false; clearTimeout(home.t); home.t = setTimeout(() => { b.hidden = true; }, 3500); };
  $('#start').onclick = () => begin(trip); $('#swap').onclick = () => show('trips'); if ($('#d-board')) $('#d-board').onclick = () => show('boards'); $('#d-plan').onclick = () => show('plan'); $('#d-album').onclick = () => show('album'); $('#d-call').onclick = () => show('call'); if (now) $('#see').onclick = () => show('plan');
  let t; const f = $('#fam'), open = () => { location.hash = 'family-today'; };
  f.onpointerdown = () => { t = setTimeout(open, 1500); }; f.onpointerup = f.onpointerleave = f.onpointercancel = () => clearTimeout(t); f.oncontextmenu = e => e.preventDefault(); f.onclick = e => { if (e.detail === 0) open(); };
}

// A photo or a few words from the family, large and read aloud, with one way to answer: a heart.
function openNote(n) {
  const o = document.createElement('div'), src = S.safeSrc(n.photo), who = n.by || L('Your family', '家人'); wake(); o.className = 'look'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', who);
  o.innerHTML = `<div>${src ? `<img class="big4" src="${src}" alt="">` : ''}<p class="says"><b>${esc(who)}</b>${esc(n.text || '')}</p>${n.heart ? '' : `<button class="main" id="heart">${icon('heart')} ${L('Send a heart back', '回一颗爱心')}</button>`}<button class="second" id="shut">${n.heart ? L('Put it back', '放回去') : L('Later', '等一下')}</button></div>`;
  host.append(o); speak(`${who}${L(' says: ', '说：')}${n.text || L('Here is a photo for you.', '给你看一张照片。')}`); const close = () => { hush(); o.remove(); }; $('#shut').onclick = close;
  if ($('#heart')) { $('#heart').onclick = () => { const { id, ...x } = S.list('notes').find(y => y.id === n.id) || n; sfx('card'); S.put('notes/' + n.id, { ...x, heart: Date.now() }); close(); }; $('#heart').focus({ preventScroll: true }); }
}
function trips() {
  const s = S.settings(), been = new Set(postcards(S.sessions()).map(c => c.trip));
  const ok = tripsFor(s), tile = k => `<button data-k="${k}"><span class="cover">${cover(k, s.who)}</span><b>${esc(T(TRIPS[k].name))}</b>${been.has(k) ? `<small class="been">${icon('check')}</small>` : ''}</button>`;
  page(L('Where shall we go today?', '今天想去哪里？'), '', PLACES.map(([n, ks]) => `<section class="area"><h2>${esc(T(n))}</h2><div class="tours two">${ks.filter(k => ok.includes(k)).map(tile).join('')}</div></section>`).join(''), 'trip');
  $$('[data-k]').forEach(b => b.onclick = () => begin(b.dataset.k));
}

// ---- chess and 象棋 with the cat ----
const boardsOn = () => Object.keys(BOARDS).filter(k => !S.settings().off.includes(k));
let boardLv = 1;
function boards() {
  page(L('A game with the cat', '跟猫咪下棋'), L('No hurry. You can always take a move back.', '不着急，走错了可以悔棋。'), `<div class="seg big5" role="group" aria-label="${L('Level', '难度')}">${LEVELS().map(([v, t]) => `<button data-lv="${v}" aria-pressed="${boardLv === v}">${t}</button>`).join('')}</div>
    <div class="tables">${boardsOn().map(k => { const g = load(k); return `<article>${boardPic(k)}<div><h2>${BOARDS[k]()}</h2>${g ? `<button class="main" data-go="${k}">${L('Carry on', '接着下')} ${icon('next')}</button><button class="second" data-new="${k}">${L('New game', '新的一盘')}</button>` : `<button class="main" data-new="${k}">${L('Play', '开始')} ${icon('next')}</button>`}</div></article>`; }).join('')}</div>${allowed() === 'off' ? '' : `<button class="withp" id="people"><span class="trio">${face('m', 'grandpa')}${face('f')}</span><span><b>${L('Play with a person', '跟真人下棋')}</b>${L('Family, friends, and a talking bar', '亲友对局，还能聊天')}</span>${icon('next')}</button>`}`, 'board');
  if ($('#people')) $('#people').onclick = () => {
    wake(); stopRing(); $('#over')?.remove(); shown = ''; let R = null;
    const note = (ms, kind, friend) => { if (!R || R.rec.items[0].g !== kind || Date.now() - R.rec.last > 30 * 60000) { R = recorder(); R.rec.items.push({ g: kind, id: kind, r: 'played', ms: 0, p: friend ? 'friend' : 'new' }); } R.rec.items[0].ms += ms; if (R.rec.last === R.rec.start || Date.now() - R.rec.last > 60000) { R.rec.last = Date.now(); R.save(); } };
    playing = () => {}; const end = openPeople(host, { note, dress: k => wear(host, k === 'xiangqi' ? 'teahouse' : k ? 'cook' : 'friend'), done: () => { R?.save(); playing = null; show('home'); } }); if (playing) playing = end;
  };
  $$('[data-lv]').forEach(b => b.onclick = () => { boardLv = +b.dataset.lv; $$('[data-lv]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  const go = (kind, fresh) => {
    wake(); stopRing(); $('#over')?.remove(); shown = ''; wear(host, kind === 'xiangqi' ? 'teahouse' : 'cook'); let R = null;
    // the family sees that a game was played, and for how long; never how well
    const note = ms => { if (!R || Date.now() - R.rec.last > 30 * 60000) { R = recorder(); R.rec.items.push({ g: kind, id: kind, r: 'played', ms: 0 }); } R.rec.items[0].ms += ms; const first = R.rec.last === R.rec.start; if (first || Date.now() - R.rec.last > 60000) { R.rec.last = Date.now(); R.save(); } };
    playing = playBoard(host, kind, { lv: boardLv, fresh, onMove: note, onEnd: () => { R?.save(); }, onQuit: () => { R?.save(); playing = null; show('home'); } }); enter(host);
  };
  $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, false)); $$('[data-new]').forEach(b => b.onclick = () => go(b.dataset.new, true));
}

// ---- today's list ----
function planPage() {
  const d = new Date(), tasks = tasksOn(S.list('tasks'), d), done = doneToday(), s = S.settings(), helper = esc(s.callName || L('your family', '家人')), kept = S.saved('done/' + day());
  page(L("Today's list", '今天的事'), tasks.length ? '' : L('Nothing on the list. Enjoy your day.', '今天没有安排，好好享受吧。'), `${kept ? '' : `<p class="keep" role="alert">${L(`This phone could not save your tick. If you took your medicine, do not take it again. Please tell ${helper}.`, `手机没有记下来。药吃过了，就不要再吃。请告诉${helper}。`)}</p>`}<ul class="todo">${tasks.map(t => {
    const st = stateOf(t, done, d), med = t.kind === 'med';
    return `<li class="${st}">${art(t.kind)}<div><small>${esc(t.time)}</small><b>${esc(t.name || T(KINDS[t.kind]?.[1] || KINDS.other[1]))}</b>${st === 'done' ? `<em>${icon('check')} ${med ? L(`Taken at ${clock(done[t.id])}. Do not take it again.`, `${clock(done[t.id])} 已经吃了，不用再吃。`) : L(`Done at ${clock(done[t.id])}`, `${clock(done[t.id])} 做好了`)}</em>` : st === 'missed' && med ? `<em>${L(`The time has passed. Ask ${helper} before you take it.`, `时间过了，先问问${helper}再吃。`)}</em>` : st === 'later' ? `<em>${L('Later', '还没到时间')}</em>` : ''}</div>
    ${st === 'done' ? `<button class="ghost" data-undo="${t.id}" ${med ? 'data-med="1"' : ''}>${L('Undo', '撤回')}</button>` : st === 'now' || !med && st === 'missed' ? `<button class="main" data-do="${t.id}">${med ? L('I took it', '吃好了') : L('Done', '做好了')}</button>` : med && st === 'missed' ? `<button class="second" data-do="${t.id}">${L('I asked, and took it', '问过了，吃好了')}</button>` : early(t, done, d) ? `<button class="second" data-do="${t.id}">${med ? L('Already took it', '已经吃了') : L('Already done', '已经做好了')}</button>` : ''}</li>`; }).join('')}</ul>${tasks.length ? '' : `<div class="none">${cup(.8, true)}</div>`}${calls()}`, 'list');
  const set = (id, v) => { const x = { ...doneToday() }; if (v) x[id] = v; else delete x[id]; S.put('done/' + day(), x); };
  $$('[data-do]').forEach(b => b.onclick = () => { wake(); sfx('good'); set(b.dataset.do, Date.now()); }); $$('[data-undo]').forEach(b => b.onclick = () => { // for medicine, one stray tap must not lead to a second dose
    if (!b.dataset.med || b.dataset.sure === '1') return set(b.dataset.undo, 0);
    b.dataset.sure = '1'; b.textContent = L('Not taken? Tap again', '真的没吃？再按一次'); setTimeout(() => { b.dataset.sure = ''; b.textContent = L('Undo', '撤回'); }, 6000);
  });
}

// ---- the photo phonebook ----
function callPage() {
  const s = S.settings(), ps = S.people().filter(p => p.kind !== 'pet' && p.name && p.phone), first = s.callPhone && !ps.some(p => p.phone === s.callPhone);
  const tile = (name, tel, sub, photo) => `<a href="${esc(telHref(tel))}">${photo ? `<img src="${photo}" alt="">` : `<span class="init">${esc([...name][0] || '?')}</span>`}<b>${esc(name)}</b><small>${esc(sub)}</small><span class="num2">${icon('phone')} ${esc(tel)}</span></a>`;
  page(L('Who shall we call?', '想打给谁？'), ps.length || first ? L('Tap a face to call.', '按一下照片就能打。') : L('Your family can add numbers here.', '请家人把电话加进来。'), `<div class="book">${first ? tile(s.callName || L('Family', '家人'), s.callPhone, '', S.safeSrc(s.facePhoto)) : ''}${ps.map(p => tile(p.name, p.phone, T(RELATIONS[p.relation]), S.safeSrc(p.photo))).join('')}</div>${voice() ? `<button class="second hearme" id="hearme">${icon('sound')} ${L(`Hear a message from ${esc(s.callName || 'your family')}`, `听${esc(s.callName || '家人')}的留言`)}</button>` : ''}${s.emergency ? `<a class="call sos" href="${esc(telHref(s.emergency))}">${icon('phone')}<span>${L('Emergency', '紧急求助')}<small>${esc(s.emergency)}</small></span></a>` : ''}${ps.length || first ? '' : `<div class="none"><span class="trio">${face('f', 'grandma')}${face('m')}${face('f')}</span></div>`}`, 'phone');
  if ($('#hearme')) $('#hearme').onclick = () => { hush(); playVoice(); };
}

// ---- postcards: one for every journey finished ----
const card = c => `<span class="cover">${cover(c.trip, S.settings().who)}${postmark(new Date(c.at))}</span><span class="cap"><b>${esc(T(TRIPS[c.trip].name))}</b>${c.text ? `<span>${pics(esc(T(c.text)))}</span>` : ''}</span>`;
function album() {
  const cs = postcards(S.sessions()), got = new Set(cs.map(c => c.trip)), rest = tripsFor(S.settings()).filter(k => !got.has(k));
  const ns = S.list('notes').filter(n => n.text || n.photo).sort((a, b) => b.at - a.at).slice(0, 12);
  page(L('My postcards', '我的明信片'), cs.length ? L(`${cs.length} so far. Tap one to remember that day.`, `已经收到 ${cs.length} 张。按一张，回想那一天。`) : L('Every journey brings home a postcard.', '每次出门，都会带回一张明信片。'), `${ns.length ? `<h2>${L('From the family', '家人发来的')}</h2><div class="notes3">${ns.map((n, i) => `<button data-n="${i}">${S.safeSrc(n.photo) ? `<img src="${S.safeSrc(n.photo)}" alt="">` : art('card')}<b>${esc(n.text || n.by || L('A photo', '照片'))}</b></button>`).join('')}</div><h2>${L('From my journeys', '出门带回来的')}</h2>` : ''}<div class="cardsx">${cs.slice(0, 40).map((c, i) => `<button data-i="${i}" class="pc">${card(c)}</button>`).join('')}</div>${rest.length ? `<h2>${L('Not visited yet', '还没去过')}</h2><div class="tours few">${rest.map(k => `<button data-k="${k}"><span class="cover">${cover(k, S.settings().who)}</span><b>${esc(T(TRIPS[k].name))}</b></button>`).join('')}</div>` : ''}`, 'card');
  $$('[data-k]').forEach(b => b.onclick = () => begin(b.dataset.k));
  $$('[data-n]').forEach(b => b.onclick = () => openNote(ns[b.dataset.n]));
  $$('[data-i]').forEach(b => b.onclick = () => { const c = cs[b.dataset.i], o = document.createElement('div'), say = `${nice(c.at, { weekday: 'long', day: 'numeric', month: 'long' })}${L('. ', '，')}${T(TRIPS[c.trip].name)}${L('. ', '。')}${c.q ? `${T(c.q)} ${L('You said: ', '你说：')}${T(c.text)}` : ''}`;
    o.className = 'look'; o.setAttribute('role', 'dialog'); o.innerHTML = `<div><div class="pc big3">${card(c)}</div><p>${esc(nice(c.at, { weekday: 'long', day: 'numeric', month: 'long' }))}${c.q ? `<br>${esc(T(c.q))}` : ''}</p><button class="main" id="shut">${L('Put it back', '放回去')}</button></div>`; host.append(o); speak(say); $('#shut').onclick = () => { hush(); o.remove(); }; $('#shut').focus({ preventScroll: true }); });
}

// ---- playing ----
function recorder(trip = '') {
  const id = S.newId(), rec = { start: Date.now(), last: Date.now(), lang: lang(), trip, items: [] }, save = () => S.put('sessions/' + id, rec);
  return { id, rec, save, add(i) { rec.items.push(i); rec.last = Date.now(); save(); }, end() { rec.finished = true; save(); } };
}
const backHome = () => { playing = null; chosen = ''; show('home'); };
function begin(trip = tripNow()) {
  wake(); stopRing(); $('#over')?.remove(); shown = ''; wear(host, trip);
  const s = S.settings(), R = recorder(trip), rounds = buildSession({ trip, who: s.who, loves: s.loves, work: s.work, off: s.off, people: S.people(), videos: S.list('videos'), sessions: S.sessions(), lang: lang(), cur: s.cur, length: s.length });
  playing = play(host, rounds, { walker: face(WHO[s.who]?.g || 'n', s.who), onItem: R.add, onQuit: backHome, onEnd: () => { R.end(); ending(R); } });
}
function ending(R) {
  const s = S.settings(), text = L('The cup is full. Thank you for your company.', '茶满了，谢谢你陪我。'), c = postcards([{ ...R.rec, id: R.id }])[0]; view = 'end'; sfx('card');
  host.innerHTML = `<div class="page2 fin">${leaves()}<h1>${text}</h1><p class="lead">${L('A postcard for you.', '送你一张明信片。')}</p>${c ? `<div class="pc big3 drop">${card(c)}</div>` : ''}<h2>${L('How do you feel now?', '现在心情怎么样？')}</h2><div class="moods">${[3, 2, 1].map(k => `<button data-m="${k}" aria-pressed="false">${mood(k)}<span>${[L('Not so good', '不太好'), L('So-so', '一般'), L('Good', '很好')][k - 1]}</span></button>`).join('')}</div><p class="lead" id="said" hidden></p><button class="main huge" id="bye">${L('Done', '好')}</button></div>`;
  speak(`${text} ${L('How do you feel now?', '现在心情怎么样？')}`); scrollTo(0, 0);
  $$('[data-m]').forEach(b => b.onclick = () => { const k = +b.dataset.m; R.rec.mood = k; R.save(); sfx('good'); $$('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); const t = $('#said'); t.hidden = false; t.innerHTML = k === 1 ? `${L('Thank you for telling me. Would you like to talk to someone?', '谢谢你告诉我。想跟家人说说话吗？')}${calls()}` : k === 2 ? L('A rest and some tea will do good.', '歇一歇，喝口茶。') : L('Wonderful. See you at the next cup.', '太好了，下一杯见。'); speak(t.firstChild.textContent); });
  $('#bye').onclick = backHome;
}

// ---- reminders ----
function nudges() {
  if (!S.store.ready) return;
  const now = Date.now(), s = S.settings(); let n = S.get('app/nudge');
  const key = N.due(n, now, s, today().length > 0); if (key && !playing) { S.put('app/nudge', N.start(n, now, 'time', key)); return; }
  const m = N.tick(n, now, s, lastPlayed()); if (m !== n) { S.put('app/nudge', m); return; }
  if (document.visibilityState === 'hidden') return;          // nobody is looking: the phone's own notification rings instead
  const tk = x => `${day()}|${x.id}|${x.time}`, ts = playing ? [] : dueNow(S.list('tasks'), doneToday(), new Date()).filter(x => !told.has(tk(x)));
  if (ts.length) { ts.forEach(x => told.add(tk(x))); chime(); speak(`${L('It is time:', '时间到了：')} ${ts.map(x => x.name || T(KINDS[x.kind]?.[1] || KINDS.other[1])).join(L(', ', '，'))}`); }
  const mode = !playing && N.showing(n, now, s) ? `${n.id}-${n.step}-${n.snoozed || 0}-${lang()}` : ''; if (mode === shown || (playing && n?.step === 5 && n.status === 'active' && $('#over'))) return;
  if (!mode && n?.status === 'done' && $('#over.s5')) return;   // answered: the thank-you stays until it is tapped
  shown = mode; stopRing(); $('#over')?.remove(); if (mode) overlay(n, s);
}
function overlay(n, s) {
  const o = document.createElement('div'), msg = T(s.msg), src = S.safeSrc(s.facePhoto); o.id = 'over'; o.className = 'tea-side s' + n.step; o.style.zoom = s.size || 1; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', L('Reminder', '提醒'));
  const pic = src ? `<img src="${src}" alt="">` : n.step === 1 ? '' : cup(.8, true);
  if (n.step === 5) {
    o.innerHTML = `<div class="stay"><p class="lead">${L('Just one easy question, then you are free.', '只要一个简单的问题，答完就好。')}</p><div id="easy"></div><p>${L(`This screen closes by itself after ${s.stayMin} minutes.`, `${s.stayMin} 分钟后，这个画面会自己关掉。`)}</p>${calls()}${s.emergency ? `<a class="call sos" href="${esc(telHref(s.emergency))}">${icon('phone')}<span>${L('Emergency', '紧急求助')}<small>${esc(s.emergency)}</small></span></a>` : ''}</div>`;
    document.body.append(o); const R = recorder(); play($('#easy'), easyOne({ lang: lang() }), { bare: true, onItem: R.add, onEnd: () => { R.end(); $('#over')?.remove(); shown = ''; } }); return;
  }
  o.innerHTML = `<div class="card">${pic}<p class="msg">${esc(n.step === 4 ? L(`${s.callName || 'Your family'} will call you soon. Or shall we start now?`, `${s.callName || '家人'}等一下会打给你。要不要现在就开始？`) : msg)}</p><button class="main" id="yes">${L('OK, let us start', '好，开始吧')}</button><button class="ghost" id="later">${L('Later', '等一下')}</button>${n.step > 2 ? calls() : ''}</div>`;
  document.body.append(o); $('#yes').onclick = () => begin(); $('#later').onclick = () => { stopRing(); hush(); S.put('app/nudge', N.snooze(S.get('app/nudge'), Date.now())); };
  if (n.step === 3) startRing(); else chime(); if (n.step >= 2) setTimeout(() => shown && (voice() && n.step !== 4 ? (stopRing(), playVoice()) : speak(msg)), n.step === 3 ? 6000 : 1200);
}
