// Props kit (VarunStyle2-3DGame), first built for "What if you travel faster than light":
//   windowYard(E, opts)  night garden + house wall with a breakable glass window, a throwable ball and its light trail.
//                        breakGlass(u): 0 whole pane … 1 fully burst (run it backwards to rewind). Pane spans x -0.35..2.05,
//                        y 1.4..3.6 at z -0.5; a thrower stands near x -0.7, z 2.25, turned 150 deg; camera about 10 m back.
//   ship(opts)           starship facing +x (about 4.2 long): { group, thrust(t, k) }; k 1 cruise, 2.4 full burn
//   spaceDeck(E, seed)   space() plus a ringed planet, drifting asteroids and a satellite; update(t, flow) sets rock speed
//   gauge(v, opts)       2D speed gauge over the frame, with a red limit mark: { a, cx, cy, max, label, suffix, limit, format }
import * as THREE from 'three';
import { ctx, clamp } from './lib.js';
import { lightRig } from './engine.js';
import * as G from './game.js';
import { sky } from './scenes.js';
import { space, glow } from './space.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const RAINBOW = ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#B06BFF'];
const R = G.rnd;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const lit = (color, k = 1.4) => new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: k, roughness: 0.5 });
const put = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const box = (p, w, h, d, m, x, y, z) => put(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);

