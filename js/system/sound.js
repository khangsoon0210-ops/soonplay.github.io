// Reading aloud and the reminder bell.
import { settings } from './store.js';
import { lang } from './ui.js';
import { stopVoice } from './voice.js';
let tts = null, asking = !!self.claude?.use, ctx, ring = 0, turn = 0, tuneOut = null, tuneEnd = 0;
if (asking) self.claude.use('tts').then(t => { tts = t; }).catch(() => {}).then(() => { asking = false; });
self.speechSynthesis?.addEventListener?.('voiceschanged', () => dispatchEvent(new Event('phone')));
// Can this language be read aloud here? 'ok' | 'missing' | 'wait' (not known yet)
export function voiceState(l = lang()) {
  const A = self.AndroidApp; if (A) return A.voice ? A.voice(l) : 'ok';
  if (tts) return 'ok'; if (asking) return 'wait'; if (!self.speechSynthesis) return 'missing';
  const vs = speechSynthesis.getVoices(); return !vs.length ? 'wait' : vs.some(v => v.lang.toLowerCase().startsWith(l)) ? 'ok' : 'missing';
}
export function hush() { stopTune(); stopVoice(); self.AndroidApp?.hush(); try { tts?.stop(); } catch {} self.speechSynthesis?.cancel(); }
export async function speak(text, force = false) {
  if (!text || (!settings().voice && !force)) return;
  text = text.replace(/_+/g, lang() === 'zh' ? '，什么？' : ', what?').replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ' ');
  hush(); const mine = ++turn;
  if (self.AndroidApp?.speak(text, lang())) return;   // the phone's own voice, in the Android app
  if (tts) try { if (mine !== turn) return; await tts.speak(text, { language: lang(), rate: .85 }); return; } catch (e) { if (['interrupted', 'viewer_stopped', 'replaced'].includes(e?.code)) return; }
  if (!self.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text), want = lang() === 'zh' ? 'zh' : 'en';
  u.lang = want === 'zh' ? 'zh-CN' : 'en-GB'; u.rate = .85;
  const v = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(want)); if (v.length) u.voice = v.find(x => /cn|hans/i.test(x.lang)) || v[0];
  speechSynthesis.speak(u);
}
// A tune on a soft bell sound. onBeat(i) runs as each note starts, so the picture can dance along.
export function stopTune() { clearInterval(tuneEnd); tuneEnd = 0; if (tuneOut) { try { tuneOut.disconnect(); } catch {} tuneOut = null; } }
export function playTune(notes, bpm, onBeat = () => {}) {
  stopTune(); wake(); if (!ctx) return false;
  const out = tuneOut = ctx.createGain(), t0 = ctx.currentTime + .15, sec = 60 / bpm; out.gain.value = .5; out.connect(ctx.destination); let at = 0;
  const when = notes.map(([n, d]) => {
    const t = t0 + at * sec, f = 440 * 2 ** ((n - 69) / 12), len = Math.min(2.4, d * sec + .7); at += d;
    [[1, .5], [2, .16], [3, .05]].forEach(([k, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = k === 1 ? 'triangle' : 'sine'; o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); });
    return t;
  });
  let i = 0; tuneEnd = setInterval(() => { while (i < when.length && ctx.currentTime >= when[i]) onBeat(i++); if (ctx.currentTime > t0 + at * sec) { clearInterval(tuneEnd); onBeat(-1); } }, 40); return true;
}
export function wake() { try { ctx ||= new (self.AudioContext || self.webkitAudioContext)(); ctx.resume(); } catch {} }
function note(f, at, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(.001, at + 1.4); o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 1.5);
}
export function chime(loud = false) { wake(); if (ctx?.state === 'closed' || !ctx) return; [523, 659, 784].forEach((f, i) => note(f, ctx.currentTime + i * .28, loud ? .5 : .14)); }
// Rings for 30 seconds at most, and always stops when the screen changes.
export function startRing() { stopRing(); let n = 0; chime(true); ring = setInterval(() => { if (++n > 10) return stopRing(); chime(true); }, 2800); }
export function stopRing() { clearInterval(ring); ring = 0; }
export function drum() {
  wake(); if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(62, t + .16);
  g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .45);
}
// A wooden piece set down on a board; taking one gives a double knock.
function knock(two) { [0, ...(two ? [.09] : [])].forEach(d => { const t = ctx.currentTime + d, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(150, t + .05); g.gain.setValueAtTime(.34, t); g.gain.exponentialRampToValueAtTime(.001, t + .13); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .15); }); }
// Small, soft rewards. Nothing ever sounds like a mistake.
export function sfx(k) {
  if (!settings().sound) return; wake(); if (!ctx) return;
  const t = ctx.currentTime, n = { good: [[784, 0], [1047, .11]], tick: [[660, 0]], meow: [[620, 0], [880, .09], [560, .24]], card: [[523, 0], [659, .13], [784, .26], [1047, .42]] }[k] || []; if (k === 'put' || k === 'take') return knock(k === 'take'); n.forEach(([f, d]) => note(f, t + d, .11));
}
