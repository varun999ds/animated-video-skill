// HAIR FOLLICLE kit (VarunStyle1): a vivid cut-away of a hair follicle. Vertical layout (portrait friendly): hair shaft grows up out of the skin.
// follicle(E) -> { scene, sun, update(t), pig, mel, stem, ox, gran, scat }  (the shot sets these 0..1 values / the pig(a,t) function before shoot())
//   pig(a, t): pigment 0..1 at age fraction a along the shaft (a = 0 at the bulb, 1 at the tip)     mel: melanocyte health 0..1
//   stem: stem-cell reserve 0..1     ox: oxidative-stress sparks 0..1     gran: pigment granule flow 0..1     scat: light-scatter beams 0..1
import * as THREE from 'three';
import { lightRig } from './engine.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...o });
const phys = (o = {}) => new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.15, ...o });
const glow = (c, i = 2.2) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: i, roughness: 0.4 });
const cvTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const haloTex = (col = '255,225,77') => cvTex(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.35, `rgba(${col},0.45)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, w, w); });

// backdrop: y -5 .. 6.5 mapped onto the canvas. air (purple) above y 2.7, epidermis band 2.0-2.7, dermis (pink) below
const Y0 = -10, Y1 = 6.5, PW = 16;
const tissueTex = () => cvTex(1024, 1056, (c, w, h) => {
  const row = (y) => ((Y1 - y) / (Y1 - Y0)) * h;
  // air: bright sky with a full-colour rainbow arc (rainbow-video palette)
  let g = c.createLinearGradient(0, 0, 0, row(2.7)); g.addColorStop(0, '#1E78F0'); g.addColorStop(1, '#BDE6FF'); c.fillStyle = g; c.fillRect(0, 0, w, row(2.7));
  const cols = ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#3A5BFF', '#B06BFF']; const cy = row(2.7) + 70;
  cols.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 17; c.globalAlpha = 0.95; c.beginPath(); c.arc(w / 2, cy, 262 - i * 15.5, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1;
  for (let i = 0; i < 7; i++) { const x = rnd(i + 4) * w, y = rnd(i + 14) * row(2.4), r = 40 + rnd(i) * 40; c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(x, y, r * 1.6, r * 0.5, 0, 0, 7); c.fill(); }
  g = c.createLinearGradient(0, row(2.7), 0, row(2.0)); g.addColorStop(0, '#FFE08A'); g.addColorStop(1, '#FF9A3C'); c.fillStyle = g; c.fillRect(0, row(2.7), w, row(2.0) - row(2.7));
  // dermis: electric blue to violet to hot magenta, with soft spectrum light streaks
  g = c.createLinearGradient(0, row(2.0), 0, h); g.addColorStop(0, '#2B7BFF'); g.addColorStop(0.45, '#6A2BFF'); g.addColorStop(1, '#C21CD8'); c.fillStyle = g; c.fillRect(0, row(2.0), w, h - row(2.0));
  c.save(); c.translate(w / 2, h / 2); c.rotate(-0.5); cols.forEach((col, i) => { c.fillStyle = col; c.globalAlpha = 0.09; c.fillRect(-900, -520 + i * 150, 1800, 90); }); c.restore(); c.globalAlpha = 1;
  for (let i = 0; i < 90; i++) { const x = rnd(i + 3) * w, y = row(1.9) + rnd(i + 7) * (h - row(1.9)), r = 14 + rnd(i + 11) * 34; c.fillStyle = 'rgba(160,240,255,' + (0.05 + rnd(i) * 0.08) + ')'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(20,10,80,0.5)'; c.fillRect(0, row(2.0) - 3, w, 6);
});

export function follicle(E) {
  const scene = new THREE.Scene(), ups = [];
  scene.background = new THREE.Color('#1E78F0'); scene.environment = E.envMap; scene.environmentIntensity = 0.55;
  const sun = lightRig(scene, { key: '#FFE8D0', keyI: 2.3, keyPos: [3, 5, 10], target: [0, 0, 0], shadowBox: 7, rimCol: '#FFB3E8', rimI: 1.6, sky: '#CFE8FF', ground: '#3A2A9C', hemiI: 1.0 });
  const api = { scene, sun, pig: () => 1, mel: 1, stem: 1, ox: 0, gran: 1, scat: 0, update(t) { ups.forEach((f) => f(t)); } };
  const put = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };

  // tissue backdrop
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(PW, Y1 - Y0), new THREE.MeshBasicMaterial({ map: tissueTex(), toneMapped: false })); bd.position.set(0, (Y0 + Y1) / 2, -1.5); scene.add(bd);
  // follicle sheath (translucent tube) + bulb + dermal papilla
  const sheath = put(scene, new THREE.CylinderGeometry(0.78, 0.78, 3.9, 36, 1, true), new THREE.MeshPhysicalMaterial({ color: '#E8FAFF', transparent: true, opacity: 0.32, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 }), 0, 0.35, 0);
  put(scene, new THREE.CylinderGeometry(0.84, 0.84, 3.9, 36, 1, true), new THREE.MeshBasicMaterial({ color: '#14307F', transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false }), 0, 0.35, 0);
  const bulb = put(scene, new THREE.SphereGeometry(1.0, 40, 28), phys({ color: '#FF5CBA', emissive: new THREE.Color('#FF1E9C'), emissiveIntensity: 0.3, transparent: true, opacity: 0.82, depthWrite: false }), 0, -1.75, 0); bulb.scale.set(1.0, 0.82, 1.0);
  put(scene, new THREE.SphereGeometry(0.5, 28, 20), glow('#FFD36A', 0.7), 0, -2.05, 0);
  void sheath;

  // the hair shaft: vertex colours = pigment along its length, scrolling slowly upward
  const SEG = 60, SY0 = -1.05, SY1 = 4.5, SH = SY1 - SY0;
  const shGeo = new THREE.CylinderGeometry(0.2, 0.2, SH, 16, SEG, false), shPos = shGeo.attributes.position, shCol = new Float32Array(shPos.count * 3); shGeo.setAttribute('color', new THREE.BufferAttribute(shCol, 3));
  const shaft = put(scene, shGeo, phys({ vertexColors: true, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }), 0, (SY0 + SY1) / 2, 0);
  const BROWN = new THREE.Color('#4B2712'), CLEAR = new THREE.Color('#F3F5FB'), tmp = new THREE.Color();
  ups.push((t) => {
    for (let i = 0; i < shPos.count; i++) {
      const a = (shPos.getY(i) + SH / 2) / SH, p = clamp(api.pig(a, t)), stripe = 0.92 + 0.08 * Math.sin((a * 9 - t * 0.9) * 6.283);
      tmp.copy(CLEAR).lerp(BROWN, p).multiplyScalar(stripe); shCol[i * 3] = tmp.r; shCol[i * 3 + 1] = tmp.g; shCol[i * 3 + 2] = tmp.b;
    }
    shGeo.attributes.color.needsUpdate = true;
    shaft.material.emissive.set('#FFFFFF'); shaft.material.emissiveIntensity = 0.04 + 0.1 * api.scat;
  });

  // pigment cells (melanocytes): orange bodies with little arms, around the bulb top
  const NM = 14, mels = [];
  for (let i = 0; i < NM; i++) {
    const ang = i * 2.399, y = -1.35 + rnd(i + 2) * 0.75, r = 0.48 + rnd(i + 5) * 0.1, g = new THREE.Group(), m = phys({ color: '#FF8A1F', emissive: new THREE.Color('#FF8A1F'), emissiveIntensity: 1.2 });
    put(g, new THREE.SphereGeometry(0.13, 16, 12), m).scale.set(1, 1.25, 1);
    for (let k = 0; k < 4; k++) { const c = put(g, new THREE.ConeGeometry(0.045, 0.28, 8), m); c.position.set(Math.cos(k * 1.57 + i) * 0.16, Math.sin(k * 1.57 + i) * 0.2, 0.0); c.rotation.z = k * 1.57 + i - 1.57; }
    g.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r); g.userData = { m, base: g.position.clone(), i }; scene.add(g); mels.push(g);
  }
  ups.push((t) => mels.forEach((g, i) => {
    const lvl = clamp(api.mel * NM * 1.0 - i + 0.5), m = g.userData.m;
    m.color.set('#7C7A8A').lerp(new THREE.Color('#FF8A1F'), lvl); m.emissive.copy(m.color); m.emissiveIntensity = 0.08 + 1.2 * lvl; g.scale.setScalar(0.72 + 0.34 * lvl + 0.03 * Math.sin(t * 3 + i));
    g.position.y = g.userData.base.y + 0.02 * Math.sin(t * 2 + i);
  }));

  // pigment granules streaming from the cells into the shaft
  const NG = 80, gran = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), glow('#8A4A1E', 1.0), NG); scene.add(gran);
  const D = new THREE.Object3D();
  ups.push((t) => {
    for (let j = 0; j < NG; j++) {
      const on = rnd(j + 77) < api.gran, u = (t * 0.55 + rnd(j)) % 1, c = mels[j % NM].userData.base;
      if (!on) { D.scale.setScalar(0); D.position.set(0, -50, 0); } else { const k = Math.min(1, u / 0.7), rise = Math.max(0, (u - 0.7) / 0.3); D.position.set(c.x * (1 - k) + c.x * 0.28 * k, c.y + 0.2 * k + rise * 0.5, c.z * (1 - k) + c.z * 0.28 * k); D.scale.setScalar(1 - rise); }
      D.updateMatrix(); gran.setMatrixAt(j, D.matrix);
    }
    gran.instanceMatrix.needsUpdate = true;
  });

  // stem cells (the color reserve): big glowing yellow spheres in the bulge; they dim and drift away as the reserve runs out
  const NS = 7, stems = [], hTex = haloTex('255,225,77');
  for (let i = 0; i < NS; i++) {
    const ang = i * 2.399 + 0.5, g = new THREE.Group(), m = phys({ color: '#FFE14D', emissive: new THREE.Color('#FFD21F'), emissiveIntensity: 1.1 });
    put(g, new THREE.SphereGeometry(0.2, 20, 16), m); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); h.scale.setScalar(0.62); g.add(h);
    g.position.set(Math.cos(ang) * 0.52, 0.85 + (i % 3) * 0.12, Math.sin(ang) * 0.52); g.userData = { m, h, base: g.position.clone(), ang }; scene.add(g); stems.push(g);
  }
  ups.push((t) => stems.forEach((g, i) => {
    const lvl = clamp(api.stem * NS * 1.0 - i + 0.5), m = g.userData.m, b = g.userData.base, away = 1 - lvl;
    m.color.set('#8F8A66').lerp(new THREE.Color('#FFE14D'), lvl); m.emissive.copy(m.color); m.emissiveIntensity = 0.1 + 1.0 * lvl; g.userData.h.material.opacity = 0.04 + 0.5 * lvl;
    g.scale.setScalar(0.45 + 0.6 * lvl + 0.04 * Math.sin(t * 4 + i)); g.position.set(b.x + Math.cos(g.userData.ang) * away * 0.55, b.y + away * (0.25 + 0.6 * rnd(i + 4)), b.z + Math.sin(g.userData.ang) * away * 0.4);
  }));
  // refill: yellow dots dropping from the stem cells to the pigment cells
  const NR = 28, refill = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 8, 6), glow('#FFE14D', 2.2), NR); scene.add(refill);
  ups.push((t) => {
    for (let j = 0; j < NR; j++) {
      const on = rnd(j + 33) < api.stem * 0.9, u = (t * 0.6 + rnd(j + 1)) % 1, a = stems[j % NS].userData.base, b = mels[j % NM].userData.base;
      if (!on) { D.scale.setScalar(0); D.position.set(0, -50, 0); } else { D.position.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u); D.scale.setScalar(Math.sin(u * 3.14) + 0.2); }
      D.updateMatrix(); refill.setMatrixAt(j, D.matrix);
    }
    refill.instanceMatrix.needsUpdate = true;
  });

  // oxidative stress: red-hot sparks swirling around the bulb
  const NO = 46, ox = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.07), glow('#FF2E3A', 3.0), NO); scene.add(ox);
  ups.push((t) => {
    for (let j = 0; j < NO; j++) {
      const on = rnd(j + 55) < api.ox, a = t * (0.7 + rnd(j) * 0.8) + j * 2.1, r = 0.55 + 0.35 * rnd(j + 9);
      if (!on) { D.scale.setScalar(0); D.position.set(0, -50, 0); } else { D.position.set(Math.cos(a) * r, -1.9 + ((t * 0.5 + rnd(j + 2) * 3) % 1.9), Math.sin(a) * r * 0.8); D.scale.setScalar(0.7 + 0.6 * Math.abs(Math.sin(t * 9 + j))); D.rotation.set(t * 3 + j, t * 2, 0); }
      D.updateMatrix(); ox.setMatrixAt(j, D.matrix);
    }
    ox.instanceMatrix.needsUpdate = true;
  });

  // light scattering inside a clear strand (above the skin): beams in from the left, scattered rays and sparks out
  const sc = new THREE.Group(); scene.add(sc);
  const beam = (x0, y0, x1, y1, w, col = '#FFFFFF', gi = 3) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), o = put(sc, new THREE.BoxGeometry(L, w, w), glow(col, gi), (x0 + x1) / 2, (y0 + y1) / 2, 0.3); o.rotation.z = Math.atan2(dy, dx); return o; };
  beam(-3.6, 3.45, -0.22, 3.45, 0.07, '#FFF3B0', 3.2); beam(-3.6, 2.85, -0.22, 3.05, 0.05, '#FFF3B0', 2.6); beam(-3.4, 4.1, -0.22, 3.8, 0.05, '#FFF3B0', 2.6);
  [[-40, 1.9], [-14, 2.2], [20, 1.8], [48, 2.1], [75, 1.5], [-70, 1.5]].forEach(([deg, len]) => { const r = deg * Math.PI / 180; beam(0.22, 3.45 + 0.1 * Math.sin(r), 0.22 + Math.cos(r) * len, 3.45 + Math.sin(r) * len, 0.045, '#FFFFFF', 2.4); });
  const NK = 26, sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), glow('#FFFFFF', 4), NK); sc.add(sparks);
  ups.push((t) => {
    sc.visible = api.scat > 0.01; sc.scale.setScalar(0.4 + 0.6 * api.scat);
    sc.position.set(-0.0 * (1 - api.scat), 3.45 * (1 - (0.4 + 0.6 * api.scat)), 0);
    for (let j = 0; j < NK; j++) { D.position.set((rnd(j + Math.floor(t * 14)) - 0.5) * 0.3, 2.7 + rnd(j + 40) * 1.7, (rnd(j + 80 + Math.floor(t * 14)) - 0.5) * 0.2); D.scale.setScalar(0.5 + rnd(j + Math.floor(t * 10)) * 1.2); D.rotation.set(0, 0, 0); D.updateMatrix(); sparks.setMatrixAt(j, D.matrix); }
    sparks.instanceMatrix.needsUpdate = true;
  });
  return api;
}
