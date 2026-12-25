// EXAMPLE thumbnail art (Inside Out, "Why do your fingers wrinkle in water?"): five designs, 1080x1920.
// Copy the SHAPE into <project>/thumb/art.js and draw this video's own subject; do not reuse these pictures.
// The contract and the rules: references/THUMBNAILS.md. Imports point at the PROJECT's own engine (thumb/ -> ../src).
import { setCtx, ctx, C, TAU, rnd, rr, circle, ell, line } from '../src/core/lib.js';
import * as K from '../src/core/kit.js';

let T, W, H, fill, grad, glow, at, head;
export function setup(api) { T = api; ({ W, H, fill, grad, glow, at, head } = api); setCtx(api.ctx); }

/** one deep wrinkle: a tapered, wavy fold with a lit lip beside it */
function fold(x, y0, len, w, phase, dark, light) {
  const side = (dx, wk, c, k = 1) => {
    const pts = [], back = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, px = x + dx + Math.sin(u * 6.4 + phase * 0.5) * w * 0.5, py = y0 + len * ((1 - k) / 2 + u * k), half = Math.pow(Math.sin(u * Math.PI), 0.65) * w * wk / 2;
      pts.push([px - half, py]); back.push([px + half, py]);
    }
    ctx.beginPath(); pts.concat(back.reverse()).forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  };
  side(-w * 0.1, 1.7, 'rgba(190,118,90,.32)'); side(w * 0.55, 0.75, light, 0.74); side(0, 0.95, dark);
}
/** big shaded fingertip: (0,0) = top of the tip, width w, length h; wr = wrinkled */
function finger(w, h, wr = true, tone = ['#C98466', '#EDBC9B', '#F6CFB2', '#DEA282']) {
  const path = () => rr(-w / 2, 0, w, h, [w / 2, w / 2, w * 0.2, w * 0.2]);
  path(); ctx.lineWidth = w * 0.075; ctx.strokeStyle = C.ink; ctx.stroke();
  path(); ctx.fillStyle = grad(-w / 2, 0, w / 2, 0, [[0, tone[0]], [0.28, tone[1]], [0.5, tone[2]], [0.78, tone[1]], [1, tone[3]]]); ctx.fill();
  ctx.save(); path(); ctx.clip();
  if (wr) {
    const F = [[-0.33, 0.36, 0.62, 0.05], [-0.2, 0.17, 0.98, 0.07], [-0.055, 0.12, 1.2, 0.08], [0.09, 0.14, 1.08, 0.078], [0.225, 0.22, 0.9, 0.068], [0.35, 0.46, 0.48, 0.046]];
    F.forEach(([fx, fy, len, fw], i) => fold(fx * w, fy * w, len * w, fw * w, i * 1.7, '#B97459', '#FCE3CE'));
    fold(-0.11 * w, 0.9 * w, 0.46 * w, 0.045 * w, 4, '#BE7C61', '#FCE3CE'); fold(0.18 * w, 1.05 * w, 0.42 * w, 0.04 * w, 2, '#BE7C61', '#FCE3CE');
  } else ell(-w * 0.2, w * 0.48, w * 0.07, w * 0.27, '#FFE3CD', 0.2);
  ctx.strokeStyle = '#B97558'; ctx.lineCap = 'round';
  for (const [yy, lw] of [[1.62, 0.028], [1.72, 0.016]]) { ctx.beginPath(); ctx.moveTo(-w * 0.34, w * yy); ctx.quadraticCurveTo(0, w * (yy + 0.09), w * 0.34, w * yy); ctx.lineWidth = w * lw; ctx.stroke(); }
  ctx.restore();
}
function bubbles(list) { for (const [x, y, r] of list) { circle(x, y, r, 'rgba(255,255,255,.28)'); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ell(x - r * 0.35, y - r * 0.38, r * 0.24, r * 0.14, '#fff', -0.7); } }
function foam(y, seed = 0) {
  for (let i = 0; i < 34; i++) circle(i * (W / 32) - 20, y + rnd(i + seed) * 40, 46 + rnd(i + seed + 9) * 52, i % 3 ? '#FFFFFF' : '#EAF8FF');
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, y + 55, W, H);
}
function qmark(x, y, size, c, rot) { at(x, y, 1, rot, () => head([{ t: '?', c }], 0, 0, size * 2, size)); }

