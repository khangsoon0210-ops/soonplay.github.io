// Reading aloud and the reminder bell.
import { settings } from './store.js';
import { lang } from './ui.js';
let tts = null, ctx, ring = 0;
if (self.claude?.use) self.claude.use('tts').then(t => { tts = t; }).catch(() => {});
export function hush() { self.AndroidApp?.hush(); try { tts?.stop(); } catch {} self.speechSynthesis?.cancel(); }
export async function speak(text, force = false) {
  if (!text || (!settings().voice && !force)) return;
  text = text.replace(/_+/g, lang() === 'zh' ? '，什么？' : ', what?').replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ' ');
  hush();
  if (self.AndroidApp?.speak(text, lang())) return;   // the phone's own voice, in the Android app
  if (tts) try { await tts.speak(text, { language: lang(), rate: .85 }); return; } catch (e) { if (['interrupted', 'viewer_stopped', 'replaced'].includes(e?.code)) return; }
  if (!self.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text), want = lang() === 'zh' ? 'zh' : 'en';
  u.lang = want === 'zh' ? 'zh-CN' : 'en-GB'; u.rate = .85;
  const v = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(want)); if (v.length) u.voice = v.find(x => /cn|hans/i.test(x.lang)) || v[0];
  speechSynthesis.speak(u);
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
// Small, soft rewards. Nothing ever sounds like a mistake.
export function sfx(k) {
  if (!settings().sound) return; wake(); if (!ctx) return;
  const t = ctx.currentTime, n = { good: [[784, 0], [1047, .11]], card: [[523, 0], [659, .13], [784, .26], [1047, .42]] }[k] || []; n.forEach(([f, d]) => note(f, t + d, .11));
}
