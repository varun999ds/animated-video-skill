// Nature kit (VarunStyle2-3DGame), first built for "What if we cut down every tree on Earth today?"
//   tree(seed, opts)   broadleaf tree with stump; userData.set(fall 0..1, side) tips it over and leaves the stump
//   town(E)            leafy suburban street: houses, trees, lawns, cars, neighbours. wave(z) fells every tree beyond z; heat(k) turns it harsh
//   jungle(E)          rainforest canopy seen from above, winding river, rising vapour and a sky river; flow(k)
//   farm(E)            fields, barn, windmill, hills, puffy clouds; dry(k) wilts the crop and cracks the soil, rain(k) clouds
//   logyard(E)         stump field with log stacks and rising smoke
//   planet(E)          Earth in space; brown(k) turns green land dry; air(k) glowing atmosphere shell
//   bird(color)        small flapping bird: userData.flap(t)
import * as THREE from 'three';
import { lightRig } from './engine.js';
import { sky } from './scenes.js';
import { space, glow } from './space.js';
import { rnd as R, ctex, crowd, carBody } from './game.js';
import { contactShadow } from './details.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (c) => new THREE.Color(c);
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const put = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const box = (p, w, h, d, m, x, y, z) => put(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const flat = (p, w, d, m, x, y, z) => { const o = put(p, new THREE.PlaneGeometry(w, d), m, x, y, z); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };
const clamp = (v) => Math.max(0, Math.min(1, v));

const noiseTex = (key, base, dots, n, rep) => ctex(key, 512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.fillRect(R(i + 3) * w, R(i + 7) * h, 2 + R(i) * 4, 2 + R(i + 1) * 6); }
}, rep);

// ---------- trees ----------
const leafMap = () => ctex('leafmap', 512, 256, (g, w, h) => { g.fillStyle = '#9A9A9A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const v = [70, 120, 170, 215, 255][i % 5]; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(R(i + 2) * w, R(i + 9) * h, 4 + R(i) * 6, 2.5 + R(i + 1) * 3, R(i + 4) * 3.1, 0, 7); g.fill(); } }, [2, 2]);
const foliage = (c, o = {}) => { const m = std(c, { roughness: 0.85, map: leafMap(), ...o }); m.color.multiplyScalar(1.45); return m; };
let blobGeo = null, leafGeo = null, ringTex = null;
function blob() {
  if (blobGeo) return blobGeo;
  blobGeo = new THREE.IcosahedronGeometry(1, 3); const p = blobGeo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.16 * Math.sin(v.x * 7.1) * Math.sin(v.y * 6.3 + 1.7) * Math.sin(v.z * 8.2 + 0.4) + 0.07 * Math.sin(v.x * 17 + v.y * 13 + v.z * 19); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); }
  const nr = blobGeo.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); nr.setXYZ(i, v.x, v.y, v.z); }
  return blobGeo;
}
export function stump(r = 0.4, h = 0.55) {
  ringTex ||= ctex('ring', 256, 256, (g) => { g.fillStyle = '#F0C07A'; g.fillRect(0, 0, 256, 256); for (let i = 12; i < 125; i += 12) { g.strokeStyle = i % 24 ? '#C98A45' : '#A96A2C'; g.lineWidth = 3 + R(i) * 3; g.beginPath(); g.arc(128 + R(i) * 6, 128 + R(i + 1) * 6, i, 0, 7); g.stroke(); } g.strokeStyle = '#6B3F18'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 128); g.lineTo(230, 190); g.stroke(); });
  const g = new THREE.Group(), bark = std('#7A4A24', { roughness: 0.95 });
  put(g, new THREE.CylinderGeometry(r, r * 1.3, h, 14), [bark, std('#FFFFFF', { map: ringTex }), bark], 0, h / 2, 0);
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3, root = put(g, new THREE.ConeGeometry(r * 0.35, r * 1.8, 6), bark, Math.cos(a) * r * 1.3, 0.06, Math.sin(a) * r * 1.3); root.rotation.set(Math.sin(a) * 1.45, 0, -Math.cos(a) * 1.45); }
  return g;
}
const GREENS = [['#1E9E3A', '#37C24B', '#14772F'], ['#4FB524', '#7BD433', '#2F8A18'], ['#0E8F58', '#1FBF72', '#0A6A42']];
export function tree(seed = 1, { h = 6.2, spread = 2.3, leaves = 220 } = {}) {
  const g = new THREE.Group(), top = new THREE.Group(); g.add(top);
  const bark = std('#6E4322', { roughness: 0.95 }), cols = GREENS[seed % 3].map((c) => foliage(c));
  const th = h * 0.55; put(top, new THREE.CylinderGeometry(0.17, 0.34, th, 12), bark, 0, th / 2, 0);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed, b = put(top, new THREE.CylinderGeometry(0.06, 0.13, h * 0.3, 8), bark, Math.cos(a) * 0.45, th * 0.88 + i * 0.12, Math.sin(a) * 0.45); b.rotation.set(Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75); }
  const cy = h * 0.74;
  for (let i = 0; i < 15; i++) {
    const a = i * 2.399 + seed, k = i / 15, rr = spread * (0.25 + 0.62 * R(seed * 7 + i)), y = cy + (R(seed + i * 3) - 0.35) * h * 0.34;
    const m = put(top, blob(), cols[i % 3], Math.cos(a) * rr * (1 - k * 0.3), y, Math.sin(a) * rr * (1 - k * 0.3)); const s = spread * (0.3 + 0.22 * R(seed + i * 11)); m.scale.set(s, s * 0.82, s);
  }
  leafGeo ||= new THREE.CircleGeometry(0.11, 6);
  const lm = new THREE.InstancedMesh(leafGeo, std('#8BE03C', { side: THREE.DoubleSide, roughness: 0.6 }), leaves), D = new THREE.Object3D();
  for (let i = 0; i < leaves; i++) { const u = R(i + seed * 31) * 2 - 1, a = R(i * 3 + seed) * 6.283, s = Math.sqrt(1 - u * u), r = spread * (0.9 + R(i + 5) * 0.28); D.position.set(Math.cos(a) * s * r, cy + u * r * 0.72, Math.sin(a) * s * r); D.rotation.set(R(i) * 3, R(i + 1) * 3, R(i + 2) * 3); D.scale.set(1, 0.65, 1); D.updateMatrix(); lm.setMatrixAt(i, D.matrix); }
  lm.castShadow = true; top.add(lm);
  const st = stump(0.38, 0.5); st.visible = false; g.add(st);
  // loose leaves that burst out as it hits the ground
  const burst = Array.from({ length: 16 }, (_, i) => { const m = put(g, leafGeo, cols[1], 0, 0, 0); m.visible = false; m.castShadow = false; return m; });
  /** fall 0 standing … 1 flat … 1.6 cleared away; side +1 tips toward -x, -1 toward +x */
  g.userData.set = (fall = 0, side = 1, sway = 0) => {
    const k = clamp(fall), gone = clamp((fall - 1.15) / 0.45);
    st.visible = fall > 0.02; top.position.y = fall > 0.02 ? 0.45 : 0; top.rotation.set(k * k * 0.35, 0, side * k * k * 1.45 + (fall > 0.02 ? 0 : sway));
    top.scale.setScalar(1 - gone); top.visible = gone < 0.99;
    burst.forEach((m, i) => { const u = clamp((fall - 0.8) / 0.8); m.visible = u > 0 && u < 1; m.position.set(-side * (h * 0.7 + (R(i) - 0.5) * 3 * u), 0.3 + Math.sin(u * 3.1) * (0.8 + R(i + 2) * 1.6), (R(i + 4) - 0.5) * 4 * u + 1); m.rotation.set(u * 7 + i, u * 5, i); });
  };
  g.userData.top = top; g.userData.stump = st;
  return g;
}

