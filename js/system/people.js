// The screens for playing with a person: who I am, inviting, waiting, and the table with its talking bar.
import { $, $$, L, T, esc, icon, enter, cup } from './ui.js';
import * as O from './online.js';
import { BOARDS, playBoard } from './board.js';
import { share } from './phone.js';
import { sfx, speak, wake, hush } from './sound.js';
import { pics } from '../content/picture.js';
import { NAMES, FACES, WORDS, EMOJI, RISKY } from '../content/people.js';
import { LOVES } from '../content/who.js';

const facePic = a => `<span class="who3">${pics(FACES[a] || FACES[0])}</span>`;
const nameOf = c => c?.name || T(NAMES[c?.n]) || L('A tea friend', '茶友');
const likes = l => (Array.isArray(l) ? l : String(l || '').split(',')).filter(k => LOVES[k]);
const card = (c, more = '') => `<div class="idcard">${facePic(c.a)}<div><b>${esc(nameOf(c))}</b>${likes(c.l).length ? `<span>${likes(c.l).map(k => `${pics(LOVES[k][0])} ${esc(T(LOVES[k][1]))}`).join(' · ')}</span>` : ''}<span>${L(c.g === 1 ? '1 game played' : `${c.g || 0} games played`, `下过 ${c.g || 0} 盘棋`)}</span></div>${more}</div>`;

