// Draws one sitting, round by round. Rules: never say "wrong", always offer help, people move on when they are ready.
import { $, $$, esc, L, T, icon, cup, fresh } from './ui.js';
import { speak, voiceState, hush, sfx, playTune, stopTune, drum } from './sound.js';
import { videoUrl, safeSrc } from './store.js';
import { pics } from '../content/picture.js';

const tx = s => pics(esc(s)); // text that people read; labels for screen readers keep plain esc()

const YES = () => { const a = [L("That's it.", '对了。'), L('Yes, well spotted.', '看得真准。'), L('Exactly.', '没错。'), L('Very good.', '很好。')]; return a[Math.floor(Math.random() * a.length)]; };
export function play(host, rounds, { onItem, onEnd, onQuit, bare, walker = '' }) {
  let dead = false, clean = () => {}, filled = 0, now = 0; // the cup fills a little with every round
  const quit = () => { dead = true; clean(); hush(); };
  const read = r => [r.lead && T(r.lead), r.big && T(r.big), T(r.ask)].filter(Boolean).join(' ');
  const frame = (i, r) => {
    const aloud = voiceState() === 'missing' ? '' : `<button class="pill" id="again">${icon('sound')}<span>${L('Read it to me', '念给我听')}</span></button>`; // no button that does nothing
    host.innerHTML = `${bare ? '' : `<div class="hd"><header class="bar"><button class="pill" id="quit">${icon('close')}<span>${L('Stop here', '先到这里')}</span></button>${aloud}</header>
      ${rounds.length > 1 ? `<div class="track" role="img" aria-label="${L(`${i + 1} of ${rounds.length}`, `第 ${i + 1} 题，共 ${rounds.length} 题`)}">${rounds.map((_, j) => `<i class="${j < i ? 'full' : j === i ? 'now' : ''}"></i>`).join('')}<span class="walker" style="left:${Math.max(0, i - 1) / (rounds.length - 1) * 100}%">${walker}</span></div>` : ''}</div>`}
      <section class="round k-${r.kind}">${bare ? `<div class="say">${aloud}</div>` : ''}
      ${r.lead && !bare ? `<p class="scene">${tx(T(r.lead))}</p>` : ''}<div id="stage"></div><div id="work" aria-live="polite"></div></section>`;
    if ($('.walker', host)) requestAnimationFrame(() => requestAnimationFrame(() => { const x = $('.walker', host); if (x) x.style.left = `${i / (rounds.length - 1) * 100}%`; }));
    if (!bare) $('#quit').onclick = () => { quit(); onQuit(); };
    if ($('#again')) $('#again').onclick = () => speak(read(r), true); scrollTo(0, 0);
  };
  const picture = r => {
    const src = safeSrc(r.photo);
    return `${src ? `<img class="photo" src="${src}" alt="">` : ''}${r.pic ? `<div class="pic">${pics(r.pic)}</div>` : ''}${r.big ? `<p class="big">${tx(T(r.big))}</p>` : ''}${r.svg || ''}`;
  };
  const things = xs => `<div class="things">${xs.map(x => `<span><i>${pics(x.pic)}</i>${tx(T(x.t))}</span>`).join('')}</div>`;
  const helper = (w, r) => { let used = false; const say = t => { used = true; $('#help', w).hidden = false; $('#help', w).textContent = t; speak(t); }; return { say, used: () => used }; };
  const grade = (miss, used, many = 2) => miss > many ? 'together' : miss || used ? 'hint' : 'first';
  // the calm "you did it" panel; resolves on Next
  const finish = (el, r, res, label, whole = true) => new Promise(ok => {
    fresh();
    const yes = res === 'skip' ? L('No problem.', '没关系。') : res === 'together' ? L('We did it together.', '我们一起做到了。') : r.kind === 'opinion' ? '' : YES(), txt = res === 'skip' ? '' : T(r.done).replace(/^(Yes, |对，)/, '').replace(/^./, c => c.toUpperCase());
    el.innerHTML = `<div class="done"><div class="cupbox">${bare || !whole ? '' : cup(filled, now === rounds.length - 1)}${res === 'skip' ? '' : `<span class="tick">${icon('check')}</span>`}</div><p><b>${esc(yes)}</b> ${tx(txt)}</p><button class="main" id="next">${label || L('Next', '下一个')} ${icon('next')}</button></div>`;
    if (['first', 'hint', 'together', 'shared', 'moved'].includes(res)) sfx('good'); if (whole) { filled = (now + 1) / rounds.length; const y = 176 - filled * 92; requestAnimationFrame(() => requestAnimationFrame(() => $$('.cupbox .tea', el).forEach(t => t.setAttribute('y', y)))); } speak(`${yes} ${txt}`); $('#next').onclick = () => ok(); $('#next').focus({ preventScroll: true }); $('#next').scrollIntoView({ block: 'nearest' });
  });
  const foot = bare ? `<div class="foot"><button class="second" id="hint">${icon('bulb')} ${L('Give me a hint', '给我一点提示')}</button></div>` : `<div class="foot"><button class="second" id="hint">${icon('bulb')} ${L('Give me a hint', '给我一点提示')}</button><button class="ghost" id="skip">${L('Skip this one', '跳过这题')}</button></div>`;

  // Any question with answers to tap. `replay` shows the clip again when help is needed.
  const choose = (el, r, replay) => new Promise(ok => {
    let miss = 0, helped = false; const free = r.kind === 'opinion', tiles = r.options.some(o => o.svg || o.pic);
    el.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="opts ${tiles ? 'pics' : ''} n${r.options.length}">${r.options.map((o, i) =>
      `<button data-i="${i}" ${o.label ? `aria-label="${o.label}"` : ''}>${o.svg || ''}${o.pic ? `<span class="pic">${pics(o.pic)}</span>` : ''}${o.color ? `<span class="dot" style="background:${o.color}"></span>` : ''}${T(o.t) ? `<span>${tx(T(o.t))}</span>` : ''}</button>`).join('')}</div>${free ? '' : foot}`;
    const help = async t => { helped = true; const h = $('#help', el); h.hidden = false; h.textContent = t; if (replay && miss < 2) { await speak(t); await replay(); } else speak(t); };
    if (!free) { $('#hint', el).onclick = () => help(T(r.hint)); if (!bare) $('#skip', el).onclick = () => ok({ r: 'skip' }); }
    $$('.opts button', el).forEach(b => b.onclick = () => {
      const o = r.options[b.dataset.i];
      if (el.dataset.chosen) return; // the tapped answer shows for a moment before the next panel
      const take = a => { el.dataset.chosen = '1'; b.classList.add('right'); setTimeout(() => { el.removeAttribute('data-chosen'); ok(a); }, 450); };
      if (free) return take({ r: 'shared', text: o.t });
      if (o.ok) return take({ r: miss >= 2 ? 'together' : miss || helped ? 'hint' : 'first' });
      b.disabled = true; miss++;
      if (miss === 1) help(`${L('Take your time.', '慢慢来。')} ${T(r.hint)}`);
      else { $$('.opts button', el)[r.options.findIndex(x => x.ok)].classList.add('glow'); help(L("Let's do this one together. Tap the glowing one.", '我们一起来，按发亮的那个。')); }
    });
  });

  const kinds = {
    choice: async (r, s, w) => { s.innerHTML = picture(r); speak(read(r)); return choose(w, r); },
    opinion: async (r, s, w) => { speak(read(r)); return choose(w, r); },
    note: (r, s, w) => new Promise(ok => {
      s.innerHTML = `<div class="note"><b>${tx(T(r.from))}</b>${r.items ? things(r.items) : `<p>${tx(T(r.note))}</p>`}</div>`; w.innerHTML = `<h2>${tx(T(r.ask))}</h2><button class="main" id="ok">${L("I've read it", '我看完了')} ${icon('next')}</button>`;
      speak(`${T(r.ask)} ${T(r.note)}`); $('#ok').onclick = () => ok({ r: 'read', silent: true });
    }),
    // tap two pieces to swap them
    jigsaw: async (r, s, w) => {
      speak(read(r)); s.innerHTML = ''; const n = r.cols * r.rows, at = [...r.order]; let sel = -1, moves = 0, helped = false, lit = [];
      const img = new Image(), src = r.photo ? safeSrc(r.photo) : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.picture.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" '));
      const ready = await new Promise(ok => { img.onload = () => ok(true); img.onerror = () => ok(false); setTimeout(ok, 8000, false); img.src = src; }); if (dead) return { r: 'skip' }; if (!ready) return { r: 'skip' };
      const c = document.createElement('canvas'), W = 720, H = 540, k = Math.max(W / img.width, H / img.height); c.width = W; c.height = H; c.getContext('2d').drawImage(img, (W - img.width * k) / 2, (H - img.height * k) * (r.photo ? .3 : .5), img.width * k, img.height * k); const url = c.toDataURL('image/jpeg', .85);
      return new Promise(ok => {
        w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="jig" style="grid-template-columns:repeat(${r.cols},1fr)">${at.map((_, i) => `<button data-i="${i}" aria-label="${L('Piece', '第')} ${i + 1}"></button>`).join('')}</div>${foot}`;
        const bs = $$('.jig button', w), paint = () => bs.forEach((b, i) => { const p = at[i]; b.style.cssText = `background-image:url(${url});background-size:${r.cols * 100}% ${r.rows * 100}%;background-position:${p % r.cols / (r.cols - 1) * 100}% ${Math.floor(p / r.cols) / (r.rows - 1) * 100}%`; b.className = (i === sel ? 'sel ' : '') + (lit.includes(i) ? 'glow' : ''); });
        paint(); $('#hint', w).onclick = () => { helped = true; $('#help', w).hidden = false; $('#help', w).textContent = T(r.hint); speak(T(r.hint)); const i = at.findIndex((p, j) => p !== j); lit = [i, at.indexOf(i)]; paint(); }; if (!bare) $('#skip', w).onclick = () => ok({ r: 'skip' });
        bs.forEach((b, i) => b.onclick = () => { if (sel < 0) { sel = i; return paint(); } if (sel !== i) { [at[sel], at[i]] = [at[i], at[sel]]; moves++; lit = []; sfx('tick'); } sel = -1; paint(); if (at.every((p, j) => p === j)) { $('.jig', w).classList.add('whole'); w.querySelectorAll('.foot,.hint').forEach(e => e.remove()); setTimeout(() => (s.append($('.jig', w)), ok)({ r: moves > n * 2.5 ? 'together' : helped || moves > n * 1.5 ? 'hint' : 'first' }), 1500); } });
      });
    },
    // memory cards
    match: (r, s, w) => new Promise(ok => {
      s.innerHTML = ''; speak(read(r)); let up = [], left = r.pairs, tries = 0, helped = false, busy = false;
      w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="cards2 n${r.pairs}">${r.cards.map((c, i) => `<button data-i="${i}" aria-label="${L('Card', '第')} ${i + 1}"><span class="back"></span><span class="front"><i>${pics(c.pic)}</i>${tx(T(c.t))}</span></button>`).join('')}</div>${foot}`;
      const bs = $$('.cards2 button', w), t = []; clean = () => t.forEach(clearTimeout);
      $('#hint', w).onclick = () => { if (busy) return; helped = busy = true; $('#help', w).hidden = false; $('#help', w).textContent = T(r.hint); speak(T(r.hint)); bs.forEach(b => b.classList.add('up')); t.push(setTimeout(() => { bs.forEach((b, i) => { if (!b.disabled && !up.includes(i)) b.classList.remove('up'); }); busy = false; }, 3000)); }; if (!bare) $('#skip', w).onclick = () => ok({ r: 'skip' });
      bs.forEach((b, i) => b.onclick = () => {
        if (busy || up.includes(i)) return; b.classList.add('up'); up.push(i); if (up.length < 2) return; tries++; const [x, y] = up; busy = true;
        if (r.cards[x].pic === r.cards[y].pic) t.push(setTimeout(() => { [x, y].forEach(k => { bs[k].disabled = true; bs[k].classList.add('set'); }); sfx('good'); up = []; busy = false; if (!--left) t.push(setTimeout(() => ok({ r: tries > r.pairs * 3.5 ? 'together' : helped || tries > r.pairs * 2 ? 'hint' : 'first' }), 700)); }, 450));
        else t.push(setTimeout(() => { [x, y].forEach(k => bs[k].classList.remove('up')); up = []; busy = false; }, 1500));
      });
    }),
    // follow the figure; nothing is scored
    move: (r, s, w) => new Promise(ok => {
      s.innerHTML = `<div class="tv gym"><div id="film">${r.moves[0].draw(0, 0)}</div></div>`; w.innerHTML = `<h2>${tx(T(r.ask))}</h2><button class="main" id="go">${L('I am sitting down', '我坐好了')} ${icon('next')}</button>${bare ? '' : `<div class="foot"><span></span><button class="ghost" id="skip">${L('Not today', '今天不做')}</button></div>`}`; speak(read(r)); if ($('#skip', w)) $('#skip', w).onclick = () => ok({ r: 'skip' });
      $('#go', w).onclick = () => {
        let m = 0, n = -1, t0 = performance.now(), raf; const beat = 2600; clean = () => cancelAnimationFrame(raf);
        const head = () => { w.innerHTML = `<h2>${tx(T(r.moves[m].name))}</h2><div class="reps">${[...Array(r.times)].map(() => '<i></i>').join('')}</div><div class="foot"><span></span><button class="ghost" id="stopm">${L('That is enough', '够了')}</button></div>`; $('#stopm', w).onclick = () => { clean(); ok({ r: 'moved' }); }; speak(T(r.moves[m].name)); };
        head(); const go = now => { if (dead) return; const t = (now - t0) / beat, i = Math.floor(t); if (i !== n) { n = i; if (i >= r.times) { m++; n = -1; t0 = now + 900; if (m === r.moves.length) return ok({ r: 'moved' }); head(); } else if (i >= 0) { $$('.reps i', w)[i]?.classList.add('on'); sfx('tick'); } } $('#film').innerHTML = r.moves[m].draw(t < 0 ? 0 : (1 - Math.cos(t % 1 * Math.PI * 2)) / 2, Math.max(0, n)); raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go);
      };
    }),
    // hear the drum, then beat it back
    beat: (r, s, w) => new Promise(ok => {
      let got = 0, miss = 0, helped = false, wait, ts = [], live = false; s.innerHTML = '';
      w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><button class="drum" id="drum" aria-label="${L('Drum', '鼓')}"><svg viewBox="0 0 220 180" aria-hidden="true"><path d="M20 62v62q0 40 90 40t90-40V62z" fill="#c1281d"/><path d="M20 66q90 50 180 0v14q-90 50-180 0zM20 118q90 50 180 0v12q-90 50-180 0z" fill="#e9b13a"/><ellipse cx="110" cy="58" rx="92" ry="38" fill="#7c1a10"/><ellipse cx="110" cy="54" rx="84" ry="32" fill="#fff1d2"/><ellipse cx="110" cy="54" rx="30" ry="11" fill="#e8cf9f"/></svg></button><p class="lead count" id="cnt"></p><button class="second wide" id="again2">${icon('sound')} ${L('Hear it again', '再听一次')}</button>${foot}`;
      const D = $('#drum', w), hit = () => { drum(); D.classList.remove('hit'); void D.offsetWidth; D.classList.add('hit'); }, say = t => { $('#help', w).hidden = false; $('#help', w).textContent = t; speak(t); };
      const demo = d => { ts.forEach(clearTimeout); clearTimeout(wait); got = 0; live = false; $('#cnt', w).textContent = L('Listen…', '听……'); let at = d; ts = [setTimeout(hit, at)]; r.gaps.forEach(g => { at += g * 1000; ts.push(setTimeout(hit, at)); }); ts.push(setTimeout(() => { live = true; $('#cnt', w).textContent = L('Your turn. Beat the drum!', '轮到你了，敲鼓吧！'); }, at + 600)); };
      clean = () => { ts.forEach(clearTimeout); clearTimeout(wait); }; speak(read(r)); demo(4200); $('#again2', w).onclick = () => { hush(); demo(300); }; $('#hint', w).onclick = () => { helped = true; say(T(r.hint)); }; if (!bare) $('#skip', w).onclick = () => ok({ r: 'skip' });
      D.onclick = () => { if (!live) return; hit(); $('#cnt', w).textContent = ++got; clearTimeout(wait); wait = setTimeout(() => { if (got === r.n) return ok({ r: miss > 1 ? 'together' : miss || helped ? 'hint' : 'first' }); miss++; say(miss > 1 ? T(r.hint) : got < r.n ? L('A few more. Listen again.', '还差几下，再听一次。') : L('A few less. Listen again.', '多了几下，再听一次。')); demo(2800); }, 2000); };
    }),
    // listen, then name it
    tune: async (r, s, w) => {
      const hue = ['#c1281d', '#f0b81c', '#2563b8', '#2e7d46', '#a5446a'], low = Math.min(...r.notes.map(n => n[0])), high = Math.max(...r.notes.map(n => n[0]));
      s.innerHTML = `<div class="tunebox"><div class="staff">${r.notes.map(([n], i) => `<i style="left:${4 + i / (r.notes.length - 1) * 92}%;bottom:${10 + (n - low) / (high - low || 1) * 74}%;background:${hue[i % 5]}"></i>`).join('')}</div><button class="second" id="hear">${icon('sound')} ${L('Play it again', '再听一次')}</button></div>`;
      const dots = $$('.staff i', s), hear = () => playTune(r.notes, r.bpm, i => dots.forEach((d, k) => d.classList.toggle('on', k === i))); let t = setTimeout(hear, 2600);
      clean = () => { clearTimeout(t); stopTune(); }; $('#hear', s).onclick = () => { clearTimeout(t); hush(); hear(); };
      speak(read(r)); const a = await choose(w, r, async () => { await new Promise(ok => { t = setTimeout(ok, 1500); }); hear(); }); clearTimeout(t); stopTune(); return a;
    },
    // look at the table, then one thing is gone
    look: async (r, s, w) => {
      const show = (xs, gap) => { s.innerHTML = `<div class="table">${things(xs)}${gap ? '<b class="gap">?</b>' : ''}</div>`; };
      show(r.look); w.innerHTML = `<h2>${tx(T(r.first))}</h2><button class="main" id="ok">${L("I've had a good look", '我看好了')} ${icon('next')}</button>`; speak(`${r.lead ? T(r.lead) : ''} ${T(r.first)}`);
      await new Promise(ok => { $('#ok').onclick = ok; }); show(r.after, true); speak(T(r.ask));
      return choose(w, r, async () => { show(r.look); $$('button', w).forEach(b => b.inert = true); await new Promise(ok => setTimeout(ok, 3500)); if (dead) return; show(r.after, true); $$('button', w).forEach(b => b.inert = false); });
    },
    // tap everything that fits
    find: (r, s, w) => new Promise(ok => {
      let left = r.grid.filter(x => x.ok).length, miss = 0; s.innerHTML = picture(r); speak(read(r));
      w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="grid3 ${r.small ? 'small' : ''}">${r.grid.map((x, i) => `<button data-i="${i}" aria-label="${esc(T(x.t))}"><span class="pic">${pics(x.pic)}</span>${r.small ? '' : `<span>${tx(T(x.t))}</span>`}</button>`).join('')}</div>${foot}`;
      const h = helper(w, r), glow = () => $(`[data-i="${r.grid.findIndex((x, i) => x.ok && !$(`[data-i="${i}"]`, w).disabled)}"]`, w)?.classList.add('glow');
      $('#hint', w).onclick = () => { if (h.used()) glow(); h.say(T(r.hint)); }; if (!bare) $('#skip', w).onclick = () => ok({ r: 'skip' });
      $$('.grid3 button', w).forEach(b => b.onclick = () => { if (r.grid[b.dataset.i].ok) { b.disabled = true; b.classList.remove('glow'); b.classList.add('set'); if (!--left) ok({ r: grade(miss, h.used()) }); } else { miss++; b.classList.add('fade'); h.say(T(r.no)); if (miss > 2) glow(); } });
    }),
    // one thing at a time, two places to put it
    sort: (r, s, w) => new Promise(ok => {
      let n = 0, miss = 0; s.innerHTML = picture(r);
      const put = r.bins.map(() => []), draw = () => {
        const x = r.items[n]; w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="hand"><span class="pic">${pics(x.pic)}</span><b>${tx(T(x.t))}</b></div><div class="bins">${r.bins.map((b, i) => `<button data-b="${i}"><span class="pic">${pics(b.pic)}</span><span>${tx(T(b.t))}</span><small>${put[i].map(y => pics(y.pic)).join('')}&nbsp;</small></button>`).join('')}</div>${foot}`;
        const h = helper(w, r); $('#hint', w).onclick = () => { helped = true; h.say(T(r.hint)); }; if (!bare) $('#skip', w).onclick = () => ok({ r: 'skip' });
        $$('.bins button', w).forEach(b => b.onclick = () => { if (!b.isConnected || n >= r.items.length) return; if (+b.dataset.b === x.bin) { put[x.bin].push(x); if (++n === r.items.length) return ok({ r: grade(miss, helped) }); draw(); speak(T(r.items[n].t)); } else { miss++; b.classList.add('fade'); h.say(L('Maybe the other place?', '会不会是另一边？')); $(`[data-b="${x.bin}"]`, w).classList.add('glow'); } });
      }; let helped = false; draw(); speak(`${read(r)} ${T(r.items[0].t)}`);
    }),
    // tap in order
    trail: (r, s, w) => new Promise(ok => {
      let n = 0, miss = 0; s.innerHTML = ''; speak(read(r)); w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="grid3 trail">${r.nodes.map(x => `<button data-n="${x.n}">${x.pic ? `<span class="pic">${pics(x.pic)}</span>` : ''}<span>${tx(T(x.t))}</span></button>`).join('')}</div>${foot}`;
      const h = helper(w, r), glow = () => $(`[data-n="${n}"]`, w)?.classList.add('glow'); $('#hint', w).onclick = () => { h.say(T(r.hint)); glow(); }; if (!bare) $('#skip', w).onclick = () => ok({ r: 'skip' });
      $$('.trail button', w).forEach(b => b.onclick = () => { if (+b.dataset.n === n) { b.disabled = true; b.classList.remove('glow'); b.classList.add('set'); if (++n === r.nodes.length) ok({ r: grade(miss, h.used()) }); } else { miss++; h.say(T(r.hint)); glow(); } });
    }),
    order: (r, s, w) => new Promise(ok => {
      let n = 0, miss = 0, helped = false; s.innerHTML = picture(r); speak(read(r));
      w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="opts steps">${r.cards.map(c => `<button data-n="${c.n}"><span class="pic">${pics(c.pic)}</span><span>${tx(T(c.t))}</span><b></b></button>`).join('')}</div>${foot}`;
      const glow = () => $(`[data-n="${n}"]`, w)?.classList.add('glow'), help = t => { helped = true; $('#help').hidden = false; $('#help').textContent = t; speak(t); };
      $('#hint').onclick = () => { help(T(r.hint)); if (miss) glow(); }; $('#skip').onclick = () => ok({ r: 'skip' });
      $$('.steps button', w).forEach(b => b.onclick = () => {
        if (+b.dataset.n === n) { b.disabled = true; b.classList.remove('glow'); b.classList.add('set'); $('b', b).textContent = ++n; if (n === r.steps.length) ok({ r: miss > 2 ? 'together' : miss || helped ? 'hint' : 'first' }); else if (miss > 2) glow(); }
        else { miss++; help(miss > 1 ? L('This one comes next. Tap the glowing one.', '接下来是这个，按发亮的。') : L('Something comes before that one.', '在那之前，还有一步。')); if (miss > 1) glow(); }
      });
    }),
    pay: (r, s, w) => new Promise(ok => {
      let tray = [], miss = 0, helped = false; s.innerHTML = picture(r); speak(read(r)); const cur = T(r.done).split(r.price)[0];
      w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="tray" id="tray"></div><div class="notes">${r.notes.map(n => `<button class="money m${n}" data-v="${n}">${esc(cur)}${n}</button>`).join('')}</div><button class="main" id="give">${L('Pay', '付钱')}</button>${foot}`;
      const sum = () => tray.reduce((a, b) => a + b, 0), help = t => { helped = true; $('#help').hidden = false; $('#help').textContent = t; speak(t); };
      const paint = () => { $('#tray').innerHTML = tray.length ? tray.map((v, i) => `<button class="money m${v}" data-i="${i}" aria-label="${L('Take back', '拿回')} ${v}">${esc(cur)}${v}</button>`).join('') + `<b class="sum">= ${esc(cur)}${sum()}</b>` : `<span>${L('Tap the money below', '按下面的钱')}</span>`; $$('#tray button').forEach(b => b.onclick = () => { tray.splice(b.dataset.i, 1); paint(); }); };
      paint(); $$('.notes button', w).forEach(b => b.onclick = () => { if (tray.length < 14) { tray.push(+b.dataset.v); paint(); } });
      $('#hint').onclick = () => help(T(r.hint)); $('#skip').onclick = () => ok({ r: 'skip' });
      $('#give').onclick = () => { const d = r.price - sum(); if (!d) return ok({ r: miss > 2 ? 'together' : miss || helped ? 'hint' : 'first' }); miss++; help(d > 0 ? (miss > 1 ? L(`${cur}${d} more to go.`, `还差 ${cur}${d}。`) : L('A little more is needed.', '还差一点。')) : L('That is a bit too much. Tap a note on the tray to take it back.', '多了一点。按盘子里的钱，可以拿回来。')); };
    }),
    dial: (r, s, w) => new Promise(ok => {
      let n = r.given, miss = 0, helped = false; const d = r.digits; s.innerHTML = picture(r) + (r.peek ? `<p class="big num">${d}</p>` : ''); speak(T(r.ask));
      w.innerHTML = `<h2>${tx(T(r.ask))}</h2><p class="hint" id="help" hidden></p><div class="digits">${[...d].map(() => '<i></i>').join('')}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>${foot}`;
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
    w.innerHTML = `<h2>${tx(T(r.title))}</h2><p class="lead">${tx(T(r.ask))}</p><button class="main" id="go">${L('Start watching', '开始看')} ${icon('next')}</button>`; speak(`${r.lead ? T(r.lead) : ''} ${T(r.title)}. ${T(r.ask)}`);
    await new Promise(ok => { $('#go').onclick = ok; }); hush();
    let pos = 0;
    for (const [i, q] of r.stops.entries()) {
      w.innerHTML = `<p class="lead watching">${L('Watch closely…', '仔细看……')}</p>`; s.scrollIntoView({ block: 'nearest' }); await run(pos, q.t); if (dead) return;
      veil.hidden = !!q.keep; speak(T(q.ask)); const t = Date.now();
      const replay = async () => { const b = $$('button', w); b.forEach(x => x.inert = true); s.scrollIntoView({ block: 'nearest' }); await run(q.from, Math.min(q.to || q.t, q.t)); if (vid) vid.currentTime = q.t; if (dead) return; veil.hidden = !!q.keep; b.forEach(x => x.inert = false); };
      const a = await choose(w, q, replay); if (dead) return; veil.hidden = true; pos = q.t; if (!vid) film.innerHTML = r.draw(pos);
      emit(a, Date.now() - t); await finish(w, q, a.r, i < r.stops.length - 1 ? L('Keep watching', '继续看') : now === rounds.length - 1 ? L('Finish', '完成') : null, i === r.stops.length - 1); if (dead) return;
    }
  }

  (async () => {
    for (const [i, r] of rounds.entries()) {
      if (dead) return; now = i; frame(i, r); fresh(); const t = Date.now(), emit = (a, ms) => onItem({ g: r.g, id: r.id, r: a.r, lv: r.level, ms: Math.min(ms, 180000), ...(a.text ? { q: r.ask, text: a.text } : {}) });
      const s = $('#stage'), w = $('#work');
      if (r.kind === 'watch') await watch(r, s, w, emit);
      else { const a = await kinds[r.kind](r, s, w); if (dead) return; emit(a, Date.now() - t); if (!a.silent) await finish(w, r, a.r, i === rounds.length - 1 ? L('Finish', '完成') : null); }
      clean();
    }
    if (!dead) { dead = true; hush(); onEnd(); }
  })();
  return quit;
}
