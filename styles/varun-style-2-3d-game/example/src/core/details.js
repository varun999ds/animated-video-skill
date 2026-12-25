// Detail pass (STYLE.md "Attention to detail"): the small things that reward a second look, for each stock world.
//   contactShadow(w, d)  soft dark patch that glues a hero to the ground
//   streetDetails(scene) · resortDetails(scene) → [update(t)] · labDetails(scene) → [update(t)]
import * as THREE from 'three';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const put = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const box = (p, w, h, d, m, x, y, z) => put(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (p, a, b, h, m, x, y, z, n = 16) => put(p, new THREE.CylinderGeometry(a, b, h, n), m, x, y, z);
const flat = (p, w, d, m, x, y, z, ry = 0) => { const o = put(p, new THREE.PlaneGeometry(w, d), m, x, y, z); o.rotation.set(-Math.PI / 2, 0, ry); o.castShadow = false; return o; };
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const stripes = (a, b, n = 8) => tex(256, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect((i * w) / n, 0, w / n + 1, h); } });

let shadowTex = null;
export function contactShadow(w = 6, d = 2.6, opacity = 0.6) {
  shadowTex ||= tex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.55, 'rgba(0,0,0,0.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity, depthWrite: false, color: '#000000' }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.025; m.renderOrder = 1; return m;
}

function hydrant(p, x, z) { const r = std('#E8191F', { roughness: 0.35 }), y = std('#FFD21E', { roughness: 0.35 }); cyl(p, 0.2, 0.24, 0.75, r, x, 0.62, z); put(p, new THREE.SphereGeometry(0.2, 16, 10, 0, 7, 0, 1.6), y, x, 1.0, z); [-1, 1].forEach((s) => { const n = cyl(p, 0.09, 0.09, 0.2, y, x + s * 0.24, 0.72, z, 10); n.rotation.z = Math.PI / 2; }); cyl(p, 0.3, 0.3, 0.08, r, x, 0.29, z); }
function bench(p, x, z, ry) { const g = new THREE.Group(), w = std('#B8621B'), m = std('#1F232C', { metalness: 0.5 }); for (let i = 0; i < 3; i++) { box(g, 2, 0.07, 0.17, w, 0, 0.5, -0.2 + i * 0.2); box(g, 2, 0.16, 0.06, w, 0, 0.75 + i * 0.2, -0.36 - i * 0.03); } [-0.85, 0.85].forEach((a) => { box(g, 0.08, 0.5, 0.6, m, a, 0.25, -0.05); box(g, 0.08, 0.75, 0.08, m, a, 0.85, -0.4); }); g.position.set(x, 0.25, z); g.rotation.y = ry; p.add(g); }
function planter(p, x, z, seed) { box(p, 0.9, 0.45, 2.2, std('#2A3350'), x, 0.47, z); for (let i = 0; i < 16; i++) { put(p, new THREE.SphereGeometry(0.17 + rnd(seed + i) * 0.1, 10, 8), std(i % 3 ? '#16923C' : ['#FF2E78', '#FFC400', '#FF6A00'][(seed + i) % 3]), x + (rnd(i + seed * 3) - 0.5) * 0.6, 0.76 + rnd(i * 5 + seed) * 0.18, z - 0.95 + (i / 16) * 1.9); } }

