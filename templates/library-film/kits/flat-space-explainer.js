// Flat Space Explainer kit (from why-the-sky-is-blue-flat). Reuse pieces; give each new film its own guide pose, shots and structure.
import { DUR, C, nid, clamp, lerp, seg, eio, eo, back, pop, rnd, wave, n2, circle, rect, path, line, text, group, at, ball, halo } from '../engine.js';
Object.assign(C, { night: '#1D2052', ring1: '#252A63', ring2: '#30367C', space: '#10123A', blue: '#4D7CFE', blueD: '#3A5FD9', sky: '#6EA8FF', skyD: '#5B93F5', pale: '#93C2FF',
  mint: '#3FD8AE', mintD: '#22B38C', coral: '#FF6B5E', coralD: '#E14B45', sun: '#FFC84A', sunD: '#F2A12F', cream: '#FFF4E2', creamD: '#F0DCC0', mist: '#9298D4',
  violet: '#9B6BFF', violetD: '#7A4FD9', orange: '#FF944D', orangeD: '#EC7433', dusk: '#C85A74' });

export const stars = (n, seed, t, y0 = 0, y1 = 1920) => { let o = ''; for (let i = 0; i < n; i++) { const x = rnd(seed + i) * 1080, y = y0 + rnd(seed + i + 99) * (y1 - y0), c = [C.mist, C.cream, C.sun][i % 3];
  if (i % 11 === 0) { const r = 15 * (1 + .16 * wave(t, 12, rnd(i))); o += at(x, y, 1, path(`M0 ${-r} Q2 -2 ${r} 0 Q2 2 0 ${r} Q-2 2 ${-r} 0 Q-2 -2 0 ${-r}Z`, c)); } else o += circle(x, y, 1.6 + rnd(i + 7) * 2.6, c); } return o; };
export const cloud = (x, y, s, fill = C.cream, shade = C.creamD) => at(x, y, s, [[0, 14, shade], [-10, 0, fill]].map(([dx, dy, f]) => group(`translate(${dx} ${dy})`, circle(-70, 10, 48, f) + circle(0, -16, 70, f) + circle(72, 8, 52, f) + rect(-118, 10, 238, 50, f, 25))).join(''));
export const nextRing = (x, y, r, u, t) => (u <= 0 ? '' : at(x, y, back(clamp(u)), circle(0, 0, r, 'none', `stroke="${C.sun}" stroke-width="7"`) + circle(0, 0, r + 22, 'none', `stroke="${C.sun}" stroke-width="3" stroke-dasharray="10 14" transform="rotate(${t * 40})"`)));
// ---------- the guide: a small balloon scout with a lens for an eye ----------
export function scout(x, y, s, t, P = {}) {
  const [lx, ly] = P.look || [0, 0], blink = ((t * 14 / DUR + .5) % 1) > .965 ? .12 : 1, bob = wave(t, 17) * 8;
  const body = 'M0 -118 C70 -118 112 -68 112 -8 C112 52 62 82 24 104 L-24 104 C-62 82 -112 52 -112 -8 C-112 -68 -70 -118 0 -118Z', id = nid('g');
  return at(x, y + bob, s,
    line('M-22 104 L-30 142 M22 104 L30 142', C.creamD, 7) + rect(-46, 138, 92, 50, C.coralD, 14) + rect(-52, 134, 92, 46, C.coral, 14) +
    at(0, 200, 1, rect(-44 * Math.abs(wave(t, 190)) - 6, -5, 88 * Math.abs(wave(t, 190)) + 12, 10, C.cream, 5) + circle(0, 0, 8, C.creamD)) +
    `<clipPath id="${id}"><path d="${body}"/></clipPath>` + path(body, C.sunD) + `<g clip-path="url(#${id})">` + group('translate(-17 -19)', path(body, C.sun)) + '</g>' +
    circle(0, -12, 62, C.cream) + circle(0, -12, 50, C.night) +
    group(`translate(${lx * 14} ${-12 + ly * 14}) scale(1 ${blink})`, circle(0, 0, 30, C.blue) + circle(0, 0, 15, C.space) + circle(-10, -11, 7, C.cream)) +
    circle(-78, 30, 12, C.coral) + circle(78, 30, 12, C.coral), P.tilt ?? wave(t, 11) * 4);
}

// ---------- backgrounds ----------
export const horizonArc = (y, fill, sag = 90) => path(`M-40 ${y + sag} Q540 ${y - sag} 1120 ${y + sag} L1120 1960 L-40 1960Z`, fill);
export const hills = (y, a = C.mint, b = C.mintD) => path(`M-40 ${y + 70} C180 ${y - 60} 360 ${y + 10} 520 ${y + 50} C720 ${y + 90} 900 ${y - 40} 1120 ${y + 30} L1120 1960 L-40 1960Z`, b) +
  path(`M-40 ${y + 170} C220 ${y + 70} 470 ${y + 190} 640 ${y + 170} C830 ${y + 140} 980 ${y + 80} 1120 ${y + 130} L1120 1960 L-40 1960Z`, a);
// the opening world: space above, the daylight sky in stepped bands below
export function skyWorld(t, dy = 0, push = 1, layers = false) {
  const body = (layers ? '' : rect(0, -2400, 1080, 4600, C.space) + stars(70, 3, t, 0, 800)) +
    horizonArc(770, C.ring1) + horizonArc(830, C.ring2) + horizonArc(895, C.blueD) + horizonArc(975, C.blue) + horizonArc(1100, C.sky) + horizonArc(1330, C.pale) +
    cloud(250 + wave(t, 2) * 40, 1220, 1.05) + cloud(880 - wave(t, 3) * 30, 1420, .72) + hills(1600);
  return group(`translate(540 ${960 + dy}) scale(${push}) translate(-540 -960)`, body);
}

export function wavePath(x0, x1, y, lam, amp, ph) { let d = ''; for (let x = x0; x <= x1; x += 6) d += (d ? ' L' : 'M') + `${x} ${n2(y + amp * Math.sin(2 * Math.PI * (x - ph) / lam))}`; return d; }
export const molecule = (x, y, s, t, i, kind) => { const [a, b] = kind ? [C.coral, C.coralD] : [C.mint, C.mintD], rot = rnd(i) * 360 + wave(t, 5 + (i % 4), rnd(i + 3)) * 25;
  return at(x + wave(t, 13 + (i % 5), rnd(i)) * 9, y + wave(t, 11 + (i % 6), rnd(i + 1)) * 9, s, circle(0, 0, 66, 'none', `stroke="${C.cream}" stroke-width="3" stroke-dasharray="7 12"`) + ball(-19, 0, 30, a, b) + ball(19, 0, 30, a, b), rot); };
export function person(x, y, s, t, flip = 1) { return at(x, y, s, group(`scale(${flip} 1)`,
  path('M-120 330 C-125 130 -75 55 0 55 C75 55 125 130 120 330Z', C.coralD) + path('M-128 320 C-133 125 -85 50 -12 50 C60 50 108 125 104 320Z', C.coral) +
  rect(-24, 8, 48, 60, '#C98A66', 18) +
  group('translate(0 -45) rotate(-17)', ball(0, 0, 80, '#E3A57E', '#C98A66') + path('M-82 -6 C-88 -96 72 -118 84 -22 C50 -52 -20 -30 -42 6 C-56 24 -76 20 -82 -6Z', C.space) +
    circle(8, -2, 9, C.space) + circle(48, -6, 9, C.space) + line('M20 34 Q36 46 52 32', C.space, 6)))); }
