// Scrambles family data on the phone, before it is sent. The server only ever holds unreadable text.
//  - each family has one random 256-bit key, which never leaves its phones unprotected
//  - a pairing code protects that key for a few minutes while the second phone joins
const enc = new TextEncoder(), dec = new TextDecoder(), C = crypto.subtle;
export const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const randomKey = () => b64(crypto.getRandomValues(new Uint8Array(32)));
export const randomId = (n = 24) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghijklmnopqrstuvwxyz234567'[x & 31]).join('');
export const useKey = raw => C.importKey('raw', unb64(raw), 'AES-GCM', false, ['encrypt', 'decrypt']);

// `where` is mixed in, so a scrambled record cannot be moved to another place unnoticed.
export async function seal(key, value, where) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await C.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(where) }, key, enc.encode(JSON.stringify(value)))), out = new Uint8Array(12 + ct.length);
  out.set(iv); out.set(ct, 12); return b64(out);
}
export async function unseal(key, text, where) {
  const u = unb64(text); return JSON.parse(dec.decode(await C.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: enc.encode(where) }, key, u.subarray(12))));
}

// No 0/O or 1/I/L, so a code can be read out over the phone. 31^8 is about 850 billion codes, each good for 15 minutes.
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function newCode() { let s = ''; while (s.length < 8) { const x = crypto.getRandomValues(new Uint8Array(1))[0]; if (x < 248) s += ABC[x % 31]; } return s; }
export const cleanCode = s => String(s).toUpperCase().replace(/[^0-9A-Z]/g, '');
export const goodCode = s => s.length === 8 && [...s].every(c => ABC.includes(c));
// One slow calculation turns the code into two unrelated things: where to look, and the key that opens it.
export async function fromCode(code, salt = 'tea-time/pairing/v1') {
  const base = await C.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await C.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 600000 }, base, 512));
  return { id: [...bits.subarray(0, 20)].map(x => x.toString(16).padStart(2, '0')).join(''), key: await useKey(b64(bits.subarray(32))), raw: b64(bits.subarray(32)) };
}