export function bird(color = '#FF5A1F', s = 1) {
  const g = new THREE.Group(), body = std(color, { roughness: 0.5 }), dark = std('#1B2140'), belly = std('#FFF2D0');
  put(g, new THREE.SphereGeometry(0.24, 18, 14), body, 0, 0, 0).scale.set(1.25, 0.95, 0.9);
  put(g, new THREE.SphereGeometry(0.17, 16, 12), belly, 0.08, -0.07, 0).scale.set(1.1, 0.85, 0.95);
  put(g, new THREE.SphereGeometry(0.155, 16, 12), body, 0.27, 0.17, 0);
  const beak = put(g, new THREE.ConeGeometry(0.06, 0.18, 8), std('#FFB400'), 0.45, 0.15, 0); beak.rotation.z = -Math.PI / 2;
  [-1, 1].forEach((z) => { put(g, new THREE.SphereGeometry(0.036, 8, 8), std('#FFFFFF'), 0.34, 0.2, z * 0.115); put(g, new THREE.SphereGeometry(0.019, 8, 8), dark, 0.365, 0.2, z * 0.135); });
  const tail = put(g, new THREE.ConeGeometry(0.11, 0.38, 4), body, -0.42, 0.03, 0); tail.rotation.z = Math.PI / 2; tail.scale.set(0.4, 1, 1);
  const wings = [-1, 1].map((z) => { const w = new THREE.Group(); w.position.set(-0.02, 0.06, z * 0.18); const m = put(w, new THREE.SphereGeometry(0.2, 14, 10), std(C(color).multiplyScalar(0.72)), -0.03, 0, z * 0.16); m.scale.set(0.85, 0.16, 1.25); g.add(w); return { w, z }; });
  g.userData.flap = (t, k = 1) => wings.forEach(({ w, z }) => { w.rotation.x = k > 0 ? -z * (0.15 + Math.sin(t * 17) * 0.85 * k) : z * 0.55; });
  g.userData.flap(0, 0); g.scale.setScalar(s); return g;
}

function rig(scene, E, { keyPos = [-14, 22, 12], keyI = 3.6, box: b = 26, key = '#FFF2D6', ground = '#6FA85A', hemiI = 1.1 } = {}) {
  scene.environment = E.envMap; scene.environmentIntensity = 1.0;
  const sun = lightRig(scene, { key, keyI, keyPos, target: [0, 0, 0], shadowBox: b, rimCol: '#9CD4FF', rimI: 0.9, sky: '#CFEBFF', ground, hemiI });
  sun.key.shadow.camera.far = 120; sun.key.shadow.camera.updateProjectionMatrix();
  return sun;
}