/** a night garden with a house wall, a big window of glass shards, fence, plants, lamps and fireflies */
export function windowYard(E, { wallColor = '#FF9A1F', roofColor = '#D61F45', top = '#0B1060', horizon = '#7A2BD0' } = {}) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 1.0;
  const sd = [-0.5, 0.35, 0.6]; const sk = sky(scene, { top, horizon, sun: [0.4, 0.5, -0.8], clouds: 0.25 });
  const sun = lightRig(scene, { key: '#FFE9C8', keyI: 3.4, keyPos: sd.map((v) => v * 18), target: [0, 1, 0], shadowBox: 9, rimCol: '#5FD8FF', rimI: 2.0, sky: '#9AA8FF', ground: '#2A6A4A', hemiI: 1.1 });
  sun.key.shadow.camera.far = 60; sun.key.shadow.camera.updateProjectionMatrix();
  const lawn = put(scene, new THREE.PlaneGeometry(60, 60), std('#138A46', { roughness: 0.95 }), 0, 0, 0); lawn.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 420; i++) { const b = put(scene, new THREE.ConeGeometry(0.03, 0.14 + R(i) * 0.14, 4), std(i % 3 ? '#1FB257' : '#0E6E38'), (R(i + 3) - 0.5) * 14, 0.08, (R(i + 9) - 0.5) * 12 + 1); b.castShadow = false; }
  for (let i = 0; i < 6; i++) { const s = put(scene, new THREE.CylinderGeometry(0.45, 0.5, 0.06, 18), std('#B9B2C8'), -0.4 + Math.sin(i) * 0.25, 0.03, 4.6 - i * 0.9); s.castShadow = false; }
  // house wall around the window opening (x -0.35..2.05, y 1.4..3.6, plane z = -0.5)
  const wall = std(wallColor, { roughness: 0.8 }), Z = -0.65;
  box(scene, 6.4, 1.4, 0.3, wall, 0.85, 0.7, Z); box(scene, 6.4, 1.6, 0.3, wall, 0.85, 4.4, Z); box(scene, 2.0, 2.2, 0.3, wall, -1.35, 2.5, Z); box(scene, 2.0, 2.2, 0.3, wall, 3.05, 2.5, Z);
  for (let i = 0; i < 14; i++) box(scene, 6.4, 0.025, 0.02, std('#C96A0A'), 0.85, 0.25 + i * 0.36 + (i > 3 && i < 10 ? 20 : 0), Z + 0.16);
  const roof = box(scene, 7.2, 0.5, 1.3, std(roofColor), 0.85, 5.35, Z + 0.2); roof.rotation.x = 0.25;
  const white = std('#FFF6E4');
  [[0.85, 3.66, 2.6, 0.14], [0.85, 1.34, 2.8, 0.18]].forEach(([x, y, w, h]) => box(scene, w, h, 0.45, white, x, y, Z + 0.08)); [-0.41, 2.11].forEach((x) => box(scene, 0.12, 2.4, 0.4, white, x, 2.5, Z + 0.07));
  // the room behind: warm lamp, shelf, picture
  box(scene, 2.5, 2.3, 0.1, std('#2A124A'), 0.85, 2.5, -1.9); box(scene, 0.9, 0.08, 0.3, std('#7A4A22'), 1.45, 2.15, -1.7); [['#19C6FF', 1.2], ['#FF3D7F', 1.42], ['#38E070', 1.64]].forEach(([c, x]) => box(scene, 0.16, 0.42, 0.16, std(c), x, 2.4, -1.7));
  put(scene, new THREE.ConeGeometry(0.34, 0.36, 24, 1, true), lit('#FFD15A', 1.5), 0.15, 2.55, -1.55); box(scene, 0.06, 0.7, 0.06, std('#222'), 0.15, 2.0, -1.55);
  // glass shards
  const glass = new THREE.MeshPhysicalMaterial({ color: '#8FE9FF', emissive: new THREE.Color('#2AA8E0'), emissiveIntensity: 0.35, transparent: true, opacity: 0.5, roughness: 0.05, metalness: 0.2, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const edge = new THREE.LineBasicMaterial({ color: '#E8FDFF', transparent: true, opacity: 0.85 });
  const NX = 6, NY = 6, pts = [], shards = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const inner = i > 0 && i < NX && j > 0 && j < NY; pts.push([-0.35 + (2.4 * i) / NX + (inner ? (R(i * 7 + j) - 0.5) * 0.26 : 0), 1.42 + (2.16 * j) / NY + (inner ? (R(i + j * 11) - 0.5) * 0.24 : 0)]); }
  const P = (i, j) => pts[j * (NX + 1) + i], HIT = [0.7, 2.55];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) [[P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i + 1, j + 1), P(i, j + 1)]].forEach((tri, k) => {
    const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap(([x, y]) => [x - cx, y - cy, 0]), 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, glass); m.add(new THREE.LineLoop(g, edge)); scene.add(m);
    const n = i * 17 + j * 5 + k, d = Math.hypot(cx - HIT[0], cy - HIT[1]), near = Math.max(0.15, 1.5 - d);
    shards.push({ m, cx, cy, vx: (cx - HIT[0]) * (0.7 + R(n) * 0.8), vy: (cy - HIT[1]) * (0.6 + R(n + 1) * 0.7) + 0.35, vz: 0.5 + near * (1.4 + R(n + 2) * 1.8), rx: (R(n + 3) - 0.5) * 7, ry: (R(n + 4) - 0.5) * 7, d });
  });
  const flash = glow('#FFFFFF', 1.6, 0); flash.position.set(HIT[0], HIT[1], -0.35); scene.add(flash);
  /** u = 0 whole pane, 1 fully burst */
  const breakGlass = (u) => { shards.forEach((s) => { const k = Math.max(0, u - s.d * 0.06); s.m.position.set(s.cx + s.vx * k, Math.max(0.05, s.cy + s.vy * k - 2.2 * k * k), -0.5 + s.vz * k); s.m.rotation.set(s.rx * k, s.ry * k, 0); s.m.scale.setScalar(u > 0 ? 0.94 : 1); }); flash.material.opacity = u > 0 ? Math.max(0, 1 - u * 1.6) : 0; };
  // fence, bushes, flowers, garden lamps, moon, fireflies
  for (let i = 0; i < 30; i++) { const x = -9 + i * 0.62; if (x > -2.5 && x < 4.2) continue; box(scene, 0.2, 1.3, 0.08, white, x, 0.65, -1.2); put(scene, new THREE.ConeGeometry(0.15, 0.2, 4), white, x, 1.4, -1.2); }
  for (let i = 0; i < 26; i++) { const x = -3.6 + i * 0.32; if (x > -0.2 && x < 1.9 && i % 2) continue; put(scene, new THREE.SphereGeometry(0.2 + R(i) * 0.16, 12, 10), std(['#12823C', '#1AA64C', '#0F6A33'][i % 3]), x, 0.2, -0.25 + R(i + 4) * 0.2); put(scene, new THREE.SphereGeometry(0.07, 8, 6), lit(['#FF3D7F', '#FFE14D', '#19C6FF', '#FF7A1A'][i % 4], 0.5), x + 0.05, 0.42 + R(i) * 0.15, -0.05); }
  [-2.5, 3.1].forEach((x) => { box(scene, 0.09, 2.1, 0.09, std('#161A2E', { metalness: 0.6 }), x, 1.05, 0.5); put(scene, new THREE.SphereGeometry(0.19, 20, 14), lit('#FFD15A', 2.2), x, 2.2, 0.5); const g = glow('#FFC040', 1.5, 0.45); g.position.set(x, 2.2, 0.55); scene.add(g); });
  const moon = put(scene, new THREE.SphereGeometry(2.2, 24, 18), lit('#FFF3C8', 1.0), -9, 24, -45); moon.castShadow = false;
  const flies = Array.from({ length: 22 }, (_, i) => { const s = glow('#E8FF6A', 0.14, 0.9); scene.add(s); return s; });
  const ball = new THREE.Group(); put(ball, new THREE.SphereGeometry(0.17, 28, 20), std('#FF2438', { roughness: 0.3 })); const st = put(ball, new THREE.TorusGeometry(0.172, 0.022, 10, 40), std('#FFFFFF')); st.rotation.x = 1.1; scene.add(ball);
  const trail = Array.from({ length: 12 }, (_, i) => { const s = glow('#7FE8FF', 0.55 - i * 0.032, 0); scene.add(s); return s; });
  const update = (t) => { sk.material.uniforms.uT.value = t; flies.forEach((s, i) => s.position.set((R(i) - 0.5) * 8 + Math.sin(t * 0.7 + i) * 0.4, 0.4 + R(i + 5) * 3 + Math.sin(t * 1.3 + i * 2) * 0.25, 0.3 + R(i + 8) * 3)); };
  // WIN: where the pane is (centre and top), for aiming throws and markers
  return { scene, update, breakGlass, ball, trail, flash, WIN: { centre: V3(HIT[0], HIT[1], -0.5), top: V3(0.85, 3.35, -0.5) } };
}