export function streetDetails(scene, { ROADW = 15 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const white = std('#F4F4F0'), red = std('#E0242C'), steel = std('#7C8494', { metalness: 0.8, roughness: 0.35 }), patch = std('#23252C', { roughness: 0.95 });
  [8, -26, -62].forEach((z) => { for (let i = -6; i <= 6; i++) flat(g, 0.55, 2.6, white, i * 1.08, 0.016, z); flat(g, ROADW - 0.6, 0.28, white, 0, 0.017, z + 2.1); });
  for (let i = 0; i < 40; i++) flat(g, 0.5 + rnd(i) * 2.2, 0.4 + rnd(i + 3) * 1.8, patch, (rnd(i + 7) - 0.5) * (ROADW - 3), 0.006 + rnd(i) * 0.002, 30 - rnd(i + 11) * 150, rnd(i + 13) * 3);
  for (let i = 0; i < 18; i++) { const x = (rnd(i + 21) - 0.5) * (ROADW - 4), z = 26 - i * 8.5; const c = put(g, new THREE.CircleGeometry(0.5, 24), steel, x, 0.02, z); c.rotation.x = -Math.PI / 2; const r = put(g, new THREE.RingGeometry(0.28, 0.33, 24), patch, x, 0.022, z); r.rotation.x = -Math.PI / 2; }
  for (let i = 0; i < 120; i++) [-1, 1].forEach((s) => box(g, 0.28, 0.32, 0.98, i % 2 ? red : white, s * (ROADW / 2), 0.155, 39 - i));
  for (let i = 0; i < 12; i++) [-1, 1].forEach((s, k) => { const z = 24 - i * 11 - k * 4, x = s * (ROADW / 2 + 2.6); if (i % 3 === 0) hydrant(g, s * (ROADW / 2 + 0.9), z); else if (i % 3 === 1) bench(g, x + s * 1.4, z, -s * Math.PI / 2); else planter(g, x, z, i * 9 + k); cyl(g, 0.32, 0.28, 0.9, std(k ? '#1359C8' : '#0F8A5F', { metalness: 0.3 }), s * (ROADW / 2 + 1.2), 0.7, z - 4.5); });
  const cols = [['#E8222B', '#FFFFFF'], ['#0E63D8', '#FFFFFF'], ['#FF8A00', '#FFF2C8'], ['#0C9C6C', '#FFFFFF'], ['#7A2BD0', '#FFD84A']];
  for (let i = 0; i < 18; i++) [-1, 1].forEach((s, k) => { const z = 30 - i * 13, c = cols[(i + k) % cols.length], x = s * (ROADW / 2 + 6.3); box(g, 0.2, 2.6, 7.5, std('#10131C', { roughness: 0.15, metalness: 0.6 }), x + s * 0.4, 1.5, z); const a = box(g, 1.7, 0.12, 7.8, std('#FFFFFF', { map: stripes(c[0], c[1], 14) }), x - s * 0.2, 3.05, z); a.rotation.z = s * 0.28; a.material.map.center.set(0.5, 0.5); a.material.map.rotation = Math.PI / 2; box(g, 0.16, 0.5, 5, std(c[0], { emissive: new THREE.Color(c[0]), emissiveIntensity: 0.7 }), x + s * 0.2, 3.8, z); });
}

export function resortDetails(scene) {
  const g = new THREE.Group(); scene.add(g); const ups = [];
  const cols = ['#FF2E78', '#FFC400', '#00B7E8', '#FF6A00', '#7B3CFF', '#12C46A'];
  [[-4.6, -1.8], [4.4, 1.2], [-2.2, 2.6], [5.4, -2.6], [1.2, -3.0]].forEach(([x, z], i) => { const f = put(g, new THREE.TorusGeometry(0.55, 0.2, 14, 40), std('#FFFFFF', { map: stripes(cols[i % 6], '#FFFFFF', 8), roughness: 0.3 }), x, -0.1, z); f.rotation.x = -Math.PI / 2; ups.push((t) => { f.position.y = -0.1 + Math.sin(t * 1.7 + i) * 0.04; f.rotation.z = t * 0.12 + i; }); });
  [[-8.6, 3.4], [9.2, -3.2], [2.8, 5.0]].forEach(([x, z], i) => put(g, new THREE.SphereGeometry(0.36, 24, 16), std('#FFFFFF', { map: stripes(cols[(i * 2) % 6], cols[(i * 2 + 1) % 6], 6), roughness: 0.25 }), x, 0.36, z));
  for (let i = 0; i < 8; i++) { const x = -11 + i * 3.1, z = i % 2 ? 7.8 : -5.4; flat(g, 0.9, 1.9, std('#FFFFFF', { map: stripes(cols[i % 6], '#FFFFFF', 6) }), x, 0.014, z, (rnd(i) - 0.5) * 0.6); cyl(g, 0.34, 0.34, 0.05, std('#FFFFFF'), x + 0.95, 0.5, z); cyl(g, 0.04, 0.04, 0.5, std('#9AA2B0', { metalness: 0.8 }), x + 0.95, 0.25, z, 8); cyl(g, 0.09, 0.07, 0.24, std(cols[(i + 2) % 6], { roughness: 0.15 }), x + 0.88, 0.65, z); cyl(g, 0.008, 0.008, 0.3, std('#FFFFFF'), x + 0.92, 0.85, z, 6).rotation.z = -0.35; }
  for (let i = 0; i < 90; i++) { const x = -28 + i * 0.63; put(g, new THREE.SphereGeometry(0.12 + rnd(i) * 0.08, 8, 6), std(cols[i % 6]), x, 0.62 + rnd(i + 5) * 0.3, -15.2 + rnd(i + 9) * 0.35); }
  const chrome = std('#E6ECF4', { metalness: 1, roughness: 0.18 });
  [-7, 7].forEach((x) => { const s = Math.sign(x); [-0.35, 0.35].forEach((z) => { const r = put(g, new THREE.TorusGeometry(0.45, 0.045, 10, 24, Math.PI), chrome, x, 0.1, 2.2 + z); r.rotation.y = 0; r.position.x = x - s * 0.05; }); });
  return ups;
}

export function labDetails(scene) {
  const g = new THREE.Group(); scene.add(g); const ups = [];
  const hz = std('#FFFFFF', { map: tex(256, 32, (c, w, h) => { c.fillStyle = '#14161C'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFC400'; for (let x = -h; x < w; x += 42) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.lineTo(x + h + 21, 0); c.lineTo(x + 21, h); c.fill(); } }) });
  [-3.8, 3.8].forEach((x) => flat(g, 15.6, 0.5, hz, x, 0.014, 2, Math.PI / 2)); [-5.9, 9.9].forEach((z) => flat(g, 8.1, 0.5, hz, 0, 0.015, z));
  const line = std('#E8EEF8'); for (let i = -2; i <= 2; i++) { if (i) flat(g, 0.07, 32, line, i * 6.2, 0.008, 0); } for (let i = 0; i < 6; i++) flat(g, 32, 0.07, line, 0, 0.009, -13 + i * 5.4);
  [[-5.4, 9.5], [5.4, 9.5], [-5.4, -5], [5.4, -5], [-10, 2], [10, 1]].forEach(([x, z]) => { box(g, 0.7, 0.07, 0.7, std('#14161C'), x, 0.04, z); cyl(g, 0.06, 0.26, 0.85, std('#FF5A00', { roughness: 0.35 }), x, 0.5, z); cyl(g, 0.13, 0.17, 0.16, std('#FFFFFF', { roughness: 0.2 }), x, 0.55, z); });
  const screen = (k) => tex(512, 320, (c, w, h) => { c.fillStyle = '#06142A'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,170,255,0.35)'; c.lineWidth = 2; for (let x = 0; x < w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = ['#27F5C8', '#FFD21E', '#FF4F8B'][k]; c.lineWidth = 8; c.beginPath(); for (let x = 20; x < w - 20; x += 16) c.lineTo(x, h * 0.72 - x * 0.28 - rnd(x + k * 31) * 70); c.stroke(); c.fillStyle = c.strokeStyle; for (let i = 0; i < 9; i++) c.fillRect(30 + i * 52, h - 24 - rnd(i + k) * 70, 30, 12 + rnd(i + k) * 70); });
  [-11, 0, 11].forEach((x, k) => { box(g, 5.2, 3.3, 0.2, std('#0A0C12', { metalness: 0.5 }), x, 7.6, -16.55); const s = put(g, new THREE.PlaneGeometry(4.9, 3.0), new THREE.MeshBasicMaterial({ map: screen(k) }), x, 7.6, -16.42); s.castShadow = false; });
  [9.8, 10.5].forEach((y, i) => { const p = cyl(g, 0.17, 0.17, 33, std(i ? '#E8222B' : '#C8D0DE', { metalness: 0.7, roughness: 0.3 }), 0, y, -16.4); p.rotation.z = Math.PI / 2; });
  [[-12.5, 4], [12.5, 5], [-12.5, 10]].forEach(([x, z], i) => { box(g, 1.8, 1.1, 0.9, std(i === 1 ? '#0E63D8' : '#D6181F', { metalness: 0.4, roughness: 0.35 }), x, 0.65, z); for (let k = 0; k < 4; k++) box(g, 1.5, 0.04, 0.03, std('#E6ECF4', { metalness: 1, roughness: 0.2 }), x, 0.3 + k * 0.24, z + 0.47); });
  ['#19E6FF', '#FF2E9A', '#FFC400', '#FF2E9A', '#19E6FF'].forEach((c, i) => { [-13.6 + i * 6.8 - 1.6, -13.6 + i * 6.8 + 1.6].forEach((x) => box(g, 0.22, 4.2, 0.1, std(c, { emissive: new THREE.Color(c), emissiveIntensity: 0.9 }), x, 3.2, -16.6)); });
  const lamp = [-14.8, 14.8].map((x) => { const l = std('#FF2A20', { emissive: new THREE.Color('#FF1408'), emissiveIntensity: 2 }); put(g, new THREE.SphereGeometry(0.28, 16, 12), l, x, 6.4, -16.3); return l; });
  ups.push((t) => lamp.forEach((l, i) => { l.emissiveIntensity = Math.sin(t * 5 + i * Math.PI) > 0 ? 2.4 : 0.2; }));
  return ups;
}