function house(p, x, z, i, side) {
  const walls = ['#FF8A3D', '#36B6FF', '#FFD23A', '#FF5E8E', '#7E6BFF', '#2FD0A0'], roofs = ['#B3202E', '#1D3F8F', '#8E2D12', '#5A1E6E'];
  const g = new THREE.Group(), wall = std(walls[i % 6]), trim = std('#FFF8EA'), glass = std('#1B4C9A', { roughness: 0.1, metalness: 0.5 });
  box(g, 6, 3.6, 6.4, wall, 0, 1.8, 0);
  const roof = put(g, new THREE.CylinderGeometry(0.01, 4.7, 2.2, 4), std(roofs[i % 4]), 0, 4.7, 0); roof.rotation.y = Math.PI / 4;
  const f = -side * 3.02;
  [-1.9, 1.9].forEach((dz) => { box(g, 0.1, 1.3, 1.4, trim, f, 2.1, dz); box(g, 0.12, 1.05, 1.15, glass, f - side * 0.02, 2.1, dz); box(g, 0.14, 1.05, 0.07, trim, f - side * 0.03, 2.1, dz); box(g, 0.3, 0.22, 1.5, std('#C8571F'), f - side * 0.1, 1.28, dz); for (let k = 0; k < 6; k++) put(g, new THREE.SphereGeometry(0.1, 8, 6), std(['#FF2E78', '#FFE14D', '#FF6A00'][k % 3]), f - side * 0.16, 1.46, dz - 0.6 + k * 0.24); });
  box(g, 0.12, 2.1, 1.2, std('#8A3A14'), f, 1.05, 0); put(g, new THREE.SphereGeometry(0.07, 8, 8), std('#FFD21E', { metalness: 0.8, roughness: 0.25 }), f - side * 0.1, 1.0, 0.35);
  box(g, 0.5, 1.5, 0.5, std('#9C4A2E'), 0.9, 5.0, -1.4);
  g.position.set(x, 0, z); p.add(g);
}

