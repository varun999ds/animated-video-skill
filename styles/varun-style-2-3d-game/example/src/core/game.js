// VarunStyle2-3DGame kit: game-real worlds + a hero creature, all procedural (no downloads).
//   resort(E)      sunny hotel pool deck: marble tile, animated pool water, palms, umbrellas, loungers, hotel wall, crowd
//   street(E)      downtown road: asphalt, lane paint, glass towers, palms, signs; cars via copCar(), carBody()
//   lab(E)         warehouse test lab: concrete, crates, racks, treadmill, lights, blue armchairs
//   rex(opts)      hero T. rex: swept hide body, jaw, teeth, eyes, digitigrade legs, tiny arms, running singlet + bib + cap
//   sweep(curve, ...) loft a tube along a curve with varying radius (used for body, neck, tail, palm trunks, fronds)
// Every world returns { scene, sun, update(t), ... }. Colours are bright and saturated (grade sat ~1.4).
import * as THREE from 'three';
import { lightRig } from './engine.js';
import { sky } from './scenes.js';
import { contactShadow, streetDetails, resortDetails, labDetails } from './details.js';

export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (c) => new THREE.Color(c);
const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
const phys = (o = {}) => new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, ...o });
const put = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const TEX = {};
export const ctex = (key, w, h, draw, rep = [1, 1], srgb = true) => {
  let t = TEX[key]; if (!t) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); t = new THREE.CanvasTexture(c); t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TEX[key] = t; }
  const u = t.clone(); u.repeat.set(...rep); u.needsUpdate = true; return u;
};