// ---------- 1 · the giant raisin finger, out of the bath ----------
function d1() {
  fill(grad(0, 0, 0, H, [[0, '#0B6FD6'], [0.55, '#22B8EE'], [1, '#8BE3F7']]));
  const fx = 540, fy = 720, w = 610;
  ctx.save(); ctx.translate(fx, fy + w * 0.8);
  for (let i = 0; i < 20; i++) { ctx.rotate(TAU / 20); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2200, -120); ctx.lineTo(2200, 120); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fill(); }
  ctx.restore(); glow(fx, fy + w * 0.7, w * 1.2, '#FFFFFF', 0.65);
  at(fx, fy, 1, -0.08, () => finger(w, w * 3));
  foam(1540);
  bubbles([[130, 760, 62], [950, 640, 44], [985, 1260, 76], [100, 1330, 40]]); head(T.lines(undefined, [1.18]), 540, 450, 970, 250, { rot: -0.045 });
}
// ---------- 2 · x-ray: the nerves did it ----------
function d2() {
  fill('#050B16');
  const hx = 540, hy = 1255, s = 1.62;
  glow(hx, hy - 150 * s, 640 * s, '#1B7FB4', 0.75);
  ctx.strokeStyle = 'rgba(79,209,232,.09)'; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 90) line([[x, 0], [x, H]], 'rgba(79,209,232,.09)', 3);
  for (let y = 0; y < H; y += 90) line([[0, y], [W, y]], 'rgba(79,209,232,.09)', 3);
  ctx.save(); ctx.shadowColor = '#4FD1E8'; ctx.shadowBlur = 46; at(hx, hy, s, 0.06, () => K.xhand(0, 0, 1, 0, 1, 0.37)); ctx.restore();
  at(hx, hy, s, 0.06, () => { for (const [x, y] of [[-170, -222], [-62, -325], [-262, -50]]) { glow(x, y, 95, '#FFD43B', 0.95); circle(x, y, 17, '#fff'); } });
  head(T.lines([C.yellow, '#fff']), 540, 440, 960, 200);
}
// ---------- 3 · smooth against wrinkled ----------
function d3() {
  const mid = W / 2;
  ctx.fillStyle = '#FFD43B'; ctx.fillRect(0, 0, mid, H); ctx.fillStyle = '#6C35E0'; ctx.fillRect(mid, 0, mid, H);
  glow(W * 0.25, H * 0.55, 560, '#FFF3B0', 0.9); glow(W * 0.75, H * 0.55, 560, '#A98BFF', 0.9);
  const w = 400, y = 720;
  const lx = 270, rx = W - lx;
  at(lx, y, 1, 0.06, () => finger(w, w * 4, false)); at(rx, y, 1, -0.06, () => finger(w, w * 4, true));
  line([[mid, -20], [mid, H + 20]], '#fff', 18);
  const vy = 1180, vr = 118;
  circle(mid, vy + 10, vr + 12, C.ink); circle(mid, vy, vr + 12, '#fff'); circle(mid, vy, vr - 4, C.red);
  head([{ t: 'VS', c: '#fff' }], mid, vy + 4, vr * 1.35, vr * 1.05, { outline: false });
  head(T.lines(['#fff'], [1, 1.3]), mid, 455, 980, 175);
}
// ---------- 4 · a fingertip that turns into a tyre ----------
function d4() {
  fill(grad(0, 0, 0, H, [[0, '#FF6A2B'], [1, '#C81E3A']]));
  const fx = 540, fy = 720, w = 640, rot = 0.17;
  ctx.save(); ctx.globalAlpha = 0.16; for (let i = -12; i < 26; i++) line([[i * 150, H + 100], [i * 150 + H * 0.55, -100]], '#fff', 34); ctx.restore();
  glow(fx, fy + w * 0.7, w * 1.15, '#FFD43B', 0.75);
  at(fx, fy, 1, rot, () => {
    finger(w, w * 3.2);
    // the left half becomes rubber tread, joined along a zig-zag
    ctx.save(); rr(-w / 2, 0, w, w * 3.2, [w / 2, w / 2, 0, 0]); ctx.clip();
    const seam = () => { ctx.beginPath(); ctx.moveTo(-w, -w); ctx.lineTo(w * 0.04, -w); for (let i = 0; i <= 18; i++) ctx.lineTo((i % 2 ? 0.075 : -0.045) * w, i * w * 0.19); ctx.lineTo(-w, w * 3.5); ctx.closePath(); };
    seam(); ctx.fillStyle = grad(-w / 2, 0, 0, 0, [[0, '#111116'], [0.55, '#3D3D48'], [1, '#25252D']]); ctx.fill();
    ctx.save(); seam(); ctx.clip();
    line([[-w * 0.2, -50], [-w * 0.2, w * 3.2]], '#0B0B0F', w * 0.075);
    for (let i = -1; i < 17; i++) { const yy = i * w * 0.2; line([[-w * 0.2, yy + w * 0.13], [-w * 0.55, yy]], '#0B0B0F', w * 0.058); line([[-w * 0.2, yy + w * 0.13], [w * 0.12, yy]], '#0B0B0F', w * 0.058); }
    ctx.restore(); seam(); ctx.strokeStyle = '#fff'; ctx.lineWidth = w * 0.022; ctx.stroke(); ctx.restore();
  });
  const drops = [[130, 940, 46], [200, 1130, 28], [970, 1000, 40], [940, 1230, 24], [120, 1420, 30]];
  for (const [x, y, r] of drops) { ctx.save(); ctx.translate(x, y); ctx.rotate(0.4); ctx.scale(1.15, 1.15); K.drop(0, 0, r); ctx.restore(); }
  head(T.lines(undefined, [1, 1.15]), 540, 465, 990, 200, { rot: -0.04 });
}
// ---------- 5 · the shocked bather ----------
function d5() {
  fill(grad(0, 0, 0, H, [[0, '#0F9C8E'], [1, '#063E52']]));
  ctx.globalAlpha = 0.13; for (let x = 0; x < W + 180; x += 180) line([[x, 0], [x, H]], '#fff', 8); for (let y = 0; y < H + 180; y += 180) line([[0, y], [W, y]], '#fff', 8); ctx.globalAlpha = 1;
  const face = { x: 345, y: 1620, s: 2.05 };
  glow(face.x, face.y - 340 * face.s, 300 * face.s, '#BFF7EC', 0.55);
  const shirt = [C.shirt, C.shirtShade]; C.shirt = C.skin; C.shirtShade = C.skinShade;
  K.man({ ...face, eyes: 'wide', mouth: 'o', brow: 1.4 });
  [C.shirt, C.shirtShade] = shirt;
  // the hand, held up to the camera: dark rim first so it separates from the body
  const h = { x: 765, y: 1600, s: 1.3 };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; K.hand(h.x, h.y, h.s, 0, 0.14); ctx.restore();
  at(h.x, h.y, h.s, 0.14, () => {
    const F = [[-150, -70, 250, -0.13, 94], [-50, -95, 300, -0.04, 94], [52, -92, 285, 0.05, 94], [150, -60, 220, 0.16, 94], [-185, 90, 215, -0.95, 106]];
    F.forEach(([x, y, len, t, w]) => at(x, y, 1, t, () => [-0.24, 0.02, 0.26].forEach((dx, i) => fold(dx * w, -len + 4 + (i === 1 ? 0 : 20), i === 1 ? 150 : 108, w * 0.13, i * 2 + len, '#B97459', '#FCE3CE'))));
  });
  foam(1760, 3);
  qmark(900, 860, 250, '#fff', 0.25); head(T.lines(undefined, [1.15]), 540, 450, 990, 230, { rot: -0.05 });
}

export default [d1, d2, d3, d4, d5];