// ---------- the leafy street ----------
export function town(E) {
  const scene = new THREE.Scene(), ups = [], sd = [-0.5, 0.62, 0.45];
  const sk = sky(scene, { top: '#0645C8', horizon: '#58BCFF', sun: [-0.55, 0.5, -0.65], clouds: 0.36 });
  const sun = rig(scene, E, { keyPos: sd.map((v) => v * 32) });
  const lawn = std('#2FA83C', { map: noiseTex('lawn', '#58C64A', ['rgba(20,110,20,0.5)', 'rgba(180,240,90,0.45)'], 5000, [14, 40]), roughness: 0.95 }); lawn.color.set('#FFFFFF');
  flat(scene, 90, 200, lawn, 0, -0.01, -60);
  const road = std('#FFFFFF', { map: noiseTex('road', '#3A3F4E', ['rgba(220,225,235,0.14)', 'rgba(5,5,10,0.35)'], 9000, [2, 30]), roughness: 0.85 }); flat(scene, 7.6, 200, road, 0, 0.005, -60);
  for (let i = 0; i < 40; i++) flat(scene, 0.18, 2.2, std('#FFD21E'), 0, 0.015, 24 - i * 4.4);
  const walk = std('#FFFFFF', { map: noiseTex('walk', '#E8C39A', ['rgba(255,255,255,0.3)', 'rgba(150,90,40,0.18)'], 3000, [1, 40]), roughness: 0.8 });
  [-1, 1].forEach((s) => { flat(scene, 2.6, 200, walk, s * 5.35, 0.02, -60); box(scene, 0.22, 0.18, 200, std('#EEF0F4'), s * 3.9, 0.09, -60); for (let i = 0; i < 60; i++) flat(scene, 2.6, 0.04, std('#A57A50'), s * 5.35, 0.024, 26 - i * 2.2); });
  for (let i = 0; i < 24; i++) flat(scene, 0.9 + R(i), 0.5 + R(i + 2), std('#262A35'), (R(i + 4) - 0.5) * 6, 0.009 + i * 0.0001, 14 - i * 4);
  for (let i = 0; i < 11; i++) [-1, 1].forEach((s, k) => house(scene, s * (13.6 + R(i + k) * 1.4), 6 - i * 10.5 - k * 3, i * 2 + k, s));
  // picket fences, hedges, flowers, hydrants, mailboxes
  const white = std('#FFF8EA');
  [-1, 1].forEach((s) => { for (let i = 0; i < 90; i++) { const z = 22 - i * 1.0; box(scene, 0.08, 0.75, 0.16, white, s * 9.6, 0.38, z); } box(scene, 0.06, 0.1, 90, white, s * 9.6, 0.55, -22); });
  for (let i = 0; i < 260; i++) { const s = i % 2 ? 1 : -1, z = 18 - R(i) * 80, x = s * (6.9 + R(i + 3) * 2.4); put(scene, new THREE.SphereGeometry(0.07 + R(i + 1) * 0.05, 8, 6), std(['#FF2E78', '#FFE14D', '#FF6A00', '#9B4DFF', '#FFFFFF'][i % 5]), x, 0.13, z).castShadow = false; if (i % 3 === 0) put(scene, blob(), foliage('#17893A'), x + s * 0.3, 0.2, z - 0.3).scale.set(0.34, 0.26, 0.34); }
  [[4.4, 4], [-4.4, -12], [4.4, -30]].forEach(([x, z]) => { const r = std('#E8191F', { roughness: 0.35 }); put(scene, new THREE.CylinderGeometry(0.17, 0.2, 0.7, 12), r, x, 0.37, z); put(scene, new THREE.SphereGeometry(0.17, 12, 8), std('#FFD21E'), x, 0.74, z); });
  [[-6.9, 1.5, '#1D5BFF'], [6.9, -8, '#E8222B'], [-6.9, -26, '#FF8A00']].forEach(([x, z, c]) => { box(scene, 0.1, 1.0, 0.1, std('#5A3A22'), x, 0.5, z); box(scene, 0.34, 0.3, 0.55, std(c), x, 1.15, z); });
  const cars = [['#FF2E45', -2.5, -15, 0], ['#18B7E8', 2.5, -27, Math.PI], ['#FFC400', -2.5, -44, 0]].map(([c, x, z, ry]) => { const car = carBody(c, { len: 3.8 }); car.position.set(x, 0, z); car.rotation.y = ry; car.scale.setScalar(0.86); scene.add(car); return car; });
  // street trees (two rows each side) and distant woodland
  const trees = [];
  for (let i = 0; i < 11; i++) [-1, 1].forEach((s, k) => { const z = 5 - i * 5.8 - k * 2.4, t = tree(i * 2 + k + 1, { h: 6.0 + R(i * 5 + k) * 1.6, spread: 2.0 + R(i + k * 7) * 0.5, leaves: i < 5 ? 240 : 90 }); t.position.set(s * 6.9, 0, z); scene.add(t); trees.push({ t, z, s, i: i * 2 + k }); });
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, z = 10 - i * 5.2, t = tree(i + 40, { h: 7.5 + R(i) * 2, spread: 2.6, leaves: 40 }); t.position.set(s * (19 + R(i + 6) * 5), 0, z); scene.add(t); trees.push({ t, z: z - 1.5, s, i: i + 30 }); }
  const far = []; for (let i = 0; i < 26; i++) { const t = tree(i + 70, { h: 7 + R(i + 2) * 3, spread: 2.8, leaves: 0 }); t.position.set(-32 + i * 2.6, 0, -70 - R(i) * 12); scene.add(t); far.push({ t, z: t.position.z, s: i % 2 ? 1 : -1, i }); }
  trees.push(...far);
  const people = crowd(scene, [{ x: -5.6, z: -9, pose: 'stand' }, { x: 5.1, z: -16, pose: 'stand', walk: true }, { x: -4.9, z: -24, pose: 'stand', walk: true }, { x: 5.8, z: -35, pose: 'stand' }, { x: -5.4, z: -41, pose: 'stand' }]);
  ups.push((t) => { people.update(t); sk.material.uniforms.uT.value = t; });
  // falling leaves in the air
  const drift = Array.from({ length: 46 }, (_, i) => { const m = put(scene, new THREE.CircleGeometry(0.075, 6), std(['#8BE03C', '#FFD23A', '#37C24B'][i % 3], { side: THREE.DoubleSide }), 0, 0, 0); m.castShadow = false; return m; });
  ups.push((t) => drift.forEach((m, i) => { const y = ((6.5 - (t * (0.5 + R(i) * 0.6) + R(i + 3) * 7)) % 7 + 7) % 7; m.position.set((R(i + 9) - 0.5) * 12 + Math.sin(t * 2 + i) * 0.4, y, 8 - R(i + 13) * 30); m.rotation.set(t * 3 + i, t * 2, i); }));
  // heat state
  const top0 = C('#0645C8'), hor0 = C('#58BCFF'), top1 = C('#C2330A'), hor1 = C('#FFC23A'), key0 = C('#FFF2D6'), key1 = C('#FFB052');
  let hotK = 0, waveZ = -999;
  const apply = () => {
    sk.material.uniforms.top.value.copy(top0).lerp(top1, hotK); sk.material.uniforms.hor.value.copy(hor0).lerp(hor1, hotK); sk.material.uniforms.cl.value = 0.36 * (1 - hotK) + 0.02;
    sun.key.color.copy(key0).lerp(key1, hotK); lawn.color.set('#FFFFFF').lerp(C('#E8A04A'), hotK * 0.9); drift.forEach((m) => { m.visible = waveZ < -40; });
  };
  return {
    scene, trees, cars, sun, hydrants: null,
    /** every tree whose z is below `z` is down (falls over 9 m of wave travel); -999 = all standing, 999 = all cleared */
    wave(z) { waveZ = z; trees.forEach((o) => o.t.userData.set(Math.max(0, (z - o.z) / 9), o.s)); apply(); },
    heat(k) { hotK = k; apply(); },
    update: (t) => { ups.forEach((f) => f(t)); trees.forEach((o) => { if (waveZ <= o.z) o.t.userData.set(0, o.s, Math.sin(t * 1.2 + o.i) * 0.012); }); },
  };
}