/** a small starship facing +x: white hull, panel rings, canopy, wings, three glowing engines */
export function ship({ hullColor = '#F2F5FF', accent = '#FF2E55', canopy = '#19C6FF', flame = '#5FE0FF' } = {}) {
  const g = new THREE.Group(), hull = G.rimLight(std(hullColor, { metalness: 0.35, roughness: 0.28 }), '#7FD8FF', 0.7), red = std(accent, { roughness: 0.35 }), dark = std('#1B2140', { metalness: 0.6, roughness: 0.35 });
  const prof = [[0.01, -2.0], [0.42, -1.9], [0.55, -1.2], [0.58, 0.2], [0.46, 1.1], [0.22, 1.8], [0.01, 2.15]];
  const body = put(g, new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48), hull); body.rotation.z = -Math.PI / 2;
  [-1.5, -0.9, -0.25, 0.45].forEach((x, i) => { const r = put(g, new THREE.TorusGeometry(x < -1.2 ? 0.54 : x > 0.2 ? 0.56 : 0.585, 0.018, 8, 48), i === 1 ? red : dark, x, 0, 0); r.rotation.y = Math.PI / 2; });
  const can = put(g, new THREE.SphereGeometry(0.36, 28, 18), lit(canopy, 0.8), 0.85, 0.3, 0); can.scale.set(1.5, 0.75, 0.85);
  [-1, 1].forEach((s) => { const sh = new THREE.Shape(); sh.moveTo(0.3, 0); sh.lineTo(-1.5, 1.35); sh.lineTo(-1.95, 1.35); sh.lineTo(-1.5, 0); const w = put(g, new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), red, 0, 0, s * 0.35); w.rotation.x = s * Math.PI / 2; put(g, new THREE.SphereGeometry(0.08, 10, 8), lit(s > 0 ? '#38E070' : '#FFE14D', 2.5), -1.75, 0, s * 1.7); });
  const fin = new THREE.Shape(); fin.moveTo(-0.7, 0.4); fin.lineTo(-1.7, 1.25); fin.lineTo(-1.95, 1.25); fin.lineTo(-1.75, 0.35); put(g, new THREE.ExtrudeGeometry(fin, { depth: 0.07, bevelEnabled: false }), red, 0, 0, -0.035);
  for (let i = 0; i < 6; i++) put(g, new THREE.SphereGeometry(0.045, 10, 8), lit('#FFF2B0', 2), -0.8 + i * 0.22, 0.08, 0.575);
  const flames = [[0, 0], [0.24, -0.24], [-0.24, -0.24]].map(([y, z]) => { const n = put(g, new THREE.CylinderGeometry(0.15, 0.19, 0.28, 18), dark, -2.05, y, z); n.rotation.z = Math.PI / 2; const f = put(g, new THREE.ConeGeometry(0.14, 1.4, 18, 1, true), new THREE.MeshBasicMaterial({ color: flame, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), -2.9, y, z); f.rotation.z = Math.PI / 2; const s = glow('#3FA8FF', 0.9, 0.8); s.position.set(-2.25, y, z); g.add(s); return { f, s }; });
  const thrust = (t, k = 1) => flames.forEach(({ f, s }, i) => { const l = k * (1 + 0.14 * Math.sin(t * 40 + i * 2)); f.scale.set(0.6 + k * 0.45, l, 0.6 + k * 0.45); f.position.x = -2.2 - 0.7 * l; s.scale.setScalar(0.6 + k * 0.7); });
  return { group: g, thrust };
}