// Opens the screens inside `host`. note(ms, friend) records play for the family. Returns a way to stop everything.
export function openPeople(host, { done, note, dress }) {
  let stop = () => {}, dead = false, kind = O.unfinished()?.kind || 'xiangqi', idle;
  const live = () => { clearTimeout(idle); idle = setTimeout(() => { if (!dead) leave(); }, 5 * 60000); }; // reminders wait while this is open, so it never stays open by itself
  const leave = () => { dead = true; clearTimeout(idle); stop(); hush(); done(); };
  const page = (title, sub, body, back = menu) => {
    stop(); stop = () => {}; dress(''); live();
    host.innerHTML = `<div class="page2"><div class="hd"><header class="bar"><button class="pill" id="home">${icon('back')}<span>${back === leave ? L('Home', '回主页') : L('Back', '返回')}</span></button></header><div class="ttl"><div><h1>${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</div></div></div><div class="bd">${body}</div></div>`;
    $('#home', host).onclick = back; scrollTo(0, 0); enter(host);
  };
  const trouble = e => e?.why === 'offline' ? L('No connection right now. Please try again in a while.', '现在没有网络，等一下再试试。') : L('That did not work. Please try again.', '没有成功，请再试一次。');

  function menu() {
    if (dead) return; const m = O.me(); if (m.n < 0) return profile(true); const g = O.unfinished(), all = O.allowed() === 'all';
    page(L('Play with a person', '跟真人下棋'), '', `<button class="mine" id="edit">${card(m, `<i>${icon('gear')}</i>`)}</button>
      ${g ? `<section class="again2"><b>${L(`Your ${BOARDS[g.kind]()} game is waiting.`, `你有一盘${BOARDS[g.kind]()}还没下完。`)}</b><button class="main" id="on">${L('Carry on', '接着下')} ${icon('next')}</button><button class="ghost" id="drop">${L('Give up this game', '不下了')}</button></section>` : `
      <div class="seg big5" role="group">${Object.keys(BOARDS).map(k => `<button data-k="${k}" aria-pressed="${kind === k}">${BOARDS[k]()}</button>`).join('')}</div>
      <button class="main big6" id="invite">${icon('people')} ${L('Invite a friend', '邀请亲友')}</button><button class="second big6" id="code">${L('I have a code', '我有号码')}</button>
      ${all ? `<button class="second big6" id="find">${icon('heart')} ${L('Find someone to play', '找一位茶友')}</button><p class="small2">${L('With someone new, you can send ready-made words and pictures. No typing, so nobody can ask for your details.', '跟新朋友下棋，可以发现成的话和图画，不能打字，这样没人能套你的资料。')}</p>` : ''}`}`, leave);
    $('#edit', host).onclick = () => profile(); $$('[data-k]', host).forEach(b => b.onclick = () => { kind = b.dataset.k; $$('[data-k]', host).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    if (g) { $('#on', host).onclick = () => table(g); $('#drop', host).onclick = async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = L('Sure? Tap again', '真的吗？再按一次'); return; } b.disabled = true; O.endGame(); O.db(`rooms/${g.id}/bye/${O.uid()}`, 'PUT', 2).catch(() => {}); menu(); }; return; }
    $('#invite', host).onclick = invite; $('#code', host).onclick = () => typeCode(); if (all) $('#find', host).onclick = find;
  }

  function profile(first) {
    const m = O.me(); let n = m.n < 0 ? Math.floor(Math.random() * NAMES.length) : m.n, a = m.n < 0 ? Math.floor(Math.random() * FACES.length) : m.a, l = likes(m.l);
    page(first ? L('Who are you today?', '先挑一个样子') : L('My card', '我的名片'), L('This is what other players see. No real name, no photo.', '别人看到的就是这些。没有真名，也没有照片。'), `<div id="prev"></div>
      <h2>${L('A picture', '图案')}</h2><div class="faces">${FACES.map((_, i) => `<button data-a="${i}" aria-label="${i + 1}">${facePic(i)}</button>`).join('')}</div>
      <h2>${L('A tea name', '茶名')}</h2><div class="names3">${NAMES.map((x, i) => `<button data-n="${i}">${esc(T(x))}</button>`).join('')}</div>
      <h2>${L('What I like (up to 3)', '我喜欢（最多三样）')}</h2><div class="names3">${Object.entries(LOVES).map(([k, [p, t]]) => `<button data-l="${k}">${pics(p)} ${esc(T(t))}</button>`).join('')}</div>
      <h2>${L('A name only invited friends see', '只给邀请来的亲友看的名字')}</h2><div class="names"><label for="fname"><span class="vh">${L('Name', '名字')}</span><input id="fname" maxlength="16" value="${esc(m.name)}" placeholder="${L('Leave empty for none', '可以不填')}"></label></div>
      <button class="main big6" id="keep">${L('That is me', '就是我')} ${icon('check')}</button>`, first ? leave : menu);
    const draw = () => { $('#prev', host).innerHTML = card({ ...m, n, a, l, name: '' }); $$('[data-a]', host).forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === a)); $$('[data-n]', host).forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); $$('[data-l]', host).forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.l))); };
    $$('[data-a]', host).forEach(b => b.onclick = () => { a = +b.dataset.a; sfx('tick'); draw(); }); $$('[data-n]', host).forEach(b => b.onclick = () => { n = +b.dataset.n; sfx('tick'); draw(); });
    $$('[data-l]', host).forEach(b => b.onclick = () => { const k = b.dataset.l; l = l.includes(k) ? l.filter(x => x !== k) : [...l, k].slice(-3); draw(); });
    $('#keep', host).onclick = () => { O.saveMe({ n, a, l, name: $('#fname', host).value.trim() }); menu(); }; draw();
  }

  const waiting = (title, body, off) => { page(title, '', `<div class="waitbox"><div class="cupbox">${cup(.8, true)}</div>${body}<p id="wmsg" role="status"></p></div>`, () => { stop(); stop = () => {}; menu(); }); stop = off; };
  const late = f => { const t = setTimeout(f, 10 * 60000); return () => clearTimeout(t); };
  async function invite() {
    let quit = false, off = () => {}; waiting(L('Making a table…', '正在摆棋盘……'), '', () => { quit = true; });
    try {
      const { code, g } = await O.openTable(kind); if (quit) return void O.db('rooms/' + g.id, 'DELETE').catch(() => {}); const shown = `${code.slice(0, 4)} ${code.slice(4)}`;
      waiting(L('Give this code to your friend', '把这个号码给亲友'), `<div class="codebox"><b>${shown}</b></div><button class="main big6" id="send">${icon('share')} ${L('Send the code', '发送号码')}</button><p class="lead">${L('They open Tea time, choose "Play with a person", then "I have a code". The game starts by itself.', '请对方打开喝茶时间，选"跟真人下棋"，再按"我有号码"。对方一进来就开始。')}</p>`, () => off());
      const end = late(() => { off(); menu(); }), w = O.waitFor(g, x => { end(); if (!dead) { stop = () => {}; sfx('good'); table(x); } }, () => menu()); off = () => { end(); w(true); }; live();
      const url = /^https?:$/.test(location.protocol) && !self.AndroidApp ? ` ${location.origin}${location.pathname}` : '', text = L(`Play ${BOARDS[kind]()} with me in Tea time! Code: ${shown}`, `来喝茶时间跟我下${BOARDS[kind]()}！号码：${shown}`) + url;
      $('#send', host).onclick = async () => { if (navigator.share && !self.AndroidApp) { try { await navigator.share({ text }); } catch { /* closed */ } return; } const r = await share(text); if (r === 'copied') $('#wmsg', host).textContent = L('Copied. Paste it into a chat.', '复制好了，贴到聊天里就行。'); };
    } catch (e) { if (!quit && !dead) { menu(); say(trouble(e)); } }
  }
  function say(t) { const p = document.createElement('p'); p.className = 'keep'; p.setAttribute('role', 'alert'); p.textContent = t; $('.bd', host)?.prepend(p); }
  function typeCode(val = '', msg = '') {
    page(L('Type the code', '输入号码'), L('8 letters and numbers from your friend.', '亲友给你的 8 位字母和数字。'), `<div class="names"><label for="jcode"><span class="vh">${L('Code', '号码')}</span><input id="jcode" value="${esc(val)}" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false"></label></div><p id="wmsg" role="alert">${msg}</p><button class="main big6" id="jgo">${L('Sit down', '坐下来')} ${icon('next')}</button>`);
    const go = async () => { const v = $('#jcode', host).value, b = $('#jgo', host); b.disabled = true; $('#wmsg', host).textContent = L('Looking for the table…', '正在找棋盘……'); try { const g = await O.sitDown(v); if (dead || !b.isConnected) return; if (g) return table(g); typeCode(v, L('No table with that code. Please check it, or ask for a new one.', '找不到这个号码。请核对一下，或请对方再给一个。')); } catch (e) { if (b.isConnected) typeCode(v, trouble(e)); } };
    $('#jgo', host).onclick = go; $('#jcode', host).onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function find() {
    let off = () => {}; waiting(L('Looking for a tea friend…', '正在找茶友……'), `<p class="lead">${L('The table is set. This can take a while when few people are here.', '棋盘摆好了。人少的时候，要等一会儿。')}</p>`, () => off());
    const end = late(() => { off(); menu(); say(L('Nobody was free just now. Play with the cat meanwhile?', '现在没有人有空。先跟猫咪下一盘？')); }), q = O.findSomeone(kind, g => { end(); if (!dead) { stop = () => {}; sfx('good'); table(g); } }, e => { end(); if (!dead) { menu(); say(trouble(e)); } }); off = () => { end(); q(); }; live();
  }

  // ---- the table: the board, and the talking bar under it ----
  function table(g) {
    stop(); clearTimeout(idle); let game = null, other = {}, finished = false, counted = false; dress(g.kind);
    host.innerHTML = `<div class="page2"><div class="hd"><header class="bar"><button class="pill" id="home">${icon('back')}<span>${L('Back', '返回')}</span></button></header></div><div class="bd"><p class="lead">${L('Coming to the table…', '正在坐下来……')}</p></div></div>`; $('#home', host).onclick = () => { stop(); stop = () => {}; menu(); };
    const seat = O.sitAt(g, {
      start(moves, o) {
        other = o; wake();
        game = playBoard(host, g.kind, { onMove: ms => note(ms, g.kind, seat.friend), onEnd: r => { finished = true; seat.finished(); if (!counted) { counted = true; const m = O.me(); O.saveMe({ g: m.g + 1, w: m.w + (r > 0 ? 1 : 0) }); O.sendMe().catch(() => {}); } const a = $('#resign', host); if (a) a.hidden = true; }, onQuit: () => { stop(); stop = () => {}; if (finished) menu(); else leave(); },
          rival: { me: g.side, name: nameOf(other), pic: facePic(other.a), start: moves, send: (m, n) => seat.play(m, n) } });
        bar(); enter(host); $('#whois', host).onclick = about;
      },
      named(name) { other.name = name; game?.named(name); },
      move(m, n) { if (game && !game.got(m, n)) $('#line', host).textContent = L('The two boards do not match. Please stop here and carry on again.', '两边的棋盘对不上，请先退出，再接着下。'); },
      said(x) { if (!$('#said', host)) return setTimeout(() => this.said(x), 100); hear(x); },
      away(a) { if ($('#line', host)) $('#line', host).textContent = a ? L(`${nameOf(other)} has been quiet for a while. You can wait, or stop here and carry on later.`, `${nameOf(other)}好一会儿没动静了。可以等等，也可以先退出，下次再接着下。`) : ''; },
      lost(l) { host.classList.toggle('nolink', l); if ($('#line', host) && !finished) $('#line', host).textContent = l ? L('The connection is slow. Trying again…', '网络有点慢，正在重试……') : ''; },
      bye(how) { finished = true; game?.over(how === 2 ? 1 : 0, how === 2 ? L(`${nameOf(other)} gave you this game. You win!`, `${nameOf(other)}认输了，你赢了！`) : L(`${nameOf(other)} had to go. Thank you for playing.`, `${nameOf(other)}有事先走了，谢谢你陪着下棋。`)); },
      gone() { O.endGame(); if (game) { finished = true; game.over(0, L('The table has been cleared. Thank you for playing.', '棋盘收起来了，谢谢你陪着下棋。')); } else { menu(); say(L('That game is over.', '那盘棋已经结束了。')); } },
    });
    stop = () => { game?.(); seat.leave(finished); $('.look')?.remove(); host.classList.remove('nolink'); };

    function bar() {
      const d = document.createElement('div'); d.className = 'talk'; d.innerHTML = `<p id="line" role="status"></p><div id="said" role="log" aria-live="polite"></div><p id="risk" role="alert"></p>
        ${seat.friend ? `<form id="chat"><label class="vh" for="msg">${L('Message', '留言')}</label><input id="msg" maxlength="120" autocomplete="off" placeholder="${L('Say something…', '说点什么……')}"><button class="main" aria-label="${L('Send', '发送')}">${icon('next')}</button></form>` : ''}
        <div class="quick">${EMOJI.map((e, i) => `<button data-e="${i}" aria-label="${e}">${pics(e)}</button>`).join('')}</div>
        <div class="words">${WORDS.map((w, i) => `<button data-w="${i}">${esc(T(w))}</button>`).join('')}</div>
        <button class="ghost" id="resign">${L('Give up this game', '认输')}</button>`;
      $('.game2', host).append(d);
      const fail = () => { $('#line', host).textContent = L('That was not sent. Please try again.', '没有发出去，请再试一次。'); };
      let at = 0; const calm = () => { if (Date.now() - at < 900) return false; at = Date.now(); return true; };
      $$('[data-e]', d).forEach(b => b.onclick = () => { wake(); if (calm()) seat.pic(+b.dataset.e).catch(fail); }); $$('[data-w]', d).forEach(b => b.onclick = () => { wake(); if (calm()) seat.word(+b.dataset.w).catch(fail); });
      if ($('#chat', d)) $('#chat', d).onsubmit = e => { e.preventDefault(); const i = $('#msg', d), t = i.value.trim(); if (!t) return; if (RISKY.test(t)) careful(); seat.text(t).then(ok => { if (ok) i.value = ''; }).catch(fail); };
      const r = $('#resign', d); r.onclick = () => { if (!r.dataset.sure) { r.dataset.sure = '1'; r.textContent = L('Sure? Tap again', '真的吗？再按一次'); setTimeout(() => { r.removeAttribute('data-sure'); r.textContent = L('Give up this game', '认输'); }, 5000); return; } seat.resign().catch(() => {}); finished = true; game.over(-1, L(`You gave this one to ${nameOf(other)}. A good game!`, `这盘让给${nameOf(other)}了。下得很精彩！`)); };
    }
    const careful = () => { $('#risk', host).textContent = L('Careful: never send money, passwords or codes to anyone here. If someone asks, stop and call your family.', '小心：在这里不要给任何人转钱、密码或验证码。有人要的话，先停下来，打电话问家人。'); };
    function hear(x) {
      const b = $('#said', host), p = document.createElement('p'), t = x.word !== undefined ? T(WORDS[x.word]) : x.text; p.className = x.mine ? 'me' : 'you';
      if (x.pic !== undefined) { if (!EMOJI[x.pic]) return; p.classList.add('pic'); p.innerHTML = pics(EMOJI[x.pic]); if (!x.old) burst(EMOJI[x.pic], x.mine); } else { if (!t) return; p.innerHTML = pics(esc(t)); }
      b.append(p); while (b.children.length > 60) b.firstChild.remove(); b.scrollTop = 1e6;
      if (!x.mine && !x.old) { sfx('tick'); if (t) speak(t); } if (!x.mine && x.text && RISKY.test(x.text)) careful();
    }
    function burst(e, mine) { const i = document.createElement('i'); i.className = 'burst ' + (mine ? 'me' : 'you'); i.innerHTML = pics(e); $('#board', host)?.append(i); setTimeout(() => i.remove(), 1700); }
    // the other player's card
    function about() {
      const o = document.createElement('div'); o.className = 'look'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', nameOf(other)); const since = other.s ? new Date(other.s).toLocaleDateString(L('en-GB', 'zh-CN'), { month: 'long', year: 'numeric' }) : '';
      o.innerHTML = `<div class="who4">${facePic(other.a)}<h2>${esc(nameOf(other))}</h2>${other.name && NAMES[other.n] ? `<p>${esc(T(NAMES[other.n]))}</p>` : ''}
        <dl><div><dt>${L('Games', '下过')}</dt><dd>${other.g || 0}</dd></div><div><dt>${L('Won', '赢过')}</dt><dd>${other.w || 0}</dd></div></dl>
        ${likes(other.l).length ? `<p class="lk">${L('Likes', '喜欢')}: ${likes(other.l).map(k => `<span>${pics(LOVES[k][0])} ${esc(T(LOVES[k][1]))}</span>`).join('')}</p>` : ''}${since ? `<p>${L(`Here since ${since}`, `${since}来到这里`)}</p>` : ''}
        ${seat.friend ? `<p class="small2">${L('You came here with a code, so this should be someone you know.', '你们是用号码坐到一起的，应该是认识的人。')}</p>` : ''}<button class="main" id="shut">${L('Back to the game', '回去下棋')}</button><button class="ghost" id="bad">${L('Something is wrong with this player', '这个人有问题')}</button></div>`;
      host.append(o); $('#shut', o).onclick = () => o.remove(); $('#shut', o).focus({ preventScroll: true });
      $('#bad', o).onclick = () => {
        $('.who4', o).innerHTML = `<h2>${L('What happened?', '怎么了？')}</h2><p>${L('The game will stop, and you will not meet this player again.', '这盘棋会停下来，以后也不会再遇到这个人。')}</p>${[['rude', L('Was rude', '说话不好听')], ['money', L('Asked for money or details', '要钱或要资料')], ['other', L('Something else', '其他')]].map(([k, t]) => `<button class="second" data-why="${k}">${t}</button>`).join('')}<button class="main" id="shut">${L('Never mind', '没事了')}</button>`;
        $('#shut', o).onclick = () => o.remove(); $$('[data-why]', o).forEach(b => b.onclick = () => { seat.report(other.id, b.dataset.why).catch(() => {}); o.remove(); finished = true; seat.finished(); stop(); stop = () => {}; menu(); say(L('Thank you for telling us. You will not meet this player again.', '谢谢你告诉我们。以后不会再遇到这个人。')); });
      };
    }
  }
  menu(); return () => { dead = true; clearTimeout(idle); stop(); hush(); };
}