// ---------- rainforest from above ----------
export function jungle(E) {
  const scene = new THREE.Scene();
  const sk = sky(scene, { top: '#0538B0', horizon: '#7AD4FF', sun: [0.5, 0.45, -0.7], clouds: 0.28 });
  rig(scene, E, { keyPos: [16, 24, 8], box: 36, ground: '#1D6A34' });
  flat(scene, 400, 400, std('#0C5A2A', { roughness: 1 }), 0, -0.05, -80);
  const river = (z) => Math.sin(z * 0.11) * 5 + Math.sin(z * 0.037) * 4;
  const pts = []; const idx = []; const N = 160; for (let i = 0; i <= N; i++) { const z = 30 - i * 1.4, w = 1.7 + Math.sin(i * 0.3) * 0.3; pts.push(river(z) - w, 0.05, z, river(z) + w, 0.05, z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  put(scene, rg, std('#16B4E0', { roughness: 0.12, metalness: 0.35, side: THREE.DoubleSide })).castShadow = false;
  const COLS = ['#0F7A30', '#1E9E3A', '#37C24B', '#6FD433', '#0E8F58', '#14662A'];
  const n = 3600, im = new THREE.InstancedMesh(blob(), foliage('#FFFFFF'), n), D = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < n * 2 && k < n; i++) { const z = 28 - Math.pow(R(i + 1), 1.35) * 190, x = (R(i * 3 + 7) - 0.5) * (50 + (28 - z) * 0.7); if (Math.abs(x - river(z)) < 2.9) continue; const s = 0.75 + R(i + 11) * 1.15, tall = i % 41 === 0 ? 1.7 : 1; D.position.set(x, s * 0.6 * tall, z); D.rotation.set(0, R(i) * 6, 0); D.scale.set(s, s * 0.9 * tall, s); D.updateMatrix(); im.setMatrixAt(k, D.matrix); im.setColorAt(k, C(COLS[i % 6])); k++; }
  im.count = k; im.castShadow = im.receiveShadow = true; scene.add(im);
  // vapour rising from the canopy
  const vap = Array.from({ length: 70 }, (_, i) => { const s = glow('#EAFBFF', 2.4, 0.3); s.material.blending = THREE.NormalBlending; scene.add(s); return s; });
  // the river in the sky: a flowing band of mist with bright droplets
  const band = Array.from({ length: 90 }, () => { const s = glow('#FFFFFF', 4.2, 0.8); s.material.blending = THREE.NormalBlending; scene.add(s); return s; });
  const drops = Array.from({ length: 60 }, (_, i) => put(scene, new THREE.SphereGeometry(0.24 + R(i) * 0.16, 10, 8), std('#0A8CFF', { emissive: C('#0A6CFF'), emissiveIntensity: 0.7 }), 0, 0, 0));
  const flock = Array.from({ length: 5 }, (_, i) => { const b = bird(['#FF2E45', '#FFC400', '#1D8BFF'][i % 3], 1.5); scene.add(b); return b; });
  let f = 1;
  const update = (t) => {
    sk.material.uniforms.uT.value = t;
    vap.forEach((s, i) => { const u = (t * (0.16 + R(i) * 0.12) + R(i + 5)) % 1; s.position.set((R(i + 2) - 0.5) * 38 + u * 3, 1.5 + u * 10, 4 - R(i + 8) * 55); s.material.opacity = 0.34 * Math.sin(u * Math.PI) * f; s.scale.setScalar(1.2 + u * 3.4); });
    const path = (u) => V3(-34 + u * 68, 12.5 + Math.sin(u * 9 + t * 0.8) * 1.3 + u * 2, -30 - Math.sin(u * 3.1) * 12);
    band.forEach((s, i) => { const u = (i / 90 + t * 0.055) % 1, p = path(u); s.position.set(p.x, p.y + (R(i) - 0.5) * 1.6, p.z + (R(i + 3) - 0.5) * 2); s.visible = f > 0.02 && u < f; s.scale.setScalar(4.6 + R(i + 9) * 3.4); });
    drops.forEach((m, i) => { const u = (i / 60 + t * 0.12) % 1, p = path(u); m.position.set(p.x, p.y + (R(i + 1) - 0.5) * 4.2, p.z + 1.4 + R(i + 4) * 2); m.visible = f > 0.02 && u < f; m.scale.setScalar(0.55 + R(i + 2) * 0.75); m.scale.x *= 1.7; });
    flock.forEach((b, i) => { b.position.set(((t * 2.2 + i * 3.1) % 30) - 15, 6.5 + Math.sin(t * 1.4 + i) * 0.7 + i * 0.35, -6 - i * 2.4); b.userData.flap(t + i * 0.4, 1); });
  };
  return { scene, update, flow(k) { f = k; } };
}

// ---------- farm ----------
export function farm(E) {
  const scene = new THREE.Scene(), sd = [-0.55, 0.6, 0.4];
  const sk = sky(scene, { top: '#0645C8', horizon: '#6CC8FF', sun: [0.55, 0.42, -0.7], clouds: 0.12 });
  const sun = rig(scene, E, { keyPos: sd.map((v) => v * 30), ground: '#8A6A3A' });
  const soil = std('#FFFFFF', { map: noiseTex('soil', '#7A4A24', ['rgba(40,20,5,0.45)', 'rgba(200,130,70,0.35)'], 7000, [16, 24]), roughness: 1 }); flat(scene, 200, 160, soil, 0, 0, -50);
  const cracks = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: ctex('cracks', 512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#3A1D06'; g.lineCap = 'round'; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const cx = x * 85 + R(x + y * 6) * 60, cy = y * 85 + R(x * 7 + y) * 60; for (let k = 0; k < 3; k++) { g.lineWidth = 2 + R(x + k) * 5; g.beginPath(); g.moveTo(cx, cy); let px = cx, py = cy; const a = k * 2.1 + R(x * y + k) * 1.5; for (let j = 0; j < 4; j++) { px += Math.cos(a + (R(j + x * 9 + y) - 0.5) * 1.4) * 26; py += Math.sin(a + (R(j + y * 5 + x) - 0.5) * 1.4) * 26; g.lineTo(px, py); } g.stroke(); } } }, [7, 10]) });
  flat(scene, 60, 60, cracks, 0, 0.03, -10).receiveShadow = false;
  // crop rows
  const green = C('#46C92C'), brown = C('#B07A2A'), cropM = std('#46C92C', { roughness: 0.7, side: THREE.DoubleSide }), headM = std('#FFD22E');
  const leaf = new THREE.ConeGeometry(0.13, 1.0, 5); leaf.translate(0, 0.5, 0);
  const NC = 560, stalks = new THREE.InstancedMesh(leaf, cropM, NC * 3), heads = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.07, 0.22, 4, 8), headM, NC), D = new THREE.Object3D(); stalks.castShadow = heads.castShadow = true; stalks.receiveShadow = true; scene.add(stalks, heads);
  const cropAt = (i) => { const col = i % 16, row = Math.floor(i / 16); return [-12 + col * 1.6 + (R(i) - 0.5) * 0.25, 9 - row * 1.0 + (R(i + 4) - 0.5) * 0.3]; };
  const grow = (dry) => {
    for (let i = 0; i < NC; i++) { const [x, z] = cropAt(i), h = (0.85 + R(i + 2) * 0.35) * (1 - 0.45 * dry), droop = dry * (0.35 + R(i + 6) * 0.55);
      for (let k = 0; k < 3; k++) { D.position.set(x, 0, z); D.rotation.set(0, k * 2.1 + i, (k === 0 ? 0 : 0.5) + droop); D.scale.set(1, h * (k === 0 ? 1.15 : 0.8), 1); D.updateMatrix(); stalks.setMatrixAt(i * 3 + k, D.matrix); }
      const a = droop, hh = h * 1.2; D.position.set(x - Math.sin(a) * Math.cos(i) * hh, Math.cos(a) * hh, z + Math.sin(a) * Math.sin(i) * hh); D.rotation.set(0, i, a); D.scale.setScalar(Math.max(0.05, 1 - dry * 0.75)); D.updateMatrix(); heads.setMatrixAt(i, D.matrix); }
    stalks.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
  };
  // barn, silo, windmill, fence, hills
  const barn = new THREE.Group(); box(barn, 7, 4.2, 5, std('#E01F26'), 0, 2.1, 0); const roof = put(barn, new THREE.CylinderGeometry(3.4, 3.4, 5.4, 4, 1, false, Math.PI / 4), std('#3A2A4A'), 0, 4.2, 0); roof.rotation.x = Math.PI / 2; roof.scale.set(1.15, 1, 0.55); box(barn, 2.2, 2.8, 0.1, std('#FFF3DC'), 0, 1.4, 2.52); box(barn, 1.9, 2.5, 0.12, std('#9C141A'), 0, 1.3, 2.54); [-0.7, 0.7].forEach((a) => { const m = box(barn, 0.14, 2.9, 0.14, std('#FFF3DC'), 0, 1.3, 2.62); m.rotation.z = a; }); barn.position.set(-10.5, 0, -30); barn.rotation.y = 0.3; scene.add(barn);
  const silo = new THREE.Group(); put(silo, new THREE.CylinderGeometry(1.4, 1.4, 7, 20), std('#C9D4E4', { metalness: 0.6, roughness: 0.35 }), 0, 3.5, 0); put(silo, new THREE.SphereGeometry(1.4, 20, 10, 0, 7, 0, 1.6), std('#E01F26'), 0, 7, 0); silo.position.set(-5, 0, -33); scene.add(silo);
  const mill = new THREE.Group(); put(mill, new THREE.CylinderGeometry(0.15, 0.7, 8, 6), std('#E8EEF6', { metalness: 0.5, roughness: 0.4 }), 0, 4, 0); const rotor = new THREE.Group(); rotor.position.set(0, 8, 0.4); for (let i = 0; i < 8; i++) { const b = new THREE.Group(); b.rotation.z = i * Math.PI / 4; box(b, 0.42, 1.7, 0.05, std(i % 2 ? '#FFFFFF' : '#FF8A1F'), 0, 1.25, 0); rotor.add(b); } mill.add(rotor); mill.position.set(9, 0, -27); scene.add(mill);
  for (let i = 0; i < 40; i++) { box(scene, 0.14, 1.0, 0.14, std('#8A5A2A'), -30 + i * 1.55, 0.5, -26); } [0.45, 0.8].forEach((y) => box(scene, 62, 0.08, 0.06, std('#8A5A2A'), 0, y, -26));
  const hillM = [std('#3FA83A', { roughness: 1 }), std('#2C8A4A', { roughness: 1 })];
  for (let i = 0; i < 12; i++) { const h = put(scene, new THREE.SphereGeometry(12 + R(i) * 10, 40, 20), hillM[i % 2], -60 + i * 11, -4, -75 - R(i + 3) * 20); h.scale.y = 0.55; h.castShadow = false; for (let k = 0; k < 7; k++) { const st = stump(0.4, 0.7); const a = R(i * 11 + k) * 2.4 - 1.2; st.position.set(h.position.x + Math.sin(a) * 6, -4 + h.geometry.parameters.radius * 0.55 * Math.cos(a * 0.55) - 0.4, h.position.z + h.geometry.parameters.radius * 0.45); scene.add(st); } }
  // puffy clouds that can thin out
  const cloudM = std('#FFFFFF', { roughness: 1, emissive: C('#9FC4E8'), emissiveIntensity: 0.35 });
  const clouds = [[-7, 13, -36], [5, 15.5, -42], [10, 11, -38], [-2, 10.5, -50], [-13, 17, -52], [12, 19, -58]].map(([x, y, z], i) => { const g = new THREE.Group(); for (let k = 0; k < 9; k++) { const b = put(g, blob(), cloudM, (k - 4) * 0.85, Math.sin(k * 1.3 + i) * 0.45 + (k > 2 && k < 7 ? 0.7 : 0), (R(k + i) - 0.5) * 1.4); b.scale.setScalar(1.15 + R(k * 3 + i) * 1.05); b.castShadow = b.receiveShadow = false; } g.position.set(x, y, z); g.userData.p = [x, y, z]; scene.add(g); return g; });
  let cl = 1;
  const top0 = C('#0645C8'), hor0 = C('#6CC8FF'), top1 = C('#B9360C'), hor1 = C('#FFC448');
  let dryK = 0; grow(0);
  const api = {
    scene,
    dry(k) { if (Math.abs(k - dryK) < 0.004) return; dryK = k; grow(k); cropM.color.copy(green).lerp(brown, k); headM.color.set('#FFD22E').lerp(C('#8A5A1E'), k); soil.color.set('#FFFFFF').lerp(C('#FFC07A'), k); cracks.opacity = k * 0.95; hillM[0].color.set('#3FA83A').lerp(C('#C8842C'), k); hillM[1].color.set('#2C8A4A').lerp(C('#A8602A'), k); sk.material.uniforms.top.value.copy(top0).lerp(top1, k); sk.material.uniforms.hor.value.copy(hor0).lerp(hor1, k); sun.key.color.set('#FFF2D6').lerp(C('#FFAE4E'), k); },
    clouds(k) { cl = k; },
    update(t) { sk.material.uniforms.uT.value = t; rotor.rotation.z = -t * 0.9; clouds.forEach((g, i) => { const [x, y, z] = g.userData.p; const u = clamp(cl * 1.6 - i * 0.12); g.position.set(x + Math.sin(t * 0.15 + i) + (1 - cl) * (i % 2 ? 16 : -16), y, z); g.scale.setScalar(Math.max(0.001, u)); }); },
  };
  return api;
}