/** deep space with props: a ringed planet, asteroids, a satellite and rushing streaks */
export function spaceDeck(E, seed = 1) {
  const w = space(E, { seed });
  const planet = new THREE.Group(); put(planet, new THREE.SphereGeometry(3.4, 48, 32), std('#FF7A2E', { roughness: 0.85 })); for (let i = 0; i < 5; i++) { const b = put(planet, new THREE.TorusGeometry(3.4 * Math.cos((i - 2) * 0.36), 0.14, 8, 72), std(i % 2 ? '#FFC24A' : '#C2381E'), 0, 3.4 * Math.sin((i - 2) * 0.36), 0); b.rotation.x = Math.PI / 2; } const ring = put(planet, new THREE.RingGeometry(4.5, 6.4, 90), std('#FFE08A', { side: THREE.DoubleSide, transparent: true, opacity: 0.85 })); ring.rotation.x = -1.25;
  planet.position.set(9, -9, -34); w.scene.add(planet);
  const rocks = Array.from({ length: 22 }, (_, i) => { const r = put(w.scene, new THREE.DodecahedronGeometry(0.1 + R(i + seed) * 0.28, 0), std('#8A6BB0', { roughness: 0.9 })); r.userData.p = [(R(i * 3 + seed) - 0.5) * 18, (R(i * 7 + 2) - 0.5) * 18, -5 - R(i + 11) * 14]; return r; });
  const sat = new THREE.Group(); box(sat, 0.5, 0.5, 0.5, std('#FFD15A', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0); [-1, 1].forEach((s) => box(sat, 1.1, 0.42, 0.04, std('#2A5CFF', { metalness: 0.5, roughness: 0.25 }), s * 0.9, 0, 0)); w.scene.add(sat);
  const base = w.update;
  w.update = (t, flow = 0.6) => { base(t); rocks.forEach((r, i) => { const [x, y, z] = r.userData.p; r.position.set(((x - t * flow * (1 + R(i))) % 18 + 27) % 18 - 9, y, z); r.rotation.set(t * 0.5 + i, t * 0.3, 0); }); sat.position.set(-4.2 + Math.sin(t * 0.2) * 0.5, 5.2, -9); sat.rotation.set(0.4, t * 0.4, 0.2); planet.rotation.y = t * 0.05; };
  return w;
}

/** speed gauge (2D, draw after blit()) */

export function gauge(v, { a = 1, cx = 540, cy = 520, max = 100, label = 'OF LIGHT SPEED', suffix = '%', limit = true, format } = {}) {
  if (a <= 0) return; const r = 240; ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(8,14,34,0.86)'; ctx.beginPath(); ctx.roundRect(-r - 44, -r - 44, 2 * r + 88, r + 360, 44); ctx.fill();
  const a0 = Math.PI * 0.85, sw = Math.PI * 1.3, end = a0 + sw * clamp(v / max);
  ctx.lineWidth = 36; ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(0, 0, r, a0, a0 + sw); ctx.stroke();
  for (let i = 0; i < 40; i++) { const k = i / 40; if (k * max > v) break; ctx.strokeStyle = RAINBOW[5 - Math.floor(k * 6)]; ctx.beginPath(); ctx.arc(0, 0, r, a0 + sw * k, a0 + sw * (k + 0.026)); ctx.stroke(); }
  for (let i = 0; i <= 20; i++) { const g = a0 + sw * i / 20; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = i % 5 ? 3 : 7; ctx.beginPath(); ctx.moveTo(Math.cos(g) * (r - 30), Math.sin(g) * (r - 30)); ctx.lineTo(Math.cos(g) * (r - 52), Math.sin(g) * (r - 52)); ctx.stroke(); }
  if (limit) { const lim = a0 + sw; ctx.strokeStyle = '#FF2438'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(Math.cos(lim) * (r - 62), Math.sin(lim) * (r - 62)); ctx.lineTo(Math.cos(lim) * (r + 40), Math.sin(lim) * (r + 40)); ctx.stroke(); }
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(end) * (r - 66), Math.sin(end) * (r - 66)); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
  ctx.textAlign = 'center'; ctx.fillStyle = '#FFE14D'; ctx.font = '900 118px Inter'; ctx.fillText(format ? format(v) : `${limit && v >= max * 0.99 ? v.toFixed(v >= max * 0.999 ? 2 : 1) : Math.floor(v)}${suffix}`, 0, 168); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 40px Inter'; ctx.fillText(label, 0, 232); ctx.restore();
}
