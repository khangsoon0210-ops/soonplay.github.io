// Draws one sitting, round by round. Rules: never say "wrong", always offer help, he moves on when he is ready.
import { $, $$, esc, L, T, icon, cup } from './ui.js';
import { speak, hush } from './sound.js';
import { videoUrl, safeSrc } from './store.js';

const YES = () => { const a = [L("That's it.", '对了。'), L('Yes, well spotted.', '看得真准。'), L('Exactly.', '没错。'), L('Very good.', '很好。')]; return a[Math.floor(Math.random() * a.length)]; };
export function play(host, rounds, { onItem, onEnd, onQuit, bare }) {
  let dead = false, clean = () => {};
  const quit = () => { dead = true; clean(); hush(); };
  const read = r => [r.big && T(r.big), T(r.ask)].filter(Boolean).join(' ');
  const frame = (i, r) => {
    host.innerHTML = `${bare ? '' : `<header class="bar"><button class="ghost" id="quit">${icon('close')}<span>${L('Stop here', '先到这里')}</span></button>
      <div class="sips" role="img" aria-label="${L(`${i + 1} of ${rounds.length}`, `第 ${i + 1} 题，共 ${rounds.length} 题`)}">${rounds.map((_, j) => `<i class="${j < i ? 'full' : j === i ? 'now' : ''}"></i>`).join('')}</div></header>`}
      <section class="round k-${r.kind}"><div class="say"><button class="ghost" id="again">${icon('sound')}<span>${L('Read it to me', '念给我听')}</span></button></div>
      <div id="stage"></div><div id="work" aria-live="polite"></div></section>`;
    if (!bare) $('#quit').onclick = () => { quit(); onQuit(); };
    $('#again').onclick = () => speak(read(r), true); scrollTo(0, 0);
  };
  const picture = r => {
    const src = safeSrc(r.photo);
    return `${src ? `<img class="photo" src="${src}" alt="">` : ''}${r.pic ? `<div class="pic">${r.pic}</div>` : ''}${r.big ? `<p class="big">${esc(T(r.big))}</p>` : ''}`;
  };
  // the calm "you did it" panel; resolves when he taps Next
  const finish = (el, r, res, label) => new Promise(ok => {
    const yes = res === 'skip' ? L('No problem.', '没关系。') : res === 'together' ? L('We did it together.', '我们一起做到了。') : r.kind === 'opinion' ? '' : YES(), txt = res === 'skip' ? '' : T(r.done).replace(/^(Yes, |对，)/, '').replace(/^./, c => c.toUpperCase());
    el.innerHTML = `<div class="done">${res === 'skip' ? '' : `<span class="tick">${icon('check')}</span>`}<p><b>${esc(yes)}</b> ${esc(txt)}</p><button class="main" id="next">${label || L('Next', '下一个')} ${icon('next')}</button></div>`;
    speak(`${yes} ${txt}`); $('#next').onclick = () => ok(); $('#next').focus({ preventScroll: true }); $('#next').scrollIntoView({ block: 'nearest' });
  });
  const foot = bare ? `<div class="foot"><button class="ghost" id="hint">${L('Give me a hint', '给我一点提示')}</button></div>` : `<div class="foot"><button class="ghost" id="hint">${L('Give me a hint', '给我一点提示')}</button><button class="ghost" id="skip">${L('Skip this one', '跳过这题')}</button></div>`;

  // Any question with answers to tap. `replay` shows the clip again when he needs help.
  const choose = (el, r, replay) => new Promise(ok => {
    let miss = 0, helped = false; const free = r.kind === 'opinion', pics = r.options.some(o => o.svg || o.pic);
    el.innerHTML = `<h2>${esc(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="opts ${pics ? 'pics' : ''} n${r.options.length}">${r.options.map((o, i) =>
      `<button data-i="${i}" ${o.label ? `aria-label="${o.label}"` : ''}>${o.svg || ''}${o.pic ? `<span class="pic">${o.pic}</span>` : ''}${o.color ? `<span class="dot" style="background:${o.color}"></span>` : ''}${T(o.t) ? `<span>${esc(T(o.t))}</span>` : ''}</button>`).join('')}</div>${free ? '' : foot}`;
    const help = async t => { helped = true; const h = $('#help', el); h.hidden = false; h.textContent = t; if (replay && miss < 2) { await speak(t); await replay(); } else speak(t); };
    if (!free) { $('#hint', el).onclick = () => help(T(r.hint)); if (!bare) $('#skip', el).onclick = () => ok({ r: 'skip' }); }
    $$('.opts button', el).forEach(b => b.onclick = () => {
      const o = r.options[b.dataset.i];
      if (free) return ok({ r: 'shared', text: o.t });
      if (o.ok) return ok({ r: miss >= 2 ? 'together' : miss || helped ? 'hint' : 'first' });
      b.disabled = true; miss++;
      if (miss === 1) help(`${L('Take your time.', '慢慢来。')} ${T(r.hint)}`);
      else { $$('.opts button', el)[r.options.findIndex(x => x.ok)].classList.add('glow'); help(L("Let's do this one together. Tap the glowing one.", '我们一起来，按发亮的那个。')); }
    });
  });

  const kinds = {
    choice: async (r, s, w) => { s.innerHTML = picture(r); speak(read(r)); return choose(w, r); },
    opinion: async (r, s, w) => { speak(T(r.ask)); return choose(w, r); },
    note: (r, s, w) => new Promise(ok => {
      s.innerHTML = `<div class="note"><b>${esc(T(r.from))}</b><p>${esc(T(r.note))}</p></div>`; w.innerHTML = `<h2>${esc(T(r.ask))}</h2><button class="main" id="ok">${L("I've read it", '我看完了')} ${icon('next')}</button>`;
      speak(`${T(r.ask)} ${T(r.note)}`); $('#ok').onclick = () => ok({ r: 'read', silent: true });
    }),
    order: (r, s, w) => new Promise(ok => {
      let n = 0, miss = 0, helped = false; s.innerHTML = picture(r); speak(read(r));
      w.innerHTML = `<h2>${esc(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="opts steps">${r.cards.map(c => `<button data-n="${c.n}"><span class="pic">${c.pic}</span><span>${esc(T(c.t))}</span><b></b></button>`).join('')}</div>${foot}`;
      const glow = () => $(`[data-n="${n}"]`, w)?.classList.add('glow'), help = t => { helped = true; $('#help').hidden = false; $('#help').textContent = t; speak(t); };
      $('#hint').onclick = () => { help(T(r.hint)); if (miss) glow(); }; $('#skip').onclick = () => ok({ r: 'skip' });
      $$('.steps button', w).forEach(b => b.onclick = () => {
        if (+b.dataset.n === n) { b.disabled = true; b.classList.remove('glow'); b.classList.add('set'); $('b', b).textContent = ++n; if (n === r.steps.length) ok({ r: miss > 2 ? 'together' : miss || helped ? 'hint' : 'first' }); else if (miss > 2) glow(); }
        else { miss++; help(miss > 1 ? L('This one comes next. Tap the glowing one.', '接下来是这个，按发亮的。') : L('Something comes before that one.', '在那之前，还有一步。')); if (miss > 1) glow(); }
      });
    }),
    pay: (r, s, w) => new Promise(ok => {
      let tray = [], miss = 0, helped = false; s.innerHTML = picture(r); speak(read(r)); const cur = T(r.done).split(r.price)[0];
      w.innerHTML = `<h2>${esc(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="tray" id="tray"></div><div class="notes">${r.notes.map(n => `<button class="money m${n}" data-v="${n}">${esc(cur)}${n}</button>`).join('')}</div><button class="main" id="give">${L('Pay', '付钱')}</button>${foot}`;
      const sum = () => tray.reduce((a, b) => a + b, 0), help = t => { helped = true; $('#help').hidden = false; $('#help').textContent = t; speak(t); };
      const paint = () => { $('#tray').innerHTML = tray.length ? tray.map((v, i) => `<button class="money m${v}" data-i="${i}" aria-label="${L('Take back', '拿回')} ${v}">${esc(cur)}${v}</button>`).join('') + `<b class="sum">= ${esc(cur)}${sum()}</b>` : `<span>${L('Tap the money below', '按下面的钱')}</span>`; $$('#tray button').forEach(b => b.onclick = () => { tray.splice(b.dataset.i, 1); paint(); }); };
      paint(); $$('.notes button', w).forEach(b => b.onclick = () => { if (tray.length < 14) { tray.push(+b.dataset.v); paint(); } });
      $('#hint').onclick = () => help(T(r.hint)); $('#skip').onclick = () => ok({ r: 'skip' });
      $('#give').onclick = () => { const d = r.price - sum(); if (!d) return ok({ r: miss > 2 ? 'together' : miss || helped ? 'hint' : 'first' }); miss++; help(d > 0 ? (miss > 1 ? L(`${cur}${d} more to go.`, `还差 ${cur}${d}。`) : L('A little more is needed.', '还差一点。')) : L('That is a bit too much. Tap a note on the tray to take it back.', '多了一点。按盘子里的钱，可以拿回来。')); };
    }),
    dial: (r, s, w) => new Promise(ok => {
      let n = r.given, miss = 0, helped = false; const d = r.digits; s.innerHTML = picture(r) + (r.peek ? `<p class="big num">${d}</p>` : ''); speak(T(r.ask));
      w.innerHTML = `<h2>${esc(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="digits">${[...d].map(() => '<i></i>').join('')}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>${foot}`;
      const paint = () => $$('.digits i', w).forEach((e, i) => { e.textContent = i < n ? d[i] : ''; e.className = i === n ? 'now' : ''; }), glow = () => { $$('.pad .glow', w).forEach(b => b.classList.remove('glow')); $(`[data-k="${d[n]}"]`, w)?.classList.add('glow'); };
      const help = () => { helped = true; $('#help').hidden = false; $('#help').textContent = T(r.hint); speak(T(r.hint)); glow(); };
      paint(); $('#hint').onclick = help; $('#skip').onclick = () => ok({ r: 'skip' });
      $$('.pad button', w).forEach(b => b.onclick = () => { if (b.dataset.k === d[n]) { n++; $$('.glow', w).forEach(x => x.classList.remove('glow')); paint(); if (n === d.length) ok({ r: miss > 3 ? 'together' : miss || helped ? 'hint' : 'first' }); } else { miss++; help(); } });
    }),
  };

  // A story that plays, stops, asks, and carries on.
  async function watch(r, s, w, emit) {
    s.innerHTML = `<div class="tv"><div id="film"></div><div class="veil" id="veil" hidden><b>${L('Paused', '停一下')}</b></div></div>`;
    const film = $('#film'), veil = $('#veil'); let at = 0, vid, raf;
    if (r.source === 'video') {
      vid = document.createElement('video'); vid.playsInline = true; vid.preload = 'auto'; const src = safeSrc(r.src);
      const good = src && await new Promise(async ok => { vid.onloadedmetadata = () => ok(true); vid.onerror = () => ok(false); setTimeout(ok, 15000, false); try { vid.src = await videoUrl(src); } catch { ok(false); } });
      if (dead) return; if (!good) { w.innerHTML = ''; r.done = null; await finish(w, { ...r, done: { en: 'This video is not on this phone yet.', zh: '这部影片还没传到这台手机。' } }, ''); return; }
      film.append(vid);
    } else film.innerHTML = r.draw(0);
    clean = () => { cancelAnimationFrame(raf); vid?.pause(); };
    const end = vid ? vid.duration : r.end;
    const run = (a, b) => new Promise(ok => {
      veil.hidden = true; b = Math.min(b, end); let last = performance.now(); at = a;
      if (vid) { if (Math.abs(vid.currentTime - a) > .3) vid.currentTime = a; vid.play().catch(() => {}); }
      const go = now => { if (dead) return; if (vid) at = vid.currentTime; else { at += Math.min(.1, (now - last) / 1000); last = now; film.innerHTML = r.draw(Math.min(at, b)); } if (at >= b - .02 || vid?.ended) { vid?.pause(); ok(); } else raf = requestAnimationFrame(go); };
      raf = requestAnimationFrame(go);
    });
    w.innerHTML = `<h2>${esc(T(r.title))}</h2><p class="lead">${esc(T(r.ask))}</p><button class="main" id="go">${L('Start watching', '开始看')} ${icon('next')}</button>`; speak(`${T(r.title)}. ${T(r.ask)}`);
    await new Promise(ok => { $('#go').onclick = ok; }); hush();
    let pos = 0;
    for (const [i, q] of r.stops.entries()) {
      w.innerHTML = `<p class="lead watching">${L('Watch closely…', '仔细看……')}</p>`; s.scrollIntoView({ block: 'nearest' }); await run(pos, q.t); if (dead) return;
      veil.hidden = !!q.keep; speak(T(q.ask)); const t = Date.now();
      const replay = async () => { const b = $$('button', w); b.forEach(x => x.inert = true); s.scrollIntoView({ block: 'nearest' }); await run(q.from, Math.min(q.to || q.t, q.t)); if (vid) vid.currentTime = q.t; if (dead) return; veil.hidden = !!q.keep; b.forEach(x => x.inert = false); };
      const a = await choose(w, q, replay); if (dead) return; veil.hidden = true; pos = q.t; if (!vid) film.innerHTML = r.draw(pos);
      emit(a, Date.now() - t); await finish(w, q, a.r, i < r.stops.length - 1 ? L('Keep watching', '继续看') : null); if (dead) return;
    }
  }

  (async () => {
    for (const [i, r] of rounds.entries()) {
      if (dead) return; frame(i, r); const t = Date.now(), emit = (a, ms) => onItem({ g: r.g, id: r.id, r: a.r, lv: r.level, ms: Math.min(ms, 180000), ...(a.text ? { q: r.ask, text: a.text } : {}) });
      const s = $('#stage'), w = $('#work');
      if (r.kind === 'watch') await watch(r, s, w, emit);
      else { const a = await kinds[r.kind](r, s, w); if (dead) return; emit(a, Date.now() - t); if (!a.silent) await finish(w, r, a.r, i === rounds.length - 1 ? L('Finish', '完成') : null); }
      clean();
    }
    if (!dead) { dead = true; hush(); onEnd(); }
  })();
  return quit;
}
