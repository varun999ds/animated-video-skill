// The only code to write per film: palette, one scene per script line, events. API: references/QUICK_LIBRARY.md
import { DUR, L, NOCAP, C, wordAt, ev, cut, start, seg, eio, lerp, pop, wave, circle, rect, text, label, at } from './engine.js';

Object.assign(C, { night: '#1D2052', sun: '#FFC84A', cream: '#FFF4E2' });

const bg = () => rect(0, 0, 1080, 1920, C.night);
const S0 = (t) => bg() + circle(540, 800 + wave(t, 12) * 20, 200, C.sun);
const S1 = (t) => bg() + circle(540, 800, 200 * pop(t, L[1].start), C.cream) + label(540, 450, 'TAG', 'headline', seg(t, L[1].start + .2, L[1].start + .7));
// the ending question (ENGAGEMENT.md): easy to answer, shown by the picture
const Q = (t) => bg() + circle(360, 800, 150 * pop(t, L[2].start), C.sun) + circle(720, 800, 150 * pop(t, L[2].start + .5), C.cream);
// last scene: end exactly on frame 0 so the film loops
const S3 = (t) => { const u = eio(seg(t, DUR - 1, DUR - .04)); return bg() + circle(540, lerp(1100, 800 + wave(t, 12) * 20, u), 200, C.sun); };

ev(wordAt(1, /./), 'pop');
await start({ scenes: [S0, S1, Q, S3], focus: [null, [540, 800], [540, 800], null] });