// ---------- stump field with log stacks ----------
export function logyard(E) {
  const scene = new THREE.Scene();
  const sk = sky(scene, { top: '#3A1C9E', horizon: '#FF9A4A', sun: [-0.55, 0.22, -0.75], clouds: 0.35, warm: 0.6 });
  rig(scene, E, { keyPos: [-18, 14, 10], key: '#FFD2A0', ground: '#8A5A3A' });
  flat(scene, 200, 160, std('#FFFFFF', { map: noiseTex('dirt', '#9A5A2C', ['rgba(50,22,5,0.45)', 'rgba(230,160,90,0.4)', 'rgba(60,110,30,0.25)'], 8000, [14, 18]), roughness: 1 }), 0, 0, -50);
  for (let i = 0; i < 150; i++) { const x = (R(i) - 0.5) * 44, z = 8 - R(i + 5) * 60; if (Math.abs(x) < 6 && z > -14) continue; const s = stump(0.25 + R(i + 2) * 0.4, 0.3 + R(i + 3) * 0.5); s.position.set(x, 0, z); s.rotation.y = i; scene.add(s); }
  const bark = std('#7A4A24', { roughness: 0.95 }), end = stump(0.4, 0.1).children[0].material[1];
  const stack = (x, z, ry, base = 5, len = 4.4) => { const g = new THREE.Group(); for (let r = 0; r < base; r++) for (let k = 0; k < base - r; k++) { const rad = 0.4 + (R(r * 9 + k) - 0.5) * 0.07, m = put(g, new THREE.CylinderGeometry(rad, rad, len + R(k + r) * 0.5, 16), [bark, end, end], (k - (base - r - 1) / 2) * 0.84, 0.42 + r * 0.72, (R(k * 5 + r) - 0.5) * 0.3); m.rotation.x = Math.PI / 2; } g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };
  stack(-3.4, -2.5, 0.45); stack(4.2, -6, -0.4, 6); stack(-7.5, -15, 0.15, 6); stack(3, -24, -0.2, 5); stack(11, -17, 0.5, 4);
  for (let i = 0; i < 120; i++) { const c = put(scene, new THREE.BoxGeometry(0.08 + R(i) * 0.2, 0.04, 0.05 + R(i + 1) * 0.1), std(i % 2 ? '#F0C07A' : '#C98A45'), (R(i + 7) - 0.5) * 16, 0.03, 8 - R(i + 9) * 18); c.rotation.y = i; }
  const puffs = Array.from({ length: 80 }, (_, i) => { const s = glow(i % 3 ? '#B7AEC4' : '#7D7590', 1.6, 0.6); s.material.blending = THREE.NormalBlending; scene.add(s); return s; });
  const src = [[-3.4, 3.4, -2.5], [4.2, 4.2, -6], [-7.5, 4.4, -15], [3, 3.8, -24]];
  const update = (t) => { sk.material.uniforms.uT.value = t; puffs.forEach((s, i) => { const [x, y, z] = src[i % 4], u = (t * 0.22 + R(i)) % 1; s.position.set(x + (R(i + 3) - 0.5) * 1.6 + u * u * 3, y - 0.8 + u * 8, z + (R(i + 6) - 0.5) * 2); s.scale.setScalar(1.1 + u * 4.2); s.material.opacity = 0.62 * Math.sin(u * Math.PI); }); };
  return { scene, update, src };
}

