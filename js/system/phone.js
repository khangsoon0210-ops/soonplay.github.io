// What the Android app adds: reminders that ring while the app is closed, sharing, and saving a backup file.
// On the web these fall back to copying, or to nothing.
import * as S from './store.js';
import { dayKey } from './nudge.js';
import { link, role } from './link.js';
import { KINDS } from './daily.js';
import { T } from './ui.js';
const A = self.AndroidApp;
export const native = !!A?.remind;

// The phone only needs to know when to ring, what to say, and what is already done.
export function remindPlan(now = new Date()) {
  if (link.on && role() === 'family') return { day: dayKey(now), played: true, times: [], tasks: [] }; // only the player's phone rings
  if (!S.settings().who) return { day: dayKey(now), played: true, times: [], tasks: [] };               // not set up yet: stay quiet
  const s = S.settings(), day = dayKey(now), done = S.get('done/' + day) || {};
  const played = S.sessions().some(x => dayKey(new Date(x.start)) === day && x.items?.some(i => i.r !== 'read'));
  return { day, played, title: T(s.call), text: T(s.msg), times: s.times, gap: Math.max(1, Math.round(s.gapMin)), steps: Math.min(3, s.maxStep),
    tasks: S.list('tasks').filter(t => /^\d\d:\d\d$/.test(t.time || '')).map(t => ({ id: t.id, time: t.time, days: t.days || [], date: t.date || '', text: `${KINDS[t.kind]?.[0] || '⭐'} ${t.name || T((KINDS[t.kind] || KINDS.other)[1])}`, done: !!done[t.id] })) };
}
let sent = '';
export function syncReminders() { if (!native || !S.store.ready) return; const j = JSON.stringify(remindPlan()); if (j !== sent) { sent = j; A.remind(j); } }
export const canNotify = () => !native || A.canNotify();
export const askNotify = () => A?.askNotify();
// Without this, Android may ring many minutes late. Older copies of the Android app cannot answer, so nothing is asked there.
export const canExact = () => !A?.canExact || A.canExact();
export const askExact = () => A?.askExact();
export const canAddVoice = !!A?.askVoice;
export const askVoice = () => A?.askVoice();
// `f` runs when the phone's answers to the questions above may have changed.
export const onPhone = f => { addEventListener('phone', f); return () => removeEventListener('phone', f); };

export async function share(text) {
  if (native) { A.share(text); return 'shared'; }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch { return 'failed'; }
}
export const canSave = () => native || !self.claude;
export function saveFile(name, text) {
  if (native) return A.save(name, text);
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
