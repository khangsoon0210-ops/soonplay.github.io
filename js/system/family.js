// The family's side: did he play, how did it go, remind him, and fill in the family facts.
import { $, $$, esc, L, T, lang, setLang, icon, telHref } from './ui.js';
import * as S from './store.js';
import * as N from './nudge.js';
import { GAMES, SCORED } from '../content/index.js';
import { RELATIONS, PETS } from '../content/memory.js';
import { MONTHS } from '../content/daily.js';

const TABS = [['today', 'today', 'Today', '今天'], ['remind', 'bell', 'Reminders', '提醒'], ['facts', 'people', 'Family', '家人'], ['videos', 'film', 'Videos', '影片'], ['setup', 'gear', 'Set up', '设置']];
const STEPS = () => [
  [L('Soft banner', '轻轻提醒'), L('A small message and one quiet chime.', '一条小消息，一声轻响。')], [L('Your photo and message', '你的照片和留言'), L('Your words, read aloud.', '把你写的话念给他听。')],
  [L('Full-screen ring', '全屏响铃'), L('Rings for 30 seconds. "Later" brings it back once.', '响 30 秒。按"等一下"，过一会再响一次。')], [L('You call him', '你打给他'), L('This screen tells you it is time to phone.', '这里会提醒你打电话给他。')],
  [L('Stay-here time', '专注时间'), L('Fills his screen until one easy question is done, or the time runs out. Calls always work.', '占满他的画面，答完一题或时间到就结束。随时可以打电话。')]];
let host, tab, off, timer, dirty = false, videoOpen = null, note = '';
const name = () => T(S.settings().dad), clock = t => new Date(t).toLocaleTimeString(lang() === 'zh' ? 'zh-CN' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
const typing = () => host.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);

