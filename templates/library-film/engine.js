// Shared engine for library-style films: data, maths, SVG helpers, captions, transitions, loop, events.
// Do not rewrite this per film (and no need to read it): the API is listed in references/QUICK_LIBRARY.md.
const J = async (u) => (await fetch(u)).json();
export const [script, linesJ, words] = await Promise.all([J('script.json'), J('data/lines.json'), J('data/words.json')]);
export const DUR = linesJ.duration, L = linesJ.lines, NOCAP = new URLSearchParams(location.search).has('nocap');
export const C = { night: '#1D2052', ring2: '#30367C', sun: '#FFC84A', cream: '#FFF4E2', mist: '#9298D4' };     // films overwrite with Object.assign(C, {...})
export const wordAt = (line, re, nth = 0) => { const m = words.filter((w) => w.line === line && re.test(w.w)); return m[nth] ? m[nth].s : L[line].start; };
let uid = 0;
export const nid = (p) => p + (uid++);

// ---------- maths ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = (u) => u * u * (3 - 2 * u), eio = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), eo = (u) => 1 - Math.pow(1 - u, 3);
export const back = (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2);
export const pop = (t, a, d = .45) => (t < a ? 0 : back(seg(t, a, a + d)));
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const wave = (t, cycles, ph = 0) => Math.sin(2 * Math.PI * (cycles * t / DUR + ph));            // whole cycles per film: loops exactly

// ---------- drawing ----------
export const n2 = (v) => +v.toFixed(2);
export const circle = (x, y, r, fill, extra = '') => (r > 0 ? `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${fill}" ${extra}/>` : '');
export const rect = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(Math.max(0, w))}" height="${n2(Math.max(0, h))}" rx="${rx}" fill="${fill}" ${extra}/>`;
export const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const text = (x, y, s, size, fill, o = {}) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${size}" font-weight="${o.w || 600}" fill="${fill}" text-anchor="${o.a || 'middle'}" letter-spacing="${o.ls || 0}">${s}</text>`;
export const group = (tf, body) => `<g transform="${tf}">${body}</g>`;
export const at = (x, y, s, body, rot = 0) => (s > 0.001 ? group(`translate(${n2(x)} ${n2(y)}) rotate(${n2(rot)}) scale(${s.toFixed(4)})`, body) : '');
// one shade step: shade shape underneath, base shifted to the upper left and clipped to it
export const ball = (x, y, r, base, shade) => { const id = nid('b'); return `<clipPath id="${id}">${circle(x, y, r, '#000')}</clipPath>${circle(x, y, r, shade)}<g clip-path="url(#${id})">${circle(x - r * .16, y - r * .18, r, base)}</g>`; };
export const halo = (x, y, r, a = C.ring1, b = C.ring2) => circle(x, y, r * 1.75, a) + circle(x, y, r * 1.36, b);
export const label = (x, y, tag, main, u, o = {}) => { if (u <= 0 || NOCAP) return ''; const id = nid('w'), W = o.width || 620, a = o.a || 'middle', x0 = a === 'middle' ? x - W / 2 : a === 'end' ? x - W : x;
  return `<clipPath id="${id}">${rect(x0, y - 70, W * eo(clamp(u)), 160, '#000')}</clipPath><g clip-path="url(#${id})">${text(x, y - 14, tag, 30, o.tag || C.sun, { a, ls: 3 })}${text(x, y + 50, main, o.size || 58, o.fill || C.cream, { a, w: 700 })}</g>`; };
export const dots = (x1, y1, x2, y2, t, u, col = C.sun, r = 6, gap = 38) => { const len = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(len / gap); let o = ''; const flow = (t * 1.6) % 1;
  for (let i = 0; i < n; i++) { const k = (i + flow) / n; if (k > u) continue; o += circle(lerp(x1, x2, k), lerp(y1, y2, k), r * clamp(k * 8) * clamp((1 - k) * 8), col); } return o; };

function capChunks() {
  const out = []; let k = 0;
  script.lines.forEach((ln, i) => { const mine = words.filter((w) => w.line === i); let j = 0;
    ln.caps.split('|').map((c) => c.trim()).forEach((c) => { const n = c.split(/\s+/).length, ws = mine.slice(j, j + n); j += n; if (ws.length) out.push({ text: c, s: ws[0].s, e: ws[ws.length - 1].e }); k++; }); });
  out.forEach((c, i) => { const nx = out[i + 1]; c.t0 = Math.max(0, c.s - .08); c.t1 = nx ? Math.min(nx.s - .08, c.e + .6) : DUR - .08; });
  return out;
}
const CAPS = capChunks();
const meas = document.createElement('canvas').getContext('2d');
export function caption(t) {
  const c = CAPS.find((c) => t >= c.t0 && t < c.t1); if (!c || NOCAP) return '';
  meas.font = '600 56px Jost'; const w0 = meas.measureText(c.text).width, size = Math.min(56, 56 * 800 / w0), w = Math.min(800, w0);
  const u = eo(seg(t, c.t0, c.t0 + .16)), id = nid('c'), y = 1300;
  return `<clipPath id="${id}">${rect(60, y, w + 90, 100, '#000')}</clipPath><g clip-path="url(#${id})">${group(`translate(0 ${n2(100 * (1 - u))})`,
    rect(60, y, w + 70, 100, C.night, 18) + rect(78, y + 22, 8, 56, C.sun, 4) + text(106, y + 69, c.text, n2(size), C.cream, { a: 'start' }))}</g>`;
}


// ---------- film ----------
export const EV = [];
export const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
export const cut = (i) => L[i].start - .2;
const TR = .55;
// scenes: one function (t) -> svg per line. focus[i] = [x, y] opens scene i inside a growing ring; null = hard hand-over
// (use null for the last scene and animate it back to frame 0 yourself, so the film loops). hud(t) draws above the scenes.
export async function start({ scenes, focus = [], hud = () => '', font = '700 40px Jost' }) {
  const N = scenes.length;
  const render = (t) => {
    uid = 0; t = clamp(t, 0, DUR);
    let i = 0; while (i < N - 1 && t >= cut(i + 1)) i++;
    let o;
    if (i > 0 && focus[i] && t < cut(i) + TR) {
      const u = eio(seg(t, cut(i), cut(i) + TR)), [fx, fy] = focus[i], R = lerp(0, Math.hypot(Math.max(fx, 1080 - fx), Math.max(fy, 1920 - fy)) + 40, u), id = nid('t');
      o = scenes[i - 1](t) + `<clipPath id="${id}">${circle(fx, fy, R, '#000')}</clipPath><g clip-path="url(#${id})">${scenes[i](t)}</g>` + circle(fx, fy, R, 'none', `stroke="${C.sun}" stroke-width="12"`);
    } else o = scenes[i](t);
    document.getElementById('s').innerHTML = o + hud(t) + caption(t);
  };
  for (let i = 1; i < N; i++) ev(cut(i), 'whoosh', { dur: TR });
  await document.fonts.load(font); await document.fonts.ready;
  Object.assign(window, { DUR, EV, render, READY: true });
  render(0);
}