// ---------- textures ----------
export const GX = {
  tile: (rep = [10, 10]) => ctex('tile', 512, 512, (g, w, h) => {
    g.fillStyle = '#D9D4CA'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) { g.strokeStyle = `rgba(150,160,170,${0.05 + rnd(i) * 0.1})`; g.lineWidth = 1 + rnd(i + 3) * 2; g.beginPath(); let x = rnd(i + 1) * w, y = rnd(i + 2) * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 9 + k) - 0.4) * 140; y += (rnd(i * 5 + k) - 0.5) * 140; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,120,130,${rnd(i) * 0.06})`; g.fillRect(rnd(i + 5) * w, rnd(i * 2) * h, 2, 2); }
    g.strokeStyle = '#C7C9CC'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; g.strokeRect(5, 5, w - 10, h - 10);
  }, rep),
  poolTile: (rep = [8, 4]) => ctex('ptile', 256, 256, (g, w, h) => {
    g.fillStyle = '#18C4F4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `rgba(${rnd(x + y * 8) > 0.5 ? '255,255,255' : '0,60,160'},${0.05 + rnd(x * 7 + y) * 0.12})`; g.fillRect(x * 32, y * 32, 32, 32); }
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
  }, rep),
  caustic: (rep = [3, 2]) => ctex('caus', 256, 256, (g, w, h) => {
    g.fillStyle = '#0A8FD0'; g.fillRect(0, 0, w, h); g.lineWidth = 2.5;
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(200,250,255,${0.15 + rnd(i) * 0.3})`; g.beginPath(); const x = rnd(i) * w, y = rnd(i + 1) * h; g.moveTo(x, y); g.bezierCurveTo(x + 30, y - 20 + rnd(i) * 40, x + 40, y + 30, x + 70, y + (rnd(i + 3) - 0.5) * 60); g.stroke(); }
  }, rep),
  ripple: (rep = [6, 6]) => ctex('rip', 256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) { const x = rnd(i) * w, y = rnd(i + 9) * h, r = 6 + rnd(i + 2) * 22; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }, rep, false),
  concrete: (rep = [6, 6]) => ctex('conc', 512, 512, (g, w, h) => {
    g.fillStyle = '#B8B6B0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = rnd(i); g.fillStyle = v > 0.5 ? `rgba(255,255,255,${v * 0.1})` : `rgba(40,40,40,${(1 - v) * 0.14})`; g.fillRect(rnd(i + 3) * w, rnd(i + 7) * h, 1 + rnd(i) * 3, 1 + rnd(i + 1) * 3); }
    for (let i = 0; i < 18; i++) { const x = rnd(i) * w, y = rnd(i + 2) * h; const gr = g.createRadialGradient(x, y, 0, x, y, 60 + rnd(i) * 90); gr.addColorStop(0, 'rgba(60,50,40,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    g.strokeStyle = 'rgba(30,30,30,0.35)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  }, rep),
  asphalt: (rep = [4, 40]) => ctex('asph', 512, 512, (g, w, h) => {
    g.fillStyle = '#30343F'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) { const v = rnd(i); g.fillStyle = v > 0.5 ? `rgba(220,225,235,${v * 0.12})` : `rgba(10,10,14,${(1 - v) * 0.3})`; g.fillRect(rnd(i + 3) * w, rnd(i + 7) * h, 1 + rnd(i) * 2, 1 + rnd(i + 1) * 2); }
  }, rep),
  hide: (rep = [3, 3]) => ctex('hide', 512, 512, (g, w, h) => {
    g.fillStyle = '#8E9A3E'; g.fillRect(0, 0, w, h);
    const N = 26, cs = w / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const cx = (x + 0.5 + (y % 2) * 0.5 + (rnd(x * 31 + y) - 0.5) * 0.4) * cs, cy = (y + 0.5 + (rnd(x + y * 17) - 0.5) * 0.4) * cs; const v = 0.75 + rnd(x * 13 + y * 7) * 0.5; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, cs * 0.75); gr.addColorStop(0, `rgba(${150 * v},${160 * v},${60 * v},1)`); gr.addColorStop(0.8, `rgba(${110 * v},${125 * v},${44 * v},1)`); gr.addColorStop(1, 'rgba(40,50,16,1)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, cs * 0.62, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(30,40,10,${0.15 + rnd(i) * 0.15})`; g.lineWidth = 2 + rnd(i + 1) * 4; g.beginPath(); const y = rnd(i) * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 20) g.lineTo(x, y + Math.sin(x * 0.04 + i) * 6); g.stroke(); }
  }, rep),
  bark: (rep = [1, 4]) => ctex('bark', 128, 256, (g, w, h) => { g.fillStyle = '#9A6A3A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(50,28,10,${0.45 + rnd(i) * 0.2})`; g.fillRect(0, i * 14 + 6, w, 4 + rnd(i) * 3); g.fillStyle = 'rgba(255,220,160,0.18)'; g.fillRect(0, i * 14, w, 3); } }, rep),
  frond: () => ctex('frond', 128, 256, (g, w, h) => {
    g.fillStyle = '#2FA84A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8CE060'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    for (let i = 0; i < 40; i++) { const y = i * 6.4; g.strokeStyle = i % 2 ? '#1E8A3A' : '#58C84A'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(0, y + 30); g.moveTo(w / 2, y); g.lineTo(w, y + 30); g.stroke(); }
  }, [1, 1]),
  windows: (cols = ['#2AB0E8', '#7F8CFF'], bands = 'rgba(255,255,255,0.5)') => ctex('win' + cols.join(), 256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `rgba(255,255,255,${0.04 + rnd(x + y * 8) * 0.2})`; g.fillRect(x * 32 + 2, y * 32 + 2, 28, 28); }
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const v = rnd(x * 5 + y * 11 + 3); if (v > 0.8) { g.fillStyle = 'rgba(8,14,46,0.55)'; g.fillRect(x * 32 + 3, y * 32 + 3, 26, 26); } else if (v < 0.07) { g.fillStyle = '#FFE58A'; g.fillRect(x * 32 + 3, y * 32 + 3, 26, 26); } }
    g.fillStyle = 'rgba(10,18,52,0.75)'; for (let x = 0; x <= 8; x++) g.fillRect(x * 32 - 1, 0, 3, h); for (let y = 0; y <= 16; y++) g.fillRect(0, y * 32 - 1, w, 3);
    g.fillStyle = bands; for (let y = 0; y < 16; y += 4) g.fillRect(0, y * 32, w, 5);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(0, h * 0.2); g.lineTo(w, 0); g.lineTo(w, h * 0.12); g.lineTo(0, h * 0.34); g.fill();
  }, [1, 1]),
  crate: () => ctex('crate', 256, 256, (g, w, h) => {
    g.fillStyle = '#C79A5A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${60 + i * 8},35,10,0.35)`; g.fillRect(0, i * 42 + 40, w, 3); }
    for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(70,40,12,${rnd(i) * 0.2})`; g.beginPath(); const x = rnd(i) * w, y = rnd(i + 1) * h; g.moveTo(x, y); g.lineTo(x + 30 + rnd(i) * 50, y + (rnd(i + 3) - 0.5) * 3); g.stroke(); }
    g.strokeStyle = '#6A4520'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.beginPath(); g.moveTo(5, 5); g.lineTo(w - 5, h - 5); g.stroke();
    g.fillStyle = '#E8281E'; g.fillRect(w * 0.55, h * 0.2, 54, 14); g.fillRect(w * 0.55, h * 0.2 + 22, 36, 8);
  }, [1, 1]),
};

// ---------- sweep: loft a tube along a curve ----------
/** radius profile r(t) (t 0..1), vertical scale sy, side scale sz, optional colour fn col(t, a) -> [r,g,b] 0..1, t range [t0,t1] */
export function sweep(curve, rad, { segs = 60, rings = 18, sy = 1, sz = 1, t0 = 0, t1 = 1, col = null, vrep = 1, closeEnds = true, up = new THREE.Vector3(0, 1, 0) } = {}) {
  const pos = [], uv = [], cols = [], idx = [], P = new THREE.Vector3(), Tn = new THREE.Vector3(), S = new THREE.Vector3(), U = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = t0 + (t1 - t0) * (i / segs); curve.getPoint(t, P); curve.getTangent(t, Tn); S.crossVectors(Tn, up).normalize(); if (S.lengthSq() < 1e-6) S.set(0, 0, 1); U.crossVectors(S, Tn).normalize();
    const r = Math.max(0.002, rad(t)), s = typeof sy === 'function' ? sy(t) : sy, z = typeof sz === 'function' ? sz(t) : sz;
    for (let j = 0; j <= rings; j++) {
      const a = (j / rings) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      pos.push(P.x + S.x * c * r * z + U.x * sn * r * s, P.y + S.y * c * r * z + U.y * sn * r * s, P.z + S.z * c * r * z + U.z * sn * r * s);
      uv.push(j / rings * 2, i / segs * vrep * 2); if (col) cols.push(...col(t, a)); else cols.push(1, 1, 1);
    }
  }
  const W = rings + 1; for (let i = 0; i < segs; i++) for (let j = 0; j < rings; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const cv = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
const prof = (stops) => (t) => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [t0, r0] = stops[i - 1], [t1, r1] = stops[i]; const k = (t - t0) / (t1 - t0 || 1); return r0 + (r1 - r0) * (k * k * (3 - 2 * k)); } return stops[stops.length - 1][1]; };

// ---------- palms, people, cars ----------
export function palm(h = 7, seed = 1, lean = 0.5) {
  const g = new THREE.Group(), tr = cv([[0, 0, 0], [lean * 0.35, h * 0.35, 0], [lean * 0.9, h * 0.7, 0.05], [lean * 1.3, h, 0]]);
  const trunk = new THREE.Mesh(sweep(tr, prof([[0, 0.3], [1, 0.16]]), { segs: 24, rings: 10, vrep: h / 2 }), std({ map: GX.bark([1, 1]), roughness: 0.95 })); trunk.castShadow = true; g.add(trunk);
  const top = new THREE.Vector3(lean * 1.3, h, 0), fm = std({ map: GX.frond(), side: THREE.DoubleSide, roughness: 0.6 });
  for (let f = 0; f < 11; f++) {
    const a = (f / 11) * Math.PI * 2 + rnd(seed + f) * 0.4, L = 2.6 + rnd(seed * 3 + f) * 1.0, up = 0.55 + rnd(f + seed) * 0.5, pos = [], uv = [], idx = [], N = 10;
    for (let i = 0; i <= N; i++) { const k = i / N, w = Math.sin(Math.PI * Math.pow(k, 0.7)) * 0.42 + 0.02, x = k * L, y = up * Math.sin(k * 1.7) * 1.3 - k * k * 1.7; pos.push(x, y, -w, x, y, w); uv.push(0, k, 1, k); if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, fm); m.position.copy(top); m.rotation.y = a; m.castShadow = true; g.add(m);
  }
  return g;
}
/** instanced background people: list of { x, z, y?, pose: 'stand' | 'lie' | 'swim', col, skin }  → returns { group, update(t) } */
export function crowd(scene, list) {
  const n = list.length, body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.2, 0.7, 5, 10), phys({ roughness: 0.7 }), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 10), phys({ roughness: 0.55 }), n), D = new THREE.Object3D(), c = new THREE.Color();
  body.castShadow = head.castShadow = true; scene.add(body, head);
  const hair = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), std({ roughness: 0.8 }), n); scene.add(hair); list.forEach((p, i) => hair.setColorAt(i, new THREE.Color(['#1B120C', '#6B3A16', '#E0A834', '#101014', '#B8451C'][i % 5])));
  const upd = (t) => list.forEach((p, i) => {
    const bob = p.pose === 'swim' ? Math.sin(t * 2 + i) * 0.05 : p.pose === 'stand' ? Math.abs(Math.sin(t * (p.walk ? 5 : 1.2) + i)) * (p.walk ? 0.05 : 0.01) : 0, y = (p.y ?? 0) + bob;
    const lie = p.pose === 'lie' || p.pose === 'swim', zOff = p.walk ? ((t * 0.9 + i) % 8) - 4 : 0;
    if (lie) { D.position.set(p.x, y + (p.pose === 'swim' ? 0.05 : 0.18), p.z + zOff); D.rotation.set(Math.PI / 2, 0, p.rot ?? i); D.scale.set(1, p.pose === 'swim' ? 0.6 : 1, 1); } else { D.position.set(p.x, y + 0.7, p.z + zOff); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); }
    D.updateMatrix(); body.setMatrixAt(i, D.matrix);
    if (lie) D.position.set(p.x + Math.sin(p.rot ?? i) * -0.62, y + (p.pose === 'swim' ? 0.12 : 0.3), p.z + zOff + Math.cos(p.rot ?? i) * -0.62 * 0); else D.position.set(p.x, y + 1.5, p.z + zOff);
    D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix(); head.setMatrixAt(i, D.matrix);
    D.position.y += 0.025; D.position.z -= 0.012; D.rotation.set(-0.25, 0, 0); D.updateMatrix(); hair.setMatrixAt(i, D.matrix);
  });
  list.forEach((p, i) => { body.setColorAt(i, c.set(p.col || ['#FF3D7F', '#FFC400', '#18B7E8', '#FF7A1A', '#7B4DFF', '#2BD97A'][i % 6])); head.setColorAt(i, c.set(p.skin || ['#F2C29B', '#C98E66', '#8F5E40', '#E0A982'][i % 4])); });
  body.instanceColor.needsUpdate = head.instanceColor.needsUpdate = hair.instanceColor.needsUpdate = true; upd(0); body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
  return { update: (t) => { upd(t); body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = hair.instanceMatrix.needsUpdate = true; } };
}
/** a car (any colour): body, cabin, glass, wheels, optional light bar. Faces +z. */
export function carBody(col = '#F2F4F8', { bar = false, stripe = null, len = 4.6 } = {}) {
  const g = new THREE.Group(), paint = phys({ color: col, roughness: 0.25, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }), glass = phys({ color: '#1A2A40', roughness: 0.05, metalness: 0.2, clearcoat: 1 }), dark = std({ color: '#15171C', roughness: 0.6 });
  put(g, new THREE.BoxGeometry(1.9, 0.62, len), paint, 0, 0.62, 0); put(g, new THREE.BoxGeometry(1.7, 0.55, len * 0.5), paint, 0, 1.18, -len * 0.04); put(g, new THREE.BoxGeometry(1.74, 0.46, len * 0.46), glass, 0, 1.2, -len * 0.04);
  put(g, new THREE.BoxGeometry(1.92, 0.2, len + 0.02), dark, 0, 0.38, 0);
  if (stripe) put(g, new THREE.BoxGeometry(1.92, 0.18, len * 0.78), std({ color: stripe, roughness: 0.4 }), 0, 0.64, 0);
  [[-0.96, 1.4], [0.96, 1.4], [-0.96, -1.4], [0.96, -1.4]].forEach(([x, z]) => { const w = put(g, new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20), dark, x, 0.36, z * len / 4.6); w.rotation.z = Math.PI / 2; });
  [[-0.7, len / 2], [0.7, len / 2]].forEach(([x, z]) => put(g, new THREE.BoxGeometry(0.4, 0.14, 0.05), std({ color: '#FFF6C8', emissive: hex('#FFF0A0'), emissiveIntensity: 1.5 }), x, 0.7, z));
  [[-0.7, -len / 2], [0.7, -len / 2]].forEach(([x, z]) => put(g, new THREE.BoxGeometry(0.4, 0.14, 0.05), std({ color: '#FF2020', emissive: hex('#FF1010'), emissiveIntensity: 1.6 }), x, 0.72, z));
  if (bar) { g.userData.red = put(g, new THREE.BoxGeometry(0.5, 0.14, 0.26), std({ color: '#FF2030', emissive: hex('#FF1020'), emissiveIntensity: 2.4 }), -0.4, 1.52, 0); g.userData.blue = put(g, new THREE.BoxGeometry(0.5, 0.14, 0.26), std({ color: '#2060FF', emissive: hex('#1050FF'), emissiveIntensity: 2.4 }), 0.4, 1.52, 0); }
  return g;
}
export const copCar = () => carBody('#F7F9FC', { bar: true, stripe: '#1D5BFF' });

/** bright edge light that lifts a hero off its background (use on every hero material) */
export function rimLight(mat, color = '#FFFFFF', strength = 0.55) {
  const c = hex(color).multiplyScalar(strength);
  const edge = 'outgoingLight += uRim * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0); ';
  mat.onBeforeCompile = (s) => { s.uniforms.uRim = { value: c }; s.fragmentShader = 'uniform vec3 uRim;' + String.fromCharCode(10) + s.fragmentShader.replace('#include <opaque_fragment>', (m) => edge + String.fromCharCode(10) + m); };
  mat.customProgramCacheKey = () => 'rim' + color + strength; return mat;
}

// ---------- the hero: a T. rex ----------
/** rex({ scale, skin, belly, singlet, bib }) → group (faces +x). api: set({ phase, amp, jaw, pitch, yaw, bob, stress, roar }) */
export function rex({ scale = 1, skin = '#86C41C', belly = '#E8D99A', singlet = '#19B8F5', bib = '12' } = {}) {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const spine = cv([[-4.6, 1.4, 0], [-3.4, 1.8, 0], [-2.0, 2.15, 0], [-0.7, 2.4, 0], [0.7, 2.55, 0], [1.6, 3.0, 0], [2.2, 3.55, 0], [2.7, 3.9, 0]]);
  const R = prof([[0, 0.04], [0.14, 0.2], [0.32, 0.46], [0.5, 0.86], [0.66, 0.92], [0.78, 0.6], [0.9, 0.4], [1, 0.46]]);
  const sc = hex(skin), bc = hex(belly);
    const col = (t, a) => { const k = THREE.MathUtils.smoothstep(-Math.sin(a), 0.1, 0.9) * (t > 0.35 && t < 0.9 ? 1 : 0.4); const c = sc.clone().lerp(bc, k * 0.9); return [c.r, c.g, c.b]; };
  const hideMat = phys({ map: GX.hide([2, 3]), bumpMap: GX.hide([2, 3]), bumpScale: 2.2, vertexColors: true, roughness: 0.62, sheen: 0.4, sheenColor: hex('#C9E070'), sheenRoughness: 0.5 });
  const plain = hideMat.clone(); plain.vertexColors = false; plain.color = hex(skin).lerp(hex('#FFFFFF'), 0.0); plain.needsUpdate = true;
  rimLight(hideMat, '#E8FF7A'); rimLight(plain, '#E8FF7A');
  const bodyM = put(body, sweep(spine, R, { segs: 90, rings: 28, sy: 1.1, sz: 1.0, col, vrep: 2.5 }), hideMat); bodyM.castShadow = true;
  // running singlet over the torso
  const sing = put(body, sweep(spine, (t) => R(t) + 0.035, { segs: 24, rings: 28, sy: 1.1, sz: 1.0, t0: 0.5, t1: 0.7 }), phys({ color: singlet, roughness: 0.55, sheen: 0.8, sheenColor: hex('#FFFFFF'), side: THREE.DoubleSide, map: ctex('sing', 64, 64, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#CFEFFF'; g.fillRect(0, i * 8, w, 4); } }, [2, 1]) }));
  void sing;
  const bibTex = ctex('bib' + bib, 256, 256, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E8281E'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = '#E8281E'; g.font = '900 140px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bib, w / 2, h / 2 + 8); g.font = '800 30px Inter, sans-serif'; g.fillText('REX', w / 2, 34); });
  [-1, 1].forEach((s) => { const b = put(body, new THREE.PlaneGeometry(0.62, 0.62), std({ map: bibTex, roughness: 0.7 }), 0.55, 2.35, s * 0.98); b.rotation.y = s > 0 ? 0 : Math.PI; b.castShadow = false; });
  // head
  const head = new THREE.Group(); head.position.set(2.6, 3.85, 0); body.add(head);
  const hs = cv([[0, 0, 0], [0.5, -0.03, 0], [1.0, -0.12, 0], [1.45, -0.2, 0]]);
  put(head, sweep(hs, prof([[0, 0.5], [0.45, 0.42], [0.85, 0.3], [1, 0.22]]), { segs: 20, rings: 20, sy: 0.92, sz: (t) => 0.95 - t * 0.35, col: (t, a) => { const c = sc.clone().lerp(bc, Math.max(0, Math.sin(a)) * 0.0); return [c.r, c.g, c.b]; } }), hideMat);
  const jawPivot = new THREE.Group(); jawPivot.position.set(0.05, -0.28, 0); head.add(jawPivot);
  const jaw = put(jawPivot, sweep(cv([[0, 0, 0], [0.5, -0.02, 0], [1.0, -0.06, 0], [1.38, -0.08, 0]]), prof([[0, 0.3], [0.5, 0.22], [1, 0.12]]), { segs: 16, rings: 14, sy: 0.6, sz: (t) => 0.9 - t * 0.3 }), phys({ color: belly, roughness: 0.6 }));
  void jaw;
  const toothM = phys({ color: '#FFFFFF', roughness: 0.25, clearcoat: 0.6 });
  for (let i = 0; i < 9; i++) [-1, 1].forEach((s) => { const x = 0.35 + i * 0.12, tt = put(head, new THREE.ConeGeometry(0.035 + (i === 3 ? 0.015 : 0), 0.17, 8), toothM, x, -0.33 - (x * 0.09), s * (0.27 - i * 0.015)); tt.rotation.x = Math.PI; tt.castShadow = false; const lt = put(jawPivot, new THREE.ConeGeometry(0.03, 0.12, 8), toothM, 0.3 + i * 0.12, 0.2, s * (0.22 - i * 0.015)); lt.castShadow = false; });
  [-1, 1].forEach((s) => { // eyes + brows
    const ey = put(head, new THREE.SphereGeometry(0.095, 16, 12), phys({ color: '#FFD21E', roughness: 0.25, clearcoat: 1 }), 0.42, 0.14, s * 0.3); put(ey, new THREE.SphereGeometry(0.05, 12, 10), std({ color: '#0A0A0A' }), 0.055, 0, s * 0.03).scale.set(0.5, 1.2, 0.5);
    const br = put(head, new THREE.SphereGeometry(0.16, 12, 10), plain, 0.4, 0.24, s * 0.29); br.scale.set(1.5, 0.55, 0.9); br.rotation.z = -0.25;
    put(head, new THREE.SphereGeometry(0.03, 8, 6), std({ color: '#222' }), 1.3, -0.05, s * 0.09);
  });
  // cap (visor) so the beast is "running"
  const cap = put(head, new THREE.SphereGeometry(0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#FF3D3D', roughness: 0.6 }), 0.28, 0.4, 0); cap.scale.set(1.15, 0.8, 1.0); cap.rotation.z = -0.12;
  const brim = put(head, new THREE.CylinderGeometry(0.28, 0.3, 0.025, 24, 1, false, 0, Math.PI), std({ color: '#C21E1E', roughness: 0.6 }), 0.5, 0.4, 0); brim.rotation.y = -Math.PI / 2; brim.scale.set(1, 1, 1.2);
  // tiny arms
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(0.95, 2.15, s * 0.7); body.add(a); put(a, new THREE.CylinderGeometry(0.1, 0.07, 0.5, 10), plain, 0.06, -0.2, 0).rotation.z = 0.5; [-1, 1].forEach((k) => { const c = put(a, new THREE.ConeGeometry(0.025, 0.2, 6), toothM, 0.28, -0.44, k * 0.04); c.rotation.z = Math.PI + 0.3; }); return a; });
  // legs
  const legs = [-1, 1].map((s) => {
    const hip = new THREE.Group(); hip.position.set(-0.55, 2.05, s * 0.62); body.add(hip);
    put(hip, new THREE.SphereGeometry(0.62, 22, 16), plain, 0, -0.1, 0);
    const th = new THREE.Group(); hip.add(th); const thG = new THREE.CylinderGeometry(0.46, 0.3, 1.6, 20); put(th, thG, plain, 0, -0.8, 0);
    const knee = new THREE.Group(); knee.position.y = -1.6; th.add(knee); put(knee, new THREE.SphereGeometry(0.3, 14, 12), plain);
    const shin = put(knee, new THREE.CylinderGeometry(0.28, 0.16, 1.5, 16), plain, 0, -0.75, 0);
    const ank = new THREE.Group(); ank.position.y = -1.5; knee.add(ank); put(ank, new THREE.SphereGeometry(0.16, 12, 10), plain);
    put(ank, new THREE.CylinderGeometry(0.16, 0.13, 0.9, 12), plain, 0, -0.45, 0);
    const foot = new THREE.Group(); foot.position.y = -0.9; ank.add(foot);
    [-1, 0, 1].forEach((k) => { const toe = put(foot, new THREE.CylinderGeometry(0.07, 0.11, 0.62, 10), plain, 0.3, -0.04, k * 0.18); toe.rotation.z = Math.PI / 2; toe.rotation.y = k * 0.25; const cl = put(foot, new THREE.ConeGeometry(0.06, 0.2, 8), phys({ color: '#2B2B2B', roughness: 0.4 }), 0.66, -0.06 - 0.02, k * 0.22); cl.rotation.z = -Math.PI / 2; });
    put(foot, new THREE.SphereGeometry(0.17, 12, 10), plain, 0.0, -0.03, 0).scale.set(1.3, 0.7, 1.0);
    return { hip, th, knee, ank, shinMat: plain, shin };
  });
  const api = {
    group: G, body, head, jawPivot, legs, arms, plain,
    set({ phase = 0, amp = 0, jaw = 0, pitch = 0, yaw = 0, bob = 1, roar = 0, stress = 0 } = {}) {
      legs.forEach((l, i) => {
        const ph = phase + i * Math.PI, sn = Math.sin(ph), cs = Math.cos(ph);
        l.th.rotation.z = 0.15 + amp * 0.85 * sn; l.knee.rotation.z = -(0.35 + amp * 0.9 * Math.max(0, cs) + 0.4 * amp); l.ank.rotation.z = 0.25 + amp * 0.6 * Math.max(0, -sn) - 0.1 * amp;
        l.hip.position.y = 2.05 + (i ? 0 : 0);
      });
      body.position.y = Math.abs(Math.sin(phase)) * 0.22 * amp * bob; body.rotation.z = (-0.04 * amp) + pitch * 0.2 + Math.sin(phase * 2) * 0.01 * amp; body.rotation.y = yaw * 0.25;
      head.rotation.z = pitch * 0.5 - roar * 0.25; head.rotation.y = yaw * 0.6;
      jawPivot.rotation.z = -(jaw * 0.75 + roar * 0.6);
      arms.forEach((a, i) => { a.rotation.z = -0.4 - 0.25 * Math.sin(phase * 2 + i); });
      plain.emissive.set(stress > 0 ? '#FF2A10' : '#000000'); plain.emissiveIntensity = stress * 0.35;
    },
  };
  G.scale.setScalar(scale); G.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const ground = contactShadow(6.4, 2.6, 0.62); ground.position.x = -0.3; G.add(ground);
  return api;
}

// ---------- worlds ----------
const finish = (scene, E, sun, ups) => { scene.environment = E.envMap; return { scene, sun, update: (t) => ups.forEach((f) => f(t)) }; };

export function resort(E, { sunset = false } = {}) {
  const scene = new THREE.Scene(), ups = [], sd = sunset ? [-0.6, 0.2, -0.3] : [-0.55, 0.62, -0.35];
  const sk = sky(scene, sunset ? { top: '#4B2BD8', horizon: '#FFB070', sun: sd, clouds: 0.5, warm: 1 } : { top: '#0645C8', horizon: '#4FB6FF', sun: sd, clouds: 0.38 }); ups.push((t) => { sk.material.uniforms.uT.value = t; });
  scene.environmentIntensity = 1.2;
  const sun = lightRig(scene, { key: sunset ? '#FFB070' : '#FFF4DC', keyI: 3.0, keyPos: sd.map((v) => v * 24), target: [0, 0, 0], shadowBox: 16, rimCol: '#9CC8FF', rimI: 0.8, sky: '#CFEBFF', ground: '#F2D9B8', hemiI: 0.85 });
  sun.key.shadow.camera.far = 80; sun.key.shadow.camera.updateProjectionMatrix();
  const tileM = std({ color: '#E6B67E', map: GX.tile([8, 6]), roughness: 0.7, metalness: 0 }), PW = 14, PD = 8;
  // deck = 4 slabs around the pool hole
  put(scene, new THREE.BoxGeometry(60, 0.3, 14), std({ color: '#E6B67E', map: GX.tile([18, 4]), roughness: 0.7 }), 0, -0.15, -(PD / 2 + 7)); put(scene, new THREE.BoxGeometry(60, 0.3, 24), std({ color: '#E6B67E', map: GX.tile([18, 7]), roughness: 0.7 }), 0, -0.15, PD / 2 + 12);
  put(scene, new THREE.BoxGeometry(23, 0.3, PD), tileM, -(PW / 2 + 11.5), -0.15, 0); put(scene, new THREE.BoxGeometry(23, 0.3, PD), tileM, PW / 2 + 11.5, -0.15, 0);
  put(scene, new THREE.BoxGeometry(PW + 0.4, 0.2, 0.5), std({ color: '#E8DFCC', roughness: 0.5 }), 0, 0.0, -PD / 2 - 0.25); put(scene, new THREE.BoxGeometry(PW + 0.4, 0.2, 0.5), std({ color: '#E8DFCC', roughness: 0.5 }), 0, 0.0, PD / 2 + 0.25);
  // pool: floor with caustics, walls, water
  put(scene, new THREE.BoxGeometry(PW, 0.2, PD), std({ map: GX.caustic([5, 3]), roughness: 0.6 }), 0, -1.7, 0);
  [[0, -PD / 2, PW, 0.1], [0, PD / 2, PW, 0.1]].forEach(([x, z, w]) => put(scene, new THREE.BoxGeometry(w, 1.7, 0.1), std({ map: GX.poolTile([6, 1]), roughness: 0.3 }), x, -0.85, z));
  [-PW / 2, PW / 2].forEach((x) => put(scene, new THREE.BoxGeometry(0.1, 1.7, PD), std({ map: GX.poolTile([3, 1]), roughness: 0.3 }), x, -0.85, 0));
  const rip = GX.ripple([5, 3]), water = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), phys({ color: '#0693E0', transparent: true, opacity: 0.84, roughness: 0.04, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, bumpMap: rip, bumpScale: 3.5, envMapIntensity: 1.6 })); water.rotation.x = -Math.PI / 2; water.position.y = -0.18; water.receiveShadow = true; scene.add(water);
  ups.push((t) => { rip.offset.set(t * 0.03, t * 0.02); });
  // back wall + hedge + hotel
  put(scene, new THREE.BoxGeometry(60, 3.4, 0.4), std({ color: '#E8523C', roughness: 0.6 }), 0, 1.7, -17);
  put(scene, new THREE.BoxGeometry(60, 0.28, 0.6), std({ color: '#FFF3D6', roughness: 0.5 }), 0, 3.5, -17); for (let i = 0; i < 24; i++) put(scene, new THREE.BoxGeometry(0.3, 3.4, 0.15), std({ color: '#FFF3D6', roughness: 0.5 }), -28.8 + i * 2.5, 1.7, -16.75);
  put(scene, new THREE.BoxGeometry(60, 0.5, 1.4), std({ color: '#2FB35A', roughness: 0.95 }), 0, 0.25, -16);
  for (let i = 0; i < 18; i++) put(scene, new THREE.SphereGeometry(0.7 + rnd(i) * 0.3, 10, 8), std({ color: ['#2FB35A', '#1F9A4A', '#47CC5E'][i % 3], roughness: 0.9 }), -26 + i * 3, 0.6, -16);
  const hotel = put(scene, new THREE.BoxGeometry(40, 22, 10), std({ map: GX.windows(['#4FD0FF', '#7F6BFF'], 'rgba(255,255,255,0.7)'), roughness: 0.15, metalness: 0.2 }), 20, 11, -34); hotel.material.map.repeat.set(5, 1.5);
  put(scene, new THREE.BoxGeometry(24, 16, 10), std({ color: '#FFB21E', roughness: 0.8 }), -22, 8, -36);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { put(scene, new THREE.BoxGeometry(1.7, 1.8, 0.2), std({ color: '#123A8C', roughness: 0.12, metalness: 0.4 }), -31 + k * 3, 3 + r * 2.8, -30.95); put(scene, new THREE.BoxGeometry(2.1, 0.18, 0.7), std({ color: '#FFF3D6' }), -31 + k * 3, 1.95 + r * 2.8, -30.75); }
  // palms, umbrellas, loungers
  [[-9, -13], [-5.5, -14], [3.5, -13.6], [8, -14], [11.5, -12.5], [-12, -11], [-15, 5.5], [14, 6], [-18, -8], [18, -9]].forEach(([x, z], i) => { const p = palm(5.5 + rnd(i) * 3, i * 7, (rnd(i + 4) - 0.5) * 1.4); p.position.set(x, 0, z); p.rotation.y = rnd(i) * 6; scene.add(p); ups.push((t) => { p.rotation.z = Math.sin(t * 0.8 + i) * 0.012; }); });
  const umbr = (x, z, col, s = 1) => { const u = new THREE.Group(); put(u, new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), std({ color: '#B87A3A', roughness: 0.6 }), 0, 1.3, 0); const c = put(u, new THREE.ConeGeometry(1.7, 0.7, 16, 1, true), std({ color: col, roughness: 0.7, side: THREE.DoubleSide, map: ctex('stripe' + col, 128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? col : '#FFFFFF'; g.fillRect(i * 16, 0, 16, h); } }, [1, 1]) }), 0, 2.7, 0); c.scale.setScalar(s); u.position.set(x, 0, z); scene.add(u); return u; };
  [[-6, -9, '#FF3D7F'], [-2.5, -10.5, '#FFC400'], [2, -9.5, '#18B7E8'], [6.5, -10, '#FF7A1A'], [10, -8.5, '#7B4DFF'], [-9.5, -6.5, '#2BD97A']].forEach(([x, z, c]) => umbr(x, z, c));
  const lounger = (x, z, ry = 0, col = '#FFFFFF') => { const l = new THREE.Group(); put(l, new THREE.BoxGeometry(0.7, 0.08, 1.6), std({ color: col, roughness: 0.7 }), 0, 0.36, 0); const b = put(l, new THREE.BoxGeometry(0.7, 0.08, 0.8), std({ color: col, roughness: 0.7 }), 0, 0.7, -0.95); b.rotation.x = 0.7; [[-0.3, 0.7], [0.3, 0.7], [-0.3, -0.7], [0.3, -0.7]].forEach(([a, c]) => put(l, new THREE.BoxGeometry(0.05, 0.36, 0.05), std({ color: '#B87A3A' }), a, 0.18, c)); l.position.set(x, 0, z); l.rotation.y = ry; scene.add(l); };
  for (let i = 0; i < 9; i++) lounger(-9.5 + i * 2.4, -7.2, Math.PI + (rnd(i) - 0.5) * 0.2, i % 3 === 1 ? '#FFE9B0' : '#FFFFFF');
  for (let i = 0; i < 6; i++) lounger(-6 + i * 2.6, 6.4 + rnd(i) * 0.4, (rnd(i + 3) - 0.5) * 0.3);
  // crowd: loungers, walkers, swimmers
  const list = []; for (let i = 0; i < 9; i++) if (rnd(i + 10) > 0.3) list.push({ x: -9.5 + i * 2.4, z: -7.3, pose: 'lie', rot: Math.PI / 2 + 0.3, y: 0.12 });
  for (let i = 0; i < 10; i++) list.push({ x: -13 + rnd(i + 30) * 26, z: -13 + rnd(i + 40) * 3, pose: 'stand' });
  for (let i = 0; i < 6; i++) list.push({ x: -5 + rnd(i + 50) * 10, z: -2.5 + rnd(i + 60) * 5, pose: 'swim', y: -0.35, rot: rnd(i) * 6 });
  const cr = crowd(scene, list); ups.push((t) => cr.update(t));
  ups.push(...resortDetails(scene));
  return { ...finish(scene, E, sun, ups), water, PW, PD, sky: sk };
}

export function street(E, { sunset = false } = {}) {
  const scene = new THREE.Scene(), ups = [], sd = sunset ? [-0.7, 0.18, 0.2] : [-0.5, 0.7, 0.35];
  const sk = sky(scene, sunset ? { top: '#4B2BD8', horizon: '#FF9F70', sun: sd, clouds: 0.5, warm: 1 } : { top: '#0645C8', horizon: '#58BCFF', sun: sd, clouds: 0.35 }); ups.push((t) => { sk.material.uniforms.uT.value = t; });
  scene.environmentIntensity = 1.1;
  const sun = lightRig(scene, { key: sunset ? '#FFB070' : '#FFF4DC', keyI: 4.4, keyPos: sd.map((v) => v * 30), target: [0, 0, 0], shadowBox: 26, rimCol: '#9CC8FF', rimI: 0.7, sky: '#CFEBFF', ground: '#E8D2B8', hemiI: 1.3 });
  sun.key.shadow.camera.far = 120; sun.key.shadow.camera.updateProjectionMatrix();
  const LEN = 260, ROADW = 15;
  const road = put(scene, new THREE.PlaneGeometry(ROADW, LEN), std({ map: GX.asphalt([3, 40]), roughness: 0.82 }), 0, 0, -LEN / 2 + 40); road.rotation.x = -Math.PI / 2;
  [-1, 1].forEach((s) => { put(scene, new THREE.BoxGeometry(7, 0.25, LEN), std({ color: '#D9925A', map: GX.tile([6, 40]), roughness: 0.6 }), s * (ROADW / 2 + 3.5), 0.12, -LEN / 2 + 40); put(scene, new THREE.BoxGeometry(0.25, 0.3, LEN), std({ color: '#D8D8D8', roughness: 0.6 }), s * (ROADW / 2), 0.14, -LEN / 2 + 40); });
  // lane paint
  for (let i = 0; i < 70; i++) { [-2.5, 2.5].forEach((x) => { const d = put(scene, new THREE.PlaneGeometry(0.14, 2.2), std({ color: '#F7F7F7', roughness: 0.6 }), x, 0.012, 38 - i * 4); d.rotation.x = -Math.PI / 2; d.castShadow = false; }); }
  [-0.12, 0.12].forEach((x) => { const d = put(scene, new THREE.PlaneGeometry(0.1, LEN), std({ color: '#FFC400', roughness: 0.6 }), x, 0.012, -LEN / 2 + 40); d.rotation.x = -Math.PI / 2; });
  // towers: vivid glass + a magenta-banded one
  const pal = [['#27B8FF', '#6A5CFF'], ['#19D6C8', '#2A7CFF'], ['#FF6AB8', '#8A3CFF'], ['#FFB347', '#FF5E8A'], ['#4FE08A', '#12A8D8']];
  for (let i = 0; i < 18; i++) [-1, 1].forEach((s, k) => { const h = 22 + rnd(i * 3 + k) * 36, w = 10 + rnd(i + k * 9) * 6, z = 30 - i * 13, p = pal[(i + k * 2) % pal.length]; const m = std({ map: GX.windows(p, 'rgba(255,255,255,0.55)'), roughness: 0.12, metalness: 0.25, envMapIntensity: 1.4 }); m.map.repeat.set(1.6, h / 14); put(scene, new THREE.BoxGeometry(w, h, 11), m, s * (ROADW / 2 + 7 + w / 2 + rnd(i) * 2), h / 2, z); });
  // palms + street lamps along the kerb
  for (let i = 0; i < 16; i++) [-1, 1].forEach((s) => { const p = palm(6 + rnd(i + s) * 2.5, i * 5 + s, (rnd(i) - 0.5) * 0.8); p.position.set(s * (ROADW / 2 + 1.4), 0.2, 32 - i * 8); scene.add(p); });
  // overhead sign gantry (original highway sign design)
  const signTex = (a, b) => ctex('sg' + a + b, 512, 256, (g, w, h) => { g.fillStyle = '#0B7A3E'; g.fillRect(0, 0, w, h); g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#FFFFFF'; g.font = '900 78px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(a, w / 2, 100); g.font = '800 58px Inter, sans-serif'; g.fillText(b, w / 2, 190); });
  const gantry = new THREE.Group(); [-1, 1].forEach((s) => put(gantry, new THREE.CylinderGeometry(0.2, 0.25, 8.4, 10), std({ color: '#8C94A0', metalness: 0.6, roughness: 0.4 }), s * 8.6, 4.2, 0)); put(gantry, new THREE.BoxGeometry(17.6, 0.5, 0.5), std({ color: '#8C94A0', metalness: 0.6, roughness: 0.4 }), 0, 8.2, 0);
  [-4, 4].forEach((x, i) => put(gantry, new THREE.BoxGeometry(6.6, 3.3, 0.2), std({ map: signTex(i ? 'BEACH EXIT' : 'DOWNTOWN', i ? '5 MI' : '2 MI'), roughness: 0.5 }), x, 6.3, 0.3)); gantry.position.z = -34; scene.add(gantry);
  // traffic lights
  const tl = (x, z) => { const g = new THREE.Group(); put(g, new THREE.CylinderGeometry(0.1, 0.12, 5.2, 8), std({ color: '#2B2F3A', metalness: 0.5 }), 0, 2.6, 0); const box = put(g, new THREE.BoxGeometry(0.5, 1.4, 0.4), std({ color: '#1B1D24' }), 0, 5, 0); ['#FF2020', '#FFC400', '#20E070'].forEach((c, i) => put(g, new THREE.SphereGeometry(0.13, 10, 8), std({ color: c, emissive: hex(c), emissiveIntensity: i === 2 ? 2 : 0.15 }), 0, 5.4 - i * 0.4, 0.2)); void box; g.position.set(x, 0.2, z); scene.add(g); };
  [-1, 1].forEach((s) => [-20, -60].forEach((z) => tl(s * (ROADW / 2 + 0.7), z)));
  scene.fog = new THREE.Fog(sunset ? '#FF9A62' : '#6FC2FF', 90, 260);
  streetDetails(scene, { ROADW });
  return { ...finish(scene, E, sun, ups), ROADW, sky: sk };
}

export function lab(E) {
  const scene = new THREE.Scene(), ups = [];
  scene.background = hex('#0E1B3A'); scene.environmentIntensity = 0.9;
  const sun = lightRig(scene, { key: '#FFFFFF', keyI: 2.6, keyPos: [-6, 14, 8], target: [0, 0, 0], shadowBox: 14, rimCol: '#9CC8FF', rimI: 1.0, sky: '#EAF4FF', ground: '#C8B8A0', hemiI: 1.0 });
  sun.key.shadow.camera.far = 60; sun.key.shadow.camera.updateProjectionMatrix();
  const FW = 34, FD = 34;
  put(scene, new THREE.BoxGeometry(FW, 0.3, FD), std({ color: '#7C8AAE', map: GX.concrete([6, 6]), roughness: 0.34, metalness: 0.15 }), 0, -0.15, 0);
  put(scene, new THREE.BoxGeometry(FW, 14, 0.5), std({ color: '#1C3266', roughness: 0.7 }), 0, 7, -FD / 2); [-1, 1].forEach((s) => put(scene, new THREE.BoxGeometry(0.5, 14, FD), std({ color: '#162955', roughness: 0.7 }), s * FW / 2, 7, 0));
  for (let i = 0; i < 6; i++) put(scene, new THREE.BoxGeometry(FW, 0.5, 0.6), std({ color: '#2B3A55', metalness: 0.6, roughness: 0.4 }), 0, 13, -14 + i * 5.6);
  // glowing ceiling panels + blue wall stripe
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) put(scene, new THREE.BoxGeometry(5, 0.1, 1.4), std({ color: '#FFFFFF', emissive: hex('#EAF6FF'), emissiveIntensity: 1.6 }), -8 + k * 8, 12.6, -10 + i * 8);
  put(scene, new THREE.BoxGeometry(FW - 1, 1.2, 0.2), std({ color: '#1D5BFF', emissive: hex('#1D5BFF'), emissiveIntensity: 0.5 }), 0, 4.4, -FD / 2 + 0.3);
  // crates + racking (instanced) along the back
  const cm = std({ map: GX.crate(), roughness: 0.8 }), N = 60, cr = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 1.4, 1.5), cm, N), D = new THREE.Object3D(); cr.castShadow = cr.receiveShadow = true; scene.add(cr);
  for (let i = 0; i < N; i++) { const col = i % 10, row = Math.floor(i / 10); D.position.set(-14.5 + col * 2.2 + (rnd(i) - 0.5) * 0.1, 0.7 + (row % 3) * 1.45, -14.2 + Math.floor(row / 3) * 0); D.rotation.y = (rnd(i + 9) - 0.5) * 0.05; D.updateMatrix(); cr.setMatrixAt(i, D.matrix); }
  [-15.6, 0.1, 15.8].forEach((x) => { [-1, 1].forEach((s) => put(scene, new THREE.BoxGeometry(0.15, 9, 0.15), std({ color: '#FF8A1F', metalness: 0.4, roughness: 0.4 }), x, 4.5, -13.2 + s * 0.8)); });
  // treadmill (belt scrolls) + blue armchairs + lab desk
  const belt = ctex('belt', 128, 256, (g, w, h) => { g.fillStyle = '#23262E'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2D3139' : '#1B1D23'; g.fillRect(0, i * 16, w, 8); } g.fillStyle = '#FFC400'; g.fillRect(6, 0, 5, h); g.fillRect(w - 11, 0, 5, h); }, [1, 3]);
  const tm = new THREE.Group(); put(tm, new THREE.BoxGeometry(5.6, 0.5, 14), std({ color: '#2B2F3A', metalness: 0.5, roughness: 0.4 }), 0, 0.25, 0); const bm = put(tm, new THREE.PlaneGeometry(4.6, 13), std({ map: belt, roughness: 0.7 }), 0, 0.52, 0); bm.rotation.x = -Math.PI / 2; [-1, 1].forEach((s) => put(tm, new THREE.BoxGeometry(0.5, 0.4, 14), std({ color: '#FFC400', roughness: 0.4 }), s * 2.7, 0.7, 0)); tm.position.set(0, 0, 2); scene.add(tm);
  ups.push((t) => { belt.offset.y = -t * 1.4; });
  const chair = (x, z, ry) => { const c = new THREE.Group(), bl = phys({ color: '#1F6BFF', roughness: 0.55, sheen: 0.6, sheenColor: hex('#8FB8FF') }), fr = std({ color: '#E8ECF2', metalness: 0.6, roughness: 0.3 }); put(c, new THREE.BoxGeometry(1.0, 0.4, 1.0), bl, 0, 0.45, 0); put(c, new THREE.BoxGeometry(1.0, 0.8, 0.22), bl, 0, 0.9, -0.45); [-0.55, 0.55].forEach((s) => put(c, new THREE.BoxGeometry(0.16, 0.5, 1.0), bl, s, 0.65, 0)); [[-0.5, 0.45], [0.5, 0.45], [-0.5, -0.45], [0.5, -0.45]].forEach(([a, b]) => put(c, new THREE.BoxGeometry(0.06, 0.28, 0.06), fr, a, 0.14, b)); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c); };
  chair(-8.5, 7, 0.5); chair(-8.5, 11, 0.9); chair(8.5, 7, -0.5);
  const desk = new THREE.Group(); put(desk, new THREE.BoxGeometry(3.2, 0.12, 1.4), std({ color: '#F3F6FA', roughness: 0.4 }), 0, 1.0, 0); put(desk, new THREE.BoxGeometry(3.0, 0.9, 1.2), std({ color: '#1D5BFF', roughness: 0.5 }), 0, 0.45, 0);
  const scr = put(desk, new THREE.BoxGeometry(1.4, 0.9, 0.06), std({ color: '#0E1A2B', emissive: hex('#19D6FF'), emissiveIntensity: 1.1 }), 0, 1.65, -0.3); void scr; desk.position.set(8.6, 0, 8); desk.rotation.y = -0.6; scene.add(desk);
  ups.push(...labDetails(scene));
  return finish(scene, E, sun, ups);
}