export function mountFamily(el, t) {
  host = el; host.className = 'fam-side'; tab = TABS.some(x => x[0] === t) ? t : 'today'; note = ''; draw(); scrollTo(0, 0);
  off = S.onChange(() => { if (typing()) dirty = true; else draw(); }); host.onfocusout = () => setTimeout(() => { if (dirty && !typing()) { dirty = false; draw(); } }, 50);
  timer = setInterval(() => { if (tab === 'today' && !typing()) draw(); }, 30000);
  return () => { off(); clearInterval(timer); };
}
function draw() {
  const y = scrollY, foc = document.activeElement?.id;
  host.innerHTML = `<header class="top"><div class="wrap"><b>${icon('cup')} ${L('Tea time', '喝茶时间')}</b><span class="grow"></span><button class="ghost" id="lang">${L('中文', 'English')}</button><a class="ghost" href="#tea">${L("Open his side", '打开他的画面')}</a></div>
    <nav class="wrap">${TABS.map(([k, i, en, zh]) => `<a href="#family-${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(i)}<span>${L(en, zh)}</span></a>`).join('')}</nav></header>
    ${warn()}<div class="wrap page">${({ today: pToday, remind: pRemind, facts: pFacts, videos: pVideos, setup: pSetup })[tab]()}</div>`;
  $('#lang').onclick = () => { setLang(lang() === 'zh' ? 'en' : 'zh'); draw(); };
  ({ today: bToday, remind: bRemind, facts: bFacts, videos: bVideos, setup: bSetup })[tab]();
  if (foc) document.getElementById(foc)?.focus({ preventScroll: true }); scrollTo(0, y);
}
const warn = () => {
  const m = { full: L('Storage is full. Remove some photos or videos.', '空间满了，请删掉一些照片或影片。'), save: L('The last change was not saved. Check the connection and try again.', '刚才的修改没有保存，请检查网络再试。'), lost: L('The connection was lost. Reopen the page.', '连接断了，请重新打开。'), slow: L('Cannot reach the saved data yet.', '暂时连不上资料。'), storage: L('This browser is blocking saved data.', '这个浏览器不让保存资料。') }[S.store.error];
  return m ? `<p class="warn">${m}</p>` : S.store.shared ? '' : `<p class="warn soft">${L('Saved on this device only. His phone will not see it yet.', '资料只存在这台手机，他的手机还看不到。')}</p>`;
};

// ---- Today ----
const dayOf = t => N.dayKey(new Date(t));
function days(n = 14) {
  const all = S.sessions(); return [...Array(n)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); const k = N.dayKey(d), it = all.filter(s => dayOf(s.start) === k).flatMap(s => s.items || []);
    return { d, k, first: it.filter(x => x.r === 'first').length, hint: it.filter(x => x.r === 'hint').length, together: it.filter(x => x.r === 'together').length, skip: it.filter(x => x.r === 'skip').length, n: it.filter(x => x.r !== 'read').length, ms: it.reduce((a, x) => a + (x.ms || 0), 0) }; });
}
function pToday() {
  const D = days(), t = D.at(-1), s = S.settings(), n = S.get('app/nudge'), live = n?.status === 'active', seen = S.get('app/presence')?.openedAt, mins = Math.max(1, Math.round(t.ms / 60000)), ans = t.first + t.hint + t.together, who = esc(name());
  const last = S.sessions().filter(x => x.items?.some(i => i.r !== 'read')).at(-1), max = Math.max(4, ...D.map(d => d.first + d.hint + d.together)), played = D.filter(d => d.n).length;
  const by = Object.keys(GAMES).map(g => { const it = S.sessions().filter(x => x.start > Date.now() - 14 * 864e5).flatMap(x => x.items || []).filter(i => i.g === g && SCORED.includes(i.r)); return { g, n: it.length, ok: it.filter(i => i.r === 'first').length }; }).filter(x => x.n).sort((a, b) => b.ok / b.n - a.ok / a.n);
  const talk = S.sessions().flatMap(x => (x.items || []).filter(i => i.r === 'shared' && i.q).map(i => ({ ...i, at: x.last }))).slice(-4).reverse();
  return `<section class="hero ${t.n ? 'yes' : ''}"><div><h1>${t.n ? L(`${who} played today`, `${who}今天玩过了`) : L(`${who} has not played yet today`, `${who}今天还没玩`)}</h1>
    <p>${t.n ? (ans ? L(`${mins} min. ${t.first} of ${ans} answered on his own, ${t.hint + t.together} with help.`, `${mins} 分钟。${ans} 题里，自己答对 ${t.first} 题，有提示 ${t.hint + t.together} 题。`) : L(`${mins} min.`, `${mins} 分钟。`)) : last ? L(`Last time: ${new Date(last.last).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}, ${clock(last.last)}.`, `上次：${new Date(last.last).toLocaleDateString('zh-CN', { weekday: 'long', day: 'numeric', month: 'long' })} ${clock(last.last)}。`) : L('Nothing recorded yet.', '还没有记录。')}
    ${seen ? L(`He last opened the app at ${clock(seen)}${dayOf(seen) === N.dayKey(new Date()) ? '' : ' on ' + new Date(seen).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`, `他最近一次打开：${dayOf(seen) === N.dayKey(new Date()) ? '今天' : new Date(seen).toLocaleDateString('zh-CN', { day: 'numeric', month: 'long' })} ${clock(seen)}。`) : ''}</p></div>
    ${live ? '' : `<button class="main" id="remind">${icon('bell')} ${L('Remind him now', '现在提醒他')}</button>`}</section>
  ${n && (live || Date.now() - (n.endedAt || 0) < 36e5) ? `<section class="live ${n.step === 4 && live ? 'act' : ''}"><h2>${live ? (n.step === 4 ? L('Time to call him', '该打给他了') : L('Reminding him now', '正在提醒他')) : n.status === 'done' ? L('The reminder worked: he played', '提醒有效，他玩了') : n.status === 'ended' ? L('The reminder finished. He did not play this time.', '提醒结束了，这次他没有玩。') : L('Reminder stopped', '提醒已停止')}</h2>
    <ol class="ladder">${STEPS().slice(0, s.maxStep).map(([a], i) => { const l = n.log.find(x => x.step === i + 1); return `<li class="${l ? 'on' : ''} ${live && n.step === i + 1 ? 'now' : ''}"><b>${i + 1}</b><span>${a}</span><small>${l ? clock(l.at) : ''}</small></li>`; }).join('')}</ol>
    ${n.snoozed && live ? `<p>${L('He tapped "Later" at', '他按了"等一下":')} ${clock(n.snoozed)}</p>` : ''}
    ${live ? `<div class="row">${n.step === 4 && s.dadPhone ? `<a class="main" href="${esc(telHref(s.dadPhone))}">${icon('phone')} ${L('Call', '打给')} ${esc(s.dadPhone)}</a>` : ''}${n.step < s.maxStep ? `<button class="second" id="up">${L('Next step now', '马上进入下一步')}</button>` : ''}<button class="second" id="halt">${L('Stop reminding', '停止提醒')}</button></div><p class="small">${L('His app must be open on his phone for this web version to reach him.', '网页版要在他的手机上开着，提醒才会出现。')}</p>` : ''}</section>` : ''}
  <section><h2>${played ? L(`He played on ${played} of the last 14 days`, `最近 14 天，他玩了 ${played} 天`) : L('His first two weeks will show here', '头两个星期的情况会显示在这里')}</h2>
    <div class="legend"><span><i class="c1"></i>${L('On his own', '自己答对')}</span><span><i class="c2"></i>${L('After a hint', '提示后答对')}</span><span><i class="c3"></i>${L('Together', '一起完成')}</span></div>
    <div class="chart" role="group" aria-label="${L('Answers per day', '每天答题数')}"><div class="ax"><span>${max}</span><span>0</span></div>${D.map((d, i) => { const lab = d.d.toLocaleDateString(lang() === 'zh' ? 'zh-CN' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), tip = d.n ? L(`${d.first} on his own, ${d.hint} after a hint, ${d.together} together`, `自己 ${d.first}，提示 ${d.hint}，一起 ${d.together}`) : L('Did not play', '没有玩');
      return `<button class="col" data-tip="${esc(lab)}: ${tip}" aria-label="${esc(lab)}: ${tip}"><span class="bar">${[['c3', d.together], ['c2', d.hint], ['c1', d.first]].filter(x => x[1]).map(([c, v]) => `<i class="${c}" style="height:${v / max * 100}%"></i>`).join('')}</span><small class="${i % 2 ? '' : 'alt'}">${d.d.getDate()}</small></button>`; }).join('')}</div><p class="tip" id="tip" aria-live="polite">${L('Tap a day to see the numbers.', '按某一天看数字。')}</p>
    ${played ? `<details><summary>${L('Show as a table', '用表格看')}</summary><div class="scroll"><table><tr><th>${L('Day', '日期')}</th><th>${L('On his own', '自己')}</th><th>${L('Hint', '提示')}</th><th>${L('Together', '一起')}</th></tr>${D.filter(d => d.n).map(d => `<tr><td>${d.d.getDate()}/${d.d.getMonth() + 1}</td><td>${d.first}</td><td>${d.hint}</td><td>${d.together}</td></tr>`).join('')}</table></div></details>` : ''}</section>
  ${by.length ? `<section><h2>${L('Answered on his own, by game', '各种游戏，自己答对的比例')}</h2><div class="rows">${by.map(b => `<div><span>${esc(T(GAMES[b.g].name))}</span><span class="track"><i style="width:${b.ok / b.n * 100}%"></i></span><b>${b.ok}/${b.n}</b></div>`).join('')}</div><p class="small">${L('This is a play record, not a medical test. Questions get harder when he does well, so a dip can be normal. If you see a real change in daily life, tell his doctor.', '这只是游戏记录，不是医学检查。他答得好，题目会变难，所以偶尔下降很正常。如果日常生活有明显变化，请告诉医生。')}</p></section>` : ''}
  ${talk.length ? `<section><h2>${L('Something to talk about', '可以聊的话题')}</h2><ul class="talk">${talk.map(i => `<li><span>${esc(T(i.q))}</span><b>${esc(T(i.text))}</b></li>`).join('')}</ul></section>` : ''}`;
}
function bToday() {
  const go = f => () => S.put('app/nudge', f(S.get('app/nudge'), Date.now(), S.settings()));
  if ($('#remind')) $('#remind').onclick = () => S.put('app/nudge', N.start(S.get('app/nudge'), Date.now(), 'family'));
  if ($('#up')) $('#up').onclick = go(N.next); if ($('#halt')) $('#halt').onclick = go((n, t) => N.stop(n, t));
  $$('.col').forEach(c => { c.onpointerenter = c.onfocus = c.onclick = () => { $('#tip').textContent = c.dataset.tip; }; });
}

// ---- form helpers: every field saves by itself ----
const field = (id, label, val, attr = '') => `<label for="${id}"><span>${label}</span><input id="${id}" value="${esc(val)}" ${attr}></label>`;
const select = (id, label, val, opts) => `<label for="${id}"><span>${label}</span><select id="${id}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const on = (id, f) => { const e = document.getElementById(id); if (e) e.onchange = () => f(e.type === 'checkbox' ? e.checked : e.value.trim(), e); };

// ---- Reminders ----
function pRemind() {
  const s = S.settings(), safe = s.callPhone && s.emergency;
  return `<h1>${L('How far should reminders go?', '提醒要做到哪一步？')}</h1><p class="intro">${L('It moves up one step only if he has not played. It always stops the moment he does.', '他没有玩，才会进入下一步。一开始玩，提醒马上停。')}</p>
  <fieldset class="steps5">${STEPS().map(([a, b], i) => `<label class="${s.maxStep === i + 1 ? 'pick' : ''} ${i < s.maxStep ? 'in' : ''}"><input type="radio" name="max" value="${i + 1}" ${s.maxStep === i + 1 ? 'checked' : ''} ${i === 4 && !safe ? 'disabled' : ''}><b>${i + 1}</b><span><strong>${a}</strong>${b}${i === 4 && !safe ? `<em>${L('First add a family number and an emergency number in Set up.', '请先在"设置"里填好家人电话和紧急电话。')}</em>` : ''}</span></label>`).join('')}</fieldset>
  <p class="small">${L('In this web version he can still leave the page. A real lock needs the Android app.', '网页版他还是可以离开。真正锁定要用安卓应用。')}</p>
  <h2>${L('When', '时间')}</h2><div class="grid">${[0, 1, 2].map(i => field('time' + i, L(`Time ${i + 1}`, `时间 ${i + 1}`), s.times[i] || '', 'type="time"')).join('')}
  ${select('gap', L('Wait between steps', '每一步间隔'), s.gapMin, [[.5, L('30 seconds (to try it out)', '30 秒(试试看)')], [5, L('5 minutes', '5 分钟')], [10, L('10 minutes', '10 分钟')], [20, L('20 minutes', '20 分钟')], [30, L('30 minutes', '30 分钟')]])}${select('stay', L('Longest stay-here time', '专注时间最长'), s.stayMin, [[1, L('1 minute', '1 分钟')], [3, L('3 minutes', '3 分钟')], [5, L('5 minutes', '5 分钟')]])}</div>
  <h2>${L('What you say to him', '你想对他说的话')}</h2><p>${L('Asking for his help often works better than telling him to play.', '请他帮忙，通常比叫他去玩更有用。')}</p><div class="grid two">${field('msgzh', '中文', s.msg.zh)}${field('msgen', 'English', s.msg.en)}</div>
  <div class="photoline">${S.safeSrc(s.facePhoto) ? `<img src="${S.safeSrc(s.facePhoto)}" alt="">` : ''}${upload('face', s.facePhoto ? L('Change photo', '换照片') : L('Add your photo', '加你的照片'), 'image/*')}</div>`;
}
const upload = (id, text, accept) => S.canUpload() ? `<label class="second file" for="${id}">${text}<input id="${id}" type="file" accept="${accept}"></label>` : `<span class="small">${L('Photos and videos can be added by the page owner only.', '只有页面主人可以上传照片和影片。')}</span>`;
const upl = (id, save, then) => { const e = document.getElementById(id); if (e) e.onchange = async () => { const f = e.files[0]; if (!f) return; const l = e.closest('.file'); l.firstChild.textContent = L('Saving…', '保存中……'); try { then(await save(f), f); } catch (x) { l.firstChild.textContent = L('That did not work. Try another file.', '没有成功，请换一个文件。') + (x?.message && S.store.shared ? ` (${x.message})` : ''); } }; };
function bRemind() {
  const save = S.saveSettings; $$('[name=max]').forEach(r => r.onchange = () => { document.activeElement.blur(); save({ maxStep: +r.value }); });
  const times = () => save({ times: [0, 1, 2].map(i => $('#time' + i).value).filter(Boolean).sort() }); [0, 1, 2].forEach(i => on('time' + i, times));
  on('gap', v => save({ gapMin: +v })); on('stay', v => save({ stayMin: +v })); on('msgzh', v => save({ msg: { ...S.settings().msg, zh: v } })); on('msgen', v => save({ msg: { ...S.settings().msg, en: v } }));
  upl('face', S.savePhoto, src => save({ facePhoto: src }));
}

// ---- Family facts ----
const SAMPLE = [{ kind: 'person', name: '小美', relation: 'daughter', month: 5, day: 12, year: 1992, phone: '555-0123' }, { kind: 'person', name: '阿杰', relation: 'son', month: 9, day: 3, year: 1995, phone: '555-0188' }, { kind: 'person', name: '乐乐', relation: 'grandson', month: 1, day: 20, year: 2019 }, { kind: 'pet', name: '来福', relation: 'dog', month: 8, year: 2017 }];
function pFacts() {
  const P = S.people(), sample = P.some(p => p.sample);
  return `<h1>${L('The people and pets he loves', '他最亲的人和宠物')}</h1><p class="intro">${L('Fill in what you know; leave the rest blank. The app only asks about what is here. Leave out anyone he would find painful to be asked about.', '知道的就填，不知道的留空，只会问这里有的内容。会让他难过的人，就不要放进来。')}</p>
  <div class="row"><button class="main" id="addp">${L('Add a person', '加一位家人')}</button><button class="second" id="adda">${L('Add a pet', '加一只宠物')}</button>${!P.length ? `<button class="second" id="sample">${L('Try with a made-up family', '先用虚构的一家人试试')}</button>` : ''}${sample ? `<button class="second" id="unsample">${L('Remove the made-up family', '删掉虚构的一家人')}</button>` : ''}</div>
  <div class="cards">${P.map(p => { const pet = p.kind === 'pet', i = p.id, R = pet ? PETS : RELATIONS; return `<article data-id="${i}"><div class="photoline">${S.safeSrc(p.photo) ? `<img src="${S.safeSrc(p.photo)}" alt="">` : ''}${upload('ph-' + i, p.photo ? L('Change photo', '换照片') : L('Add photo', '加照片'), 'image/*')}${p.sample ? `<small>${L('Made up', '虚构')}</small>` : ''}</div>
    ${field('nm-' + i, L('Name', '名字'), p.name || '')}${select('rl-' + i, pet ? L('Animal', '动物') : L('He or she is his…', '是他的……'), p.relation, [['', '—'], ...Object.entries(R).map(([k, v]) => [k, T(v)])])}
    <div class="three">${select('mo-' + i, L('Birth month', '出生月'), p.month, [['', '—'], ...MONTHS.map((m, j) => [j + 1, T(m)])])}${select('dy-' + i, L('Day', '日'), p.day, [['', '—'], ...[...Array(31)].map((_, j) => [j + 1, j + 1])])}${field('yr-' + i, L('Year', '年'), p.year || '', 'inputmode="numeric" maxlength="4"')}</div>
    ${pet ? '' : field('tl-' + i, L('Phone', '电话'), p.phone || '', 'type="tel"')}<button class="ghost del" id="rm-${i}">${L('Remove', '删除')}</button></article>`; }).join('')}</div>`;
}
function bFacts() {
  const add = (kind, x = {}) => { const id = S.newId(); S.put('people/' + id, { kind, name: '', made: Date.now() + Math.random(), ...x }); return id; };
  $('#addp').onclick = () => { const i = add('person'); $('#nm-' + i)?.focus(); }; $('#adda').onclick = () => { const i = add('pet'); $('#nm-' + i)?.focus(); };
  if ($('#sample')) $('#sample').onclick = () => SAMPLE.forEach((p, i) => add(p.kind, { ...p, sample: true, made: i })); if ($('#unsample')) $('#unsample').onclick = () => S.people().filter(p => p.sample).forEach(p => S.del('people/' + p.id));
  for (const p of S.people()) {
    const i = p.id, set = x => { const { id, ...cur } = S.people().find(q => q.id === i) || {}; S.put('people/' + i, { ...cur, ...x }); }, n = v => +v || null;
    on('nm-' + i, v => set({ name: v })); on('rl-' + i, v => set({ relation: v })); on('mo-' + i, v => set({ month: n(v) })); on('dy-' + i, v => set({ day: n(v) })); on('yr-' + i, v => set({ year: v > 1900 && v <= new Date().getFullYear() ? +v : null })); on('tl-' + i, v => set({ phone: v }));
    upl('ph-' + i, S.savePhoto, src => set({ photo: src })); const d = $('#rm-' + i); d.onclick = () => { if (d.dataset.sure) S.del('people/' + i); else { d.dataset.sure = 1; d.textContent = L('Tap again to remove', '再按一次就删除'); } };
  }
}

// ---- Family videos ----
function pVideos() {
  const V = S.list('videos');
  return `<h1>${L('Turn a family video into a game', '把家里的影片变成游戏')}</h1><p class="intro">${L('Add a short clip, play it, and stop where you want to ask something. For him it will pause there and ask.', '加一段短片，播放，在想提问的地方停下来。他看的时候，就会在那里停下来问他。')}</p>
  <div class="row">${upload('vid', L('Add a video', '加影片'), 'video/*')}<span class="small">${S.store.shared ? L('Up to 32 MB: about 30 seconds from a phone.', '最大 32 MB，手机拍大约 30 秒。') : ''}</span></div>
  <div class="cards wide">${V.map(v => `<article><div class="row"><b class="grow">${esc(v.title)}</b><small>${L(`${v.stops?.length || 0} questions`, `${v.stops?.length || 0} 个问题`)}</small></div>${videoOpen === v.id ? `<video id="ed" controls playsinline></video><button class="main" id="stopq">${L('Ask a question here', '在这里提问')}</button>` : `<button class="second" id="op-${v.id}">${L('Open and add questions', '打开，加问题')}</button>`}
    ${(v.stops || []).map((q, j) => `<div class="q"><small>${L('Stops at', '停在')} ${q.t.toFixed(1)}s</small>${field(`q-${v.id}-${j}`, L('Question', '问题'), q.q)}${field(`a-${v.id}-${j}`, L('Right answer', '正确答案'), q.a)}<div class="two2">${field(`w0-${v.id}-${j}`, L('Another choice', '别的选项'), q.wrong?.[0] || '')}${field(`w1-${v.id}-${j}`, L('Another choice', '别的选项'), q.wrong?.[1] || '')}</div><button class="ghost del" id="dq-${v.id}-${j}">${L('Remove question', '删除问题')}</button></div>`).join('')}<button class="ghost del" id="dv-${v.id}">${L('Remove video', '删除影片')}</button></article>`).join('')}</div>
  <h2>${L('Already inside', '已经有的')}</h2><p>${L('Four animated stories: the market, the bus stop, soup on the stove, and the pond. Colours, numbers and animals change each time.', '四个动画故事：菜市场、等巴士、炉子上的汤、池塘边。每次的颜色、数字和动物都不一样。')}</p>`;
}
function bVideos() {
  upl('vid', S.saveVideo, (src, f) => { const id = S.newId(); videoOpen = id; S.put('videos/' + id, { title: f.name.replace(/\.\w+$/, '').slice(0, 60), src, stops: [] }); });
  for (const v of S.list('videos')) {
    const set = x => { const { id, ...cur } = S.list('videos').find(q => q.id === v.id); S.put('videos/' + v.id, { ...cur, ...x }); }, stops = () => structuredClone(S.get('videos/' + v.id).stops || []);
    if ($('#op-' + v.id)) $('#op-' + v.id).onclick = () => { videoOpen = v.id; draw(); };
    if (videoOpen === v.id) { const e = $('#ed'); S.videoUrl(v.src).then(u => { e.src = u; if (bVideos.at) e.currentTime = bVideos.at; }).catch(() => {}); $('#stopq').onclick = () => { e.pause(); bVideos.at = e.currentTime; set({ stops: [...stops(), { t: Math.max(.5, e.currentTime), q: '', a: '', wrong: ['', ''] }] }); $(`#q-${v.id}-${stops().length - 1}`)?.focus(); }; }
    (v.stops || []).forEach((q, j) => { const ed = f => { const a = stops(); f(a[j]); set({ stops: a }); }, k = `${v.id}-${j}`; on('q-' + k, x => ed(o => o.q = x)); on('a-' + k, x => ed(o => o.a = x)); on('w0-' + k, x => ed(o => o.wrong[0] = x)); on('w1-' + k, x => ed(o => o.wrong[1] = x)); $('#dq-' + k).onclick = () => set({ stops: stops().filter((_, m) => m !== j) }); });
    const d = $('#dv-' + v.id); d.onclick = () => { if (d.dataset.sure) S.del('videos/' + v.id); else { d.dataset.sure = 1; d.textContent = L('Tap again to remove', '再按一次就删除'); } };
  }
}

// ---- Set up ----
function pSetup() {
  const s = S.settings();
  return `<h1>${L('Set up', '设置')}</h1><h2>${L('About him', '关于他')}</h2><div class="grid">${field('dzh', L('What you call him (Chinese)', '你怎么叫他(中文)'), s.dad.zh)}${field('den', L('What you call him (English)', '你怎么叫他(英文)'), s.dad.en)}${field('dph', L('His phone number', '他的电话'), s.dadPhone || '', 'type="tel"')}${select('lng', L('His language', '他用的语言'), s.lang, [['zh', '中文'], ['en', 'English']])}</div>
  <h2>${L('Calls that always work on his side', '他那边随时可以打的电话')}</h2><div class="grid">${field('cn', L('Who he calls first', '第一个打给谁'), s.callName)}${field('cp', L('Their number', '电话号码'), s.callPhone, 'type="tel"')}${field('em', L('Emergency number in your country', '你们国家的紧急电话'), s.emergency, 'type="tel" placeholder="999 / 995 / 112 / 120"')}</div>
  <h2>${L('Tea time', '喝茶时间')}</h2><div class="grid">${select('len', L('How long', '长度'), s.length, [[4, L('Short: 4 rounds', '短：4 题')], [7, L('Normal: 7 rounds', '一般：7 题')], [10, L('Long: 10 rounds', '长：10 题')]])}${select('cur', L('Money', '钱币'), s.cur, [['$', '$'], ['RM', 'RM'], ['S$', 'S$'], ['¥', '¥'], ['NT$', 'NT$'], ['HK$', 'HK$'], ['£', '£']])}<label class="check" for="vo"><input id="vo" type="checkbox" ${s.voice ? 'checked' : ''}><span>${L('Read questions aloud', '把题目念出来')}</span></label></div>
  <h2>${L('What is stored', '存了什么')}</h2><p>${S.store.shared ? L('Family facts, photos, videos and play records are saved with this private page. Anyone you share the page with can see them.', '家人资料、照片、影片和游戏记录，都存在这个私人页面里。你把页面分享给谁，谁就看得到。') : L('Everything stays in this browser. Clearing the browser removes it.', '所有资料只存在这个浏览器，清除浏览器就没了。')} ${L('It records only what he does in this app: no location, calls or other apps.', '只记录他在这里做的事，不记录位置、通话或其他应用。')}</p>`;
}
function bSetup() {
  const save = S.saveSettings, dad = x => save({ dad: { ...S.settings().dad, ...x } });
  on('dzh', v => dad({ zh: v || '爸' })); on('den', v => dad({ en: v || 'Dad' })); on('dph', v => save({ dadPhone: v })); on('lng', v => save({ lang: v })); on('cn', v => save({ callName: v }));
  const guard = x => { const s = { ...S.settings(), ...x }; save({ ...x, ...(s.maxStep === 5 && !(s.callPhone && s.emergency) ? { maxStep: 4 } : {}) }); };
  on('cp', v => guard({ callPhone: v })); on('em', v => guard({ emergency: v })); on('len', v => save({ length: +v })); on('cur', v => save({ cur: v })); on('vo', v => save({ voice: v }));
}
