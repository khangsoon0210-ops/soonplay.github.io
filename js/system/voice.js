// A family member's own voice, up to 15 seconds, played with the reminders instead of the phone's voice.
import * as S from './store.js';
const MAX = 15000, OK = /^data:audio\/[\w.+-]+(;\s?codecs=[\w.,"-]+)?;base64,[A-Za-z0-9+/=]+$/;
let rec = null, audio = null, timer = 0;
export const canRecord = () => !self.claude && !!navigator.mediaDevices?.getUserMedia && !!self.MediaRecorder;
export const recording = () => !!rec;
export const voice = () => { const v = S.get('app/voice'); return v && OK.test(v.src || '') ? v.src : ''; };
export function stopVoice() { audio?.pause(); audio = null; }
export async function playVoice() { stopVoice(); const v = voice(); if (!v) return false; audio = new Audio(v); try { await audio.play(); return true; } catch { return false; } }

// Resolves when recording has started; `done` runs once it has stopped and been saved.
export async function startRecord(done) {
  stopVoice(); const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)), bits = [];
  rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 });
  rec.ondataavailable = e => { if (e.data.size) bits.push(e.data); };
  rec.onstop = () => {
    clearTimeout(timer); stream.getTracks().forEach(t => t.stop()); const blob = new Blob(bits, { type: rec.mimeType || type || 'audio/webm' }); rec = null;
    if (blob.size < 800) return done(false);
    const r = new FileReader(); r.onload = () => { S.put('app/voice', { src: r.result, at: Date.now() }); done(!!voice() && S.store.error !== 'full'); }; r.onerror = () => done(false); r.readAsDataURL(blob);
  };
  rec.start(); timer = setTimeout(stopRecord, MAX);
}
export function stopRecord() { if (rec?.state === 'recording') rec.stop(); }
