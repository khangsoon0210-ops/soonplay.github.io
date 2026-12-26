// Thinks beside the page, so the pieces keep moving smoothly.
import * as chess from './chess.js';
import * as xiangqi from './xiangqi.js';
import { think } from './brain.js';
self.onmessage = e => { const { id, kind, s, o } = e.data; self.postMessage({ id, m: think(kind === 'chess' ? chess : xiangqi, s, o) }); };
