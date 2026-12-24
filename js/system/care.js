// Things only a person can switch on in the phone's own settings. Each box says what goes wrong without it, and goes away once it is done.
import { $, L, lang, icon } from './ui.js';
import * as S from './store.js';
import { native, canNotify, askNotify, canExact, askExact, canAddVoice, askVoice } from './phone.js';
import { voiceState, speak } from './sound.js';
import { link, role } from './link.js';

const theirs = () => link.on && role() === 'family';       // your own linked phone neither reads aloud nor rings
const box = (id, text, button) => `<div class="ask"><p>${text}</p>${button ? `<button class="main" id="${id}">${button}</button>` : ''}</div>`;
export const mute = () => !theirs() && S.settings().voice && [...new Set([S.settings().lang, lang()])].find(l => voiceState(l) === 'missing') || '';

export function careVoice() {
  const l = mute(); if (!l) return ''; const n = l === 'zh' ? L('Chinese', '中文') : L('English', '英文');
  return box('c-voice', L(`This phone has no ${n} voice yet, so questions are not read aloud.`, `这台手机还没有${n}语音，题目不会念出来。`) + L(' ', '') + (canAddVoice ? L(`On the next page, download the ${n} voice, then come back.`, `在下一页下载${n}语音，再回来这里。`) : L('Add it in the phone or computer settings, under text-to-speech.', '请到手机或电脑的设置里，找"文字转语音"来添加。')), canAddVoice ? L('Add the voice', '添加语音') : '');
}
export const careRing = () => !native || theirs() ? '' : !canNotify() ? box('c-note', L('Allow notifications so this phone can ring when the app is closed.', '请允许通知，这样应用关着时手机也会响。'), L('Allow', '允许'))
  : !canExact() ? box('c-exact', L('Reminders may ring late on this phone. On the next page, turn on "Alarms & reminders".', '这台手机的提醒可能会迟到。在下一页，打开"闹钟和提醒"。'), L('Ring on time', '准时响')) : '';
export const hearIt = () => mute() ? '' : `<button class="second" id="c-try">${icon('sound')} ${L('Try the voice', '听听声音')}</button>`;
export function bindCare() {
  for (const [id, f] of [['c-voice', askVoice], ['c-note', askNotify], ['c-exact', askExact], ['c-try', () => speak(L('Hello. Shall we have some tea?', '你好，一起喝杯茶吧。'), true)]]) if ($('#' + id)) $('#' + id).onclick = f;
}
