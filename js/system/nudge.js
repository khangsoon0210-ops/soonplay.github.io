// The reminder ladder, as plain functions so it can be tested and later reused in the Android app.
//  1 soft banner · 2 family photo + message · 3 full-screen ring · 4 family is told to call · 5 stay-here time
// Every reminder ends: when they play, when the family stops it, or when the last step runs out.
export const DEFAULTS = {
  who: '', call: null, loves: [], work: '', off: [], lang: 'zh', length: 7, cur: '$', voice: true, sound: true,
  times: ['10:00', '16:00'], maxStep: 4, gapMin: 10, stayMin: 3,
  msg: null,
  callName: '', callPhone: '', emergency: '', facePhoto: '', phone: '', pin: '', size: 1,
};
export const gapMs = s => s.gapMin * 60000;
const hm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const step = (n, s, now) => ({ ...n, step: s, stepAt: now, snoozed: 0, log: [...n.log, { step: s, at: now }] });
export function start(prev, now, by, key = '') {
  const fired = [...(prev?.fired || []), ...(key ? [key] : [])].slice(-12);
  return step({ id: now, by, status: 'active', startedAt: now, fired, log: [] }, 1, now);
}
export const stop = (n, now, status = 'stopped') => ({ ...n, status, endedAt: now });
export const next = (n, now, s) => n.step >= s.maxStep ? stop(n, now, 'ended') : step(n, n.step + 1, now);
export const snooze = (n, now) => ({ ...n, snoozed: now });

// Left hanging because the app was closed: over an hour past its next step, or six when the family sent it by hand.
export const stale = (n, now, s) => n?.status === 'active' && now - n.stepAt > (n.step === 5 ? s.stayMin * 60000 : gapMs(s)) + (n.by === 'time' ? 1 : 6) * 36e5;

// lastPlayed = when they last answered something. Returns the same object when nothing changes.
export function tick(n, now, s, lastPlayed = 0) {
  if (!n || n.status !== 'active') return n;
  if (lastPlayed > n.startedAt) return stop(n, now, 'done');
  if (stale(n, now, s)) return stop(n, now, 'ended');
  const wait = n.step === 5 ? s.stayMin * 60000 : gapMs(s);
  return now - n.stepAt >= wait ? next(n, now, s) : n;
}
// After "Later" the ring comes back once, halfway to the next step.
export const showing = (n, now, s) => !!n && n.status === 'active' && (!n.snoozed || (n.step === 3 && now - n.snoozed >= gapMs(s) / 2));

// Which set time (if any) should start a reminder now: within an hour of it, not played yet today, not used already.
export function due(n, now, s, playedToday) {
  if (playedToday || n?.status === 'active') return null;
  const d = new Date(now), cur = hm(d), mins = t => +t.slice(0, 2) * 60 + +t.slice(3);
  for (const t of s.times) { const key = `${dayKey(d)} ${t}`, late = mins(cur) - mins(t); if (t && late >= 0 && late < 60 && !n?.fired?.includes(key)) return key; }
  return null;
}