// ---------- the planet ----------
export function planet(E) {
  const w = space(E, { seed: 5 });
  const tex = (dry) => { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = dry ? '#1B55A8' : '#0B63D6'; x.fillRect(0, 0, 2048, 1024);
    const cols = dry ? ['#C8742C', '#E0A048', '#9A5422', '#F0C06A'] : ['#2FB34F', '#1F8A45', '#66CC3A', '#C9A24A'];
    for (let k = 0; k < 12; k++) { const cx = R(k + 21) * 2048, cy = 200 + R(k + 31) * 620; for (let i = 0; i < 900; i++) { x.fillStyle = cols[(i % 9 === 0) ? 3 : i % 3]; const a = R(k * 997 + i) * 6.283, rr = Math.pow(R(k * 991 + i + 7), 0.7) * (1 + 0.45 * Math.sin(a * 3 + k) + 0.25 * Math.sin(a * 7 + k * 2)); [-2048, 0, 2048].forEach((wrap) => { x.beginPath(); x.ellipse(wrap + cx + Math.cos(a) * rr * 190, cy + Math.sin(a) * rr * 125, 4 + R(i + k) * 15, 3 + R(i + k + 2) * 11, R(i) * 3, 0, 7); x.fill(); }); } }
    x.fillStyle = '#F4FAFF'; x.fillRect(0, 0, 2048, 40); x.fillRect(0, 976, 2048, 48); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
  const g = new THREE.Group(); w.scene.add(g);
  const ball = (t, r) => put(g, new THREE.SphereGeometry(r, 72, 54), std('#FFFFFF', { map: t, roughness: 0.62, emissive: C('#FFFFFF'), emissiveMap: t, emissiveIntensity: 0.2, transparent: true }), 0, 0, 0);
  const green = ball(tex(false), 3), brown = ball(tex(true), 3.008); brown.material.opacity = 0; brown.renderOrder = 1;
  const clT = ctex('pclouds', 1024, 512, (x, wd, h) => { x.clearRect(0, 0, wd, h); for (let i = 0; i < 90; i++) { const cx = R(i + 51) * wd, cy = R(i + 52) * h, r = 6 + R(i + 53) * 20; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r * 2.4); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.save(); x.translate(cx, cy); x.scale(1.8, 0.7); x.translate(-cx, -cy); x.fillRect(cx - r * 2.4, cy - r * 2.4, r * 4.8, r * 4.8); x.restore(); } });
  const clouds = put(g, new THREE.SphereGeometry(3.05, 64, 48), std('#FFFFFF', { map: clT, transparent: true, depthWrite: false, roughness: 1 }), 0, 0, 0); clouds.renderOrder = 2;
  const halo = glow('#3FA9FF', 9.4, 0.5); g.add(halo);
  const shellM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: C('#35D8FF') }, uA: { value: 0 }, uT: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; uniform float uA, uT; varying vec3 vN, vV, vP; void main(){ float f = pow(max(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0), 2.0); float w = sin(vP.y*5.0 - uT*2.5) * 0.5 + 0.5; float a = (f * 1.2 + 0.05 + pow(w, 8.0) * 0.12) * uA; gl_FragColor = vec4(uC * a, a); }' });
  const shell = put(g, new THREE.SphereGeometry(3.7, 72, 54), shellM, 0, 0, 0); shell.castShadow = shell.receiveShadow = false; shell.renderOrder = 3;
  const base = w.update; let dryK = 0;
  return {
    scene: w.scene, group: g,
    brown(k) { dryK = k; brown.material.opacity = k; brown.visible = k > 0.01; clouds.material.opacity = 0.42 - 0.34 * k; halo.material.color.set('#3FA9FF').lerp(C('#FF7A2E'), k); },
    air(k) { shellM.uniforms.uA.value = k; },
    update(t) { base(t); green.rotation.y = brown.rotation.y = t * 0.12 + 1.2; clouds.rotation.y = t * 0.17; shellM.uniforms.uT.value = t; },
  };
}
export { contactShadow };
