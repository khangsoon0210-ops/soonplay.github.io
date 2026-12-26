// A number for every piece on every square; combined, they tell positions apart quickly.
export function zob(squares, kinds) { let x = 0x2F6E2B1; const t = Int32Array.from({ length: squares * (kinds * 2 + 1) }, () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x; }); return (q, p) => t[q * (kinds * 2 + 1) + p + kinds]; }
