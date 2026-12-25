// "Curious By Design" kit (VarunStyle1): rooftop, glowing studio (neural net, brain, exploding cube, icon carousel, blueprint bulb),
// Roman ruins. Each builder returns { scene, sun, update(t), ... }. Everything is procedural; no images.
import * as THREE from 'three';
import { lightRig } from './engine.js';
import { sky } from './scenes.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...o });
const phys = (o = {}) => new THREE.MeshPhysicalMaterial({ roughness: 0.35, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.15, ...o });
const glow = (c, i = 2.2) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: i, roughness: 0.4 });
const put = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const wrap = (scene, E, sun, ups) => ({ scene, sun, update(t) { ups.forEach((f) => f(t)); } });

// ── textures ────────────────────────────────────────────────────────────
const windowsTex = () => cv(256, 512, (c, w, h) => {
  c.fillStyle = '#15163A'; c.fillRect(0, 0, w, h);
  for (let y = 8; y < h - 8; y += 22) for (let x = 8; x < w - 8; x += 20) { const r = rnd(x * 7 + y); c.fillStyle = r > 0.55 ? (r > 0.85 ? '#FF9A3C' : '#FFD98A') : '#26275A'; c.fillRect(x, y, 11, 13); }
});
const earthTex = () => cv(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2B8CFF'); g.addColorStop(0.5, '#0C58E0'); g.addColorStop(1, '#2B8CFF'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) { const x = rnd(i) * w, y = h * (0.18 + rnd(i + 40) * 0.64); c.fillStyle = i % 3 ? '#2FD06A' : '#C9E66A'; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(x + (rnd(i * 9 + k) - 0.5) * 120, y + (rnd(i * 5 + k) - 0.5) * 70, 28 + rnd(k + i) * 50, 16 + rnd(k * 3 + i) * 32, rnd(k) * 3, 0, 7); c.fill(); } }
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(0, 0, w, 20); c.fillRect(0, h - 20, w, 20);
  for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(rnd(i + 90) * w, rnd(i + 70) * h, 50 + rnd(i) * 70, 8 + rnd(i + 3) * 12, 0, 0, 7); c.fill(); }
});
const archTex = () => cv(256, 512, (c, w, h) => {
  c.fillStyle = '#E8C690'; c.fillRect(0, 0, w, h);
  for (let tier = 0; tier < 3; tier++) { const y0 = tier * (h / 3), th = h / 3; for (let x = 0; x < 1; x++) { c.fillStyle = '#3A2418'; c.beginPath(); c.moveTo(60, y0 + th - 14); c.lineTo(60, y0 + th * 0.42); c.arc(128, y0 + th * 0.42, 68, Math.PI, 0); c.lineTo(196, y0 + th - 14); c.fill(); c.fillStyle = 'rgba(120,70,30,0.25)'; c.fillRect(0, y0 + th - 10, w, 10); } }
  for (let i = 0; i < 600; i++) { c.fillStyle = `rgba(110,70,30,${rnd(i) * 0.1})`; c.fillRect(rnd(i + 5) * w, rnd(i + 9) * h, 3, 3); }
});
const signTex = () => cv(1024, 640, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4A12C8'); g.addColorStop(1, '#C21CD8'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = '900 190px Inter'; c.lineWidth = 16; c.strokeStyle = '#1A0850'; c.strokeText('CURIOUS', w / 2, 210); c.fillStyle = '#FFFFFF'; c.fillText('CURIOUS', w / 2, 210);
  c.font = '900 150px Inter'; c.strokeText('BY DESIGN', w / 2, 400); c.fillStyle = '#FFE14D'; c.fillText('BY DESIGN', w / 2, 400);
  c.strokeStyle = '#FFE14D'; c.lineWidth = 8; c.setLineDash([22, 14]); c.strokeRect(34, 34, w - 68, h - 68); c.setLineDash([]);
  c.fillStyle = '#FFFFFF'; c.font = '900 60px Inter'; c.fillText('? ? ?', w / 2, 560);
});
const qTex = () => cv(256, 256, (c, w) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 230px Inter'; c.lineWidth = 18; c.strokeStyle = '#2A0A7A'; c.lineJoin = 'round'; c.strokeText('?', w / 2, 140); c.fillStyle = '#FFE14D'; c.fillText('?', w / 2, 140); });
const blueprintTex = () => cv(1024, 1024, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, w * 0.75); g.addColorStop(0, '#1F6BFF'); g.addColorStop(1, '#0A2A9A'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.arc(w / 2, h * 0.42, 250, 0, 7); c.stroke(); c.beginPath(); c.arc(w / 2, h * 0.42, 340, 0, 7); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(w / 2 - 420, h * 0.42); c.lineTo(w / 2 + 420, h * 0.42); c.moveTo(w / 2, h * 0.42 - 420); c.lineTo(w / 2, h * 0.42 + 420); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = '700 34px Inter'; c.fillText('FIG. 1', 70, 80); c.fillText('IDEA = CURIOSITY + DESIGN', 70, h - 70);
});

// ── ROOFTOP at golden hour: skyline, parapet, floating globe, glowing channel sign ──
export function roof(E) {
  const scene = new THREE.Scene(), ups = [], sd = [-0.5, 0.16, -0.85];
  sky(scene, { top: '#3A2AA8', horizon: '#FFAE6B', sun: sd, clouds: 0.55, warm: 1 });
  scene.environment = E.envMap; scene.environmentIntensity = 0.75; scene.fog = new THREE.Fog('#E58A7A', 30, 150);
  const sun = lightRig(scene, { key: '#FFC48A', keyI: 2.7, keyPos: [-5, 5, 9], target: [0, 1, 0], shadowBox: 6, rimCol: '#FFB3A0', rimI: 2.6, sky: '#FFD9C0', ground: '#7B5A8C', hemiI: 1.0 });
  const fill = new THREE.DirectionalLight('#FFF2E6', 0.9); fill.position.set(2.5, 2.2, 7); scene.add(fill);
  // roof deck
  const wt = windowsTex(); wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
  put(scene, new THREE.BoxGeometry(16, 0.6, 16), std({ color: '#6A5F92', roughness: 0.85 }), 0, -0.3, -2);
  for (let i = 0; i < 6; i++) put(scene, new THREE.BoxGeometry(2.6, 0.02, 2.6), std({ color: i % 2 ? '#A99EC3' : '#8F83AA', roughness: 0.9 }), -6 + (i % 3) * 5.2 / 1.0 * 0.8 + 2.4, 0.01, -2 + Math.floor(i / 3) * 3);
  put(scene, new THREE.BoxGeometry(16, 1.0, 0.5), std({ color: '#BDB3D6' }), 0, 0.5, -9.7); put(scene, new THREE.BoxGeometry(0.5, 1.0, 16), std({ color: '#BDB3D6' }), -7.8, 0.5, -2); put(scene, new THREE.BoxGeometry(0.5, 1.0, 16), std({ color: '#BDB3D6' }), 7.8, 0.5, -2);
  // string lights
  for (let i = 0; i < 14; i++) { const x = -7 + i, y = 3.4 - Math.sin((i / 13) * Math.PI) * 0.7; put(scene, new THREE.SphereGeometry(0.1, 10, 8), glow(['#FFD060', '#FF6AA8', '#6AD8FF'][i % 3], 3), x, y, -9); }
  // skyline
  for (let i = 0; i < 46; i++) {
    const w = 3 + rnd(i) * 6, h = 8 + rnd(i + 20) * 34, x = -60 + i * 2.7 + (rnd(i + 3) - 0.5) * 3, z = -26 - rnd(i + 8) * 38 - (i % 3) * 8;
    const t = wt.clone(); t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 6))); t.needsUpdate = true;
    const m = new THREE.MeshStandardMaterial({ color: '#7A6AB8', map: t, emissiveMap: t, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0.55, roughness: 0.7 });
    put(scene, new THREE.BoxGeometry(w, h, w), m, x, h / 2 - 20, z);
  }
  // globe + sign
  const globe = new THREE.Group(); scene.add(globe); globe.position.set(0, 3.2, -4);
  const ball = put(globe, new THREE.SphereGeometry(0.95, 48, 32), phys({ map: earthTex(), emissive: new THREE.Color('#2060C0'), emissiveMap: null, emissiveIntensity: 0.25, roughness: 0.5 }));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.12, 40, 24), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float f = pow(0.72 - dot(n * -1.0, v), 2.2); gl_FragColor = vec4(0.35, 0.7, 1.0, 1.0) * clamp(f * 2.2, 0.0, 1.0); }' })); globe.add(atm);
  globe.userData.rise = 0;
  const sign = new THREE.Group(); scene.add(sign); sign.position.set(-2.6, 0, -5.5); sign.rotation.y = 0.35;
  put(sign, new THREE.BoxGeometry(0.1, 2.4, 0.1), std({ color: '#2B2F4A', metalness: 0.6 }), -1.3, 1.2, 0); put(sign, new THREE.BoxGeometry(0.1, 2.4, 0.1), std({ color: '#2B2F4A', metalness: 0.6 }), 1.3, 1.2, 0);
  const rim = put(sign, new THREE.BoxGeometry(3.12, 2.0, 0.12), glow('#FF3FB5', 2.4), 0, 2.55, -0.02);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.85), new THREE.MeshBasicMaterial({ map: signTex(), toneMapped: false })); panel.position.set(0, 2.55, 0.05); sign.add(panel);
  const api = wrap(scene, E, sun, ups); api.globe = globe; api.sign = sign; api.rim = rim; api.panel = panel;
  ups.push((t) => { ball.rotation.y = t * 0.5; });
  return api;
}

// ── brain ──
function makeBrain(s = 1) {
  const g = new THREE.Group(), mat = phys({ color: '#FF7FB5', roughness: 0.4, emissive: new THREE.Color('#FF2E8A'), emissiveIntensity: 0.22, clearcoat: 0.9 });
  [-1, 1].forEach((side, h) => {
    const geo = new THREE.IcosahedronGeometry(1, 6), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.07 * Math.sin(x * 9 + y * 7) * Math.sin(z * 8 + y * 5 + h) + 0.045 * Math.sin((x + z) * 15 + y * 11);
      p.setXYZ(i, x * f * 0.78 + side * 0.02, y * f * 0.86, z * f * 1.12);
    }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.position.x = side * 0.5; m.castShadow = true; g.add(m);
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.7, 14), phys({ color: '#E2609A' })); stem.position.set(0, -0.78, -0.2); stem.rotation.x = 0.4; g.add(stem);
  g.scale.setScalar(s); return g;
}

// ── icons for the topic carousel ──
function icon(kind) {
  const g = new THREE.Group();
  if (kind === 'flask') {
    const pts = [[0, 0], [0.5, 0], [0.55, 0.05], [0.14, 0.62], [0.14, 0.95], [0.2, 0.98], [0.2, 1.05], [-0.0, 1.05]].map(([x, y]) => new THREE.Vector2(x, y));
    const glass = put(g, new THREE.LatheGeometry(pts, 32), phys({ color: '#BFF3FF', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false })); glass.position.y = -0.5;
    put(g, new THREE.CylinderGeometry(0.43, 0.5, 0.28, 28), glow('#2DFF9A', 1.8), 0, -0.4, 0); for (let i = 0; i < 3; i++) put(g, new THREE.SphereGeometry(0.07 + i * 0.02, 12, 10), glow('#9FFFD0', 2), -0.1 + i * 0.1, -0.1 + i * 0.22, 0.05);
  } else if (kind === 'chip') {
    put(g, new THREE.BoxGeometry(0.9, 0.9, 0.12), phys({ color: '#13245C', metalness: 0.4 })); put(g, new THREE.BoxGeometry(0.46, 0.46, 0.14), glow('#28F0FF', 2.4), 0, 0, 0.02);
    for (let i = 0; i < 6; i++) [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]].forEach(([x, y]) => { const o = put(g, new THREE.BoxGeometry(x ? 0.14 : 0.07, x ? 0.07 : 0.14, 0.05), std({ color: '#FFC83A', metalness: 0.9, roughness: 0.25 }), x + (x ? 0 : -0.3 + i * 0.12), y + (x ? -0.3 + i * 0.12 : 0), 0); void o; });
  } else if (kind === 'robot') {
    put(g, new THREE.BoxGeometry(0.9, 0.75, 0.7), phys({ color: '#FF5AA8', metalness: 0.2 })); put(g, new THREE.BoxGeometry(0.66, 0.34, 0.06), std({ color: '#150B3A' }), 0, 0.04, 0.35);
    [-0.17, 0.17].forEach((x) => put(g, new THREE.SphereGeometry(0.075, 12, 10), glow('#7DFFEA', 3), x, 0.04, 0.4)); put(g, new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8), std({ color: '#DDDDEE', metalness: 0.7 }), 0, 0.5, 0); put(g, new THREE.SphereGeometry(0.08, 12, 10), glow('#FFE14D', 3), 0, 0.68, 0);
    [-0.5, 0.5].forEach((x) => put(g, new THREE.CylinderGeometry(0.12, 0.12, 0.14, 16), std({ color: '#FFD23A', metalness: 0.5 }), x, 0, 0));  } else if (kind === 'column') {
    const m = std({ color: '#F4E6C8', roughness: 0.6 }); put(g, new THREE.BoxGeometry(0.8, 0.14, 0.8), m, 0, -0.6, 0); put(g, new THREE.CylinderGeometry(0.26, 0.3, 1.0, 20), m, 0, -0.05, 0); put(g, new THREE.BoxGeometry(0.8, 0.14, 0.8), m, 0, 0.52, 0); put(g, new THREE.TorusGeometry(0.3, 0.05, 8, 20), m, 0, 0.4, 0).rotation.x = Math.PI / 2;
    put(g, new THREE.BoxGeometry(0.96, 0.08, 0.96), glow('#FFB02E', 1.2), 0, -0.7, 0);
  } else if (kind === 'brain') { g.add(makeBrain(0.55)); }
  else if (kind === 'memory') {
    put(g, new THREE.SphereGeometry(0.42, 28, 20), glow('#FFD23A', 1.8)); const r = put(g, new THREE.TorusGeometry(0.62, 0.035, 10, 48), glow('#FFFFFF', 1.5)); r.rotation.x = 1.2; const r2 = put(g, new THREE.TorusGeometry(0.62, 0.035, 10, 48), glow('#FF7AD0', 1.5)); r2.rotation.x = 1.2; r2.rotation.y = 1.0;
  } else if (kind === 'clock') {
    put(g, new THREE.CylinderGeometry(0.55, 0.55, 0.14, 40), phys({ color: '#C9D3F5', roughness: 0.5 })).rotation.x = Math.PI / 2; put(g, new THREE.TorusGeometry(0.56, 0.07, 12, 40), glow('#FF7A1A', 1.6));
    put(g, new THREE.BoxGeometry(0.06, 0.34, 0.04), std({ color: '#1B1B3A' }), 0, 0.15, 0.1); const h = put(g, new THREE.BoxGeometry(0.28, 0.06, 0.04), std({ color: '#1B1B3A' }), 0.12, 0, 0.1); void h;
    put(g, new THREE.SphereGeometry(0.2, 16, 12), glow('#38E070', 2), 0.62, -0.5, 0.15);
  } else if (kind === 'phone') {
    put(g, new THREE.BoxGeometry(0.56, 1.0, 0.08), phys({ color: '#1A1F3C', metalness: 0.5 })); put(g, new THREE.PlaneGeometry(0.48, 0.9), glow('#2B7BFF', 1.2)).position.z = 0.045;
    [['#FF4D8D', -0.12, 0.25], ['#FFD23A', 0.12, 0.25], ['#38E070', -0.12, 0], ['#B06BFF', 0.12, 0], ['#28F0FF', -0.12, -0.25], ['#FF8A1F', 0.12, -0.25]].forEach(([c, x, y]) => put(g, new THREE.BoxGeometry(0.18, 0.18, 0.03), glow(c, 1.6), x, y, 0.06));
  } else { // more: a plus sign + sparkles
    put(g, new THREE.BoxGeometry(0.9, 0.24, 0.24), glow('#FF3FB5', 2.2)); put(g, new THREE.BoxGeometry(0.24, 0.9, 0.24), glow('#FF3FB5', 2.2));
    [[0.6, 0.55], [-0.6, 0.45], [0.5, -0.55]].forEach(([x, y], i) => put(g, new THREE.OctahedronGeometry(0.14 + i * 0.03), glow(['#FFE14D', '#28F0FF', '#9CFF4D'][i], 2.4), x, y, 0));
  }
  return g;
}
export const ICONS = ['flask', 'chip', 'robot', 'column', 'brain', 'memory', 'clock', 'phone', 'more'];

// ── STUDIO: a vivid glowing stage. Groups are shown one at a time with studio.show('net'|'brain'|'cubes'|'ring'|'bulb') ──
export function studio(E) {
  const scene = new THREE.Scene(), ups = [];
  scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  const bg = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT; varying vec3 vP; void main(){ float y = vP.y * 0.5 + 0.5; vec3 c = mix(vec3(0.06,0.08,0.36), vec3(0.34,0.10,0.78), smoothstep(0.35, 1.0, y)); c = mix(vec3(0.02,0.30,0.85), c, smoothstep(0.1, 0.55, y)); float a = atan(vP.z, vP.x); c += vec3(0.5,0.2,0.9) * 0.08 * sin(a * 3.0 + uT * 0.3); gl_FragColor = vec4(c, 1.0); }' }));
  scene.add(bg); ups.push((t) => { bg.material.uniforms.uT.value = t; });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64), std({ color: '#150F5A', metalness: 0.75, roughness: 0.22 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ringF = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.72, 80), new THREE.MeshBasicMaterial({ color: '#4DE3FF', toneMapped: false })); ringF.rotation.x = -Math.PI / 2; ringF.position.y = 0.01; scene.add(ringF);
  const sun = lightRig(scene, { key: '#FFFFFF', keyI: 1.6, keyPos: [3, 7, 6], target: [0, 1.5, 0], shadowBox: 6, rimCol: '#B06BFF', rimI: 3.4, sky: '#9FB6FF', ground: '#4B2BA8', hemiI: 0.6 });
  // sparkle dust
  const N = 260, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (rnd(i) - 0.5) * 18; pp[i * 3 + 1] = rnd(i + 7) * 9; pp[i * 3 + 2] = (rnd(i + 13) - 0.5) * 18 - 2; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#BFE6FF', size: 0.07, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);
  ups.push((t) => { dust.rotation.y = t * 0.03; dust.position.y = Math.sin(t * 0.4) * 0.15; });
  const G = {};
  const grp = (k) => { const g = new THREE.Group(); g.visible = false; scene.add(g); G[k] = g; return g; };

  // neural net: 4 layers stacked vertically
  const net = grp('net'), layers = [3, 5, 5, 3], ys = [0.6, 1.7, 2.8, 3.9], nodes = [], edges = [];
  const cols = ['#28F0FF', '#B06BFF', '#FF4DB0', '#FFD23A'];
  layers.forEach((n, li) => { const row = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.62; const m = glow(cols[li], 1.2); const o = put(net, new THREE.SphereGeometry(0.17, 20, 16), m, x, ys[li], 0); o.userData = { li, i }; row.push(o); } nodes.push(row); });
  for (let li = 0; li < 3; li++) nodes[li].forEach((a) => nodes[li + 1].forEach((b) => {
    const d = new THREE.Vector3().subVectors(b.position, a.position), len = d.length(); const m = new THREE.MeshStandardMaterial({ color: '#7FA8FF', emissive: new THREE.Color('#5E8CFF'), emissiveIntensity: 0.4, transparent: true, opacity: 0.85 });
    const e = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 6), m); e.position.copy(a.position).addScaledVector(d, 0.5); e.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); net.add(e); edges.push(e);
  }));
  net.userData.learn = 0;
  ups.push((t) => { const L = net.userData.learn; nodes.forEach((row, li) => row.forEach((o, i) => { const p = 0.5 + 0.5 * Math.sin(t * 4 - li * 1.3 + i); o.material.emissiveIntensity = 0.8 + p * (1.2 + 2.4 * L); o.scale.setScalar(1 + p * 0.25 * L); }));
    edges.forEach((e, k) => { e.material.emissiveIntensity = 0.3 + L * (0.8 + 1.6 * (0.5 + 0.5 * Math.sin(t * 5 - k * 0.7))); e.material.color.set(L > 0.5 ? '#FFE9A0' : '#7FA8FF'); e.material.emissive.set(L > 0.5 ? '#FFB020' : '#5E8CFF'); }); net.rotation.y = Math.sin(t * 0.5) * 0.35; });

  // brain + memory orb + travelling sparks
  const brainG = grp('brain'), br = makeBrain(1.15); br.position.y = 2.0; brainG.add(br);
  const orb = put(brainG, new THREE.SphereGeometry(0.28, 24, 18), glow('#FFD23A', 3), 0, 3.9, 0); const orbHalo = put(brainG, new THREE.SphereGeometry(0.5, 24, 18), new THREE.MeshBasicMaterial({ color: '#FFD23A', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 3.9, 0);
  const sparks = []; for (let i = 0; i < 9; i++) sparks.push(put(brainG, new THREE.SphereGeometry(0.07, 10, 8), glow(['#28F0FF', '#FF4DB0', '#FFFFFF'][i % 3], 4)));
  brainG.userData.mem = 0;
  ups.push((t) => { const m = brainG.userData.mem; br.rotation.y = t * 0.45; br.position.y = 2.0 + Math.sin(t * 1.2) * 0.06; br.children.slice(0, 2).forEach((h) => { h.material.emissiveIntensity = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * 6)) * (0.4 + m); });
    sparks.forEach((s, i) => { const u = ((t * 0.9 + i / 9) % 1), a = i * 2.4 + t * 0.6, r = 0.95 * (1 - u * 0.2); s.position.set(Math.cos(a) * r * (1 - u) * 0.9, 2.0 + Math.sin(a * 1.3) * 0.7 * (1 - u) + u * 1.9 * m, Math.sin(a) * r * (1 - u) * 0.9); s.scale.setScalar(0.4 + (1 - u) * 0.9); });
    orb.scale.setScalar(0.001 + m * (1 + 0.08 * Math.sin(t * 7))); orbHalo.scale.setScalar(0.001 + m * (1 + 0.1 * Math.sin(t * 5))); orb.position.y = orbHalo.position.y = 3.9 + Math.sin(t * 2) * 0.05; });

  // exploding cube (3x3x3)
  const cubeG = grp('cubes'), cubes = [], qplane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: qTex(), transparent: true, toneMapped: false, depthWrite: false })); cubeG.add(qplane);
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const k = cubes.length, hue = ((x + y * 0.5 + z * 0.3) / 3 + 0.5), c = new THREE.Color().setHSL(0.55 + hue * 0.45, 0.9, 0.55);
    const m = put(cubeG, new THREE.BoxGeometry(0.5, 0.5, 0.5), phys({ color: c, emissive: c.clone().multiplyScalar(0.5), emissiveIntensity: 0.8, roughness: 0.25 }), 0, 0, 0); m.userData = { b: new THREE.Vector3(x, y, z).multiplyScalar(0.54), r: new THREE.Vector3(rnd(k) - 0.5, rnd(k + 3) - 0.5, rnd(k + 6) - 0.5).multiplyScalar(2.2), k }; cubes.push(m);
  }
  cubeG.userData = { f: 0, spin: 0, q: 1 };
  ups.push((t) => { const { f, spin, q } = cubeG.userData; cubes.forEach((m) => { const { b, r, k } = m.userData; const out = b.clone().multiplyScalar(1 + f * 2.6).add(new THREE.Vector3(Math.sin(t * 1.3 + k) * 0.18 * f, Math.cos(t * 1.1 + k * 2) * 0.22 * f, 0)); m.position.copy(out).add(new THREE.Vector3(0, 2.2, 0)); m.rotation.set(r.x * f * 3 + spin, r.y * f * 3 + spin * 0.7, r.z * f * 2); m.scale.setScalar(1 - f * 0.12); });
    qplane.position.set(0, 2.2, 0.0); qplane.scale.setScalar(Math.max(0.001, q) * (1 + 0.05 * Math.sin(t * 5))); qplane.material.opacity = q; qplane.lookAt(scene.userData.camPos || new THREE.Vector3(0, 2.2, 9)); cubeG.rotation.y = Math.sin(t * 0.6) * 0.3 + spin; });

  // icon ring
  const ringG = grp('ring'), items = ICONS.map((k, i) => { const o = new THREE.Group(); o.add(icon(k)); ringG.add(o); return o; }); ringG.userData.sel = 0;
  ups.push((t) => { const sel = ringG.userData.sel, R = 2.6, n = items.length; ringG.rotation.y = -sel * (Math.PI * 2 / n);
    items.forEach((o, i) => { const th = i * Math.PI * 2 / n, front = Math.max(0, Math.cos(th - sel * (Math.PI * 2 / n))); o.position.set(Math.sin(th) * R, 2.0 + Math.sin(t * 1.6 + i) * 0.08, Math.cos(th) * R); o.scale.setScalar(0.7 + 0.8 * Math.pow(front, 3)); o.rotation.y = -ringG.rotation.y + Math.sin(t * 1.2 + i) * 0.35; }); });

  // blueprint wall + lightbulb
  const bulbG = grp('bulb'), wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: blueprintTex(), toneMapped: false })); wall.position.set(0, 2.6, -2.2); bulbG.add(wall);
  const glass = put(bulbG, new THREE.SphereGeometry(0.95, 40, 28), phys({ color: '#FFFFFF', transparent: true, opacity: 0.16, roughness: 0.04, depthWrite: false }), 0, 2.7, 0);
  put(bulbG, new THREE.CylinderGeometry(0.33, 0.45, 0.62, 28), std({ color: '#D7DCEB', metalness: 0.9, roughness: 0.25 }), 0, 1.5, 0); for (let i = 0; i < 3; i++) put(bulbG, new THREE.TorusGeometry(0.4 - i * 0.02, 0.04, 8, 28), std({ color: '#9AA3BF', metalness: 0.9 }), 0, 1.3 + i * 0.16, 0).rotation.x = Math.PI / 2;
  put(bulbG, new THREE.CylinderGeometry(0.16, 0.2, 0.2, 18), std({ color: '#2B2F4A' }), 0, 1.1, 0);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector3((u - 0.5) * 0.9, 2.5 + Math.sin(u * Math.PI * 7) * 0.13 + 0.12 * Math.sin(u * Math.PI), 0)); }
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.025, 8), new THREE.MeshBasicMaterial({ color: '#FFE9A8', toneMapped: false })); bulbG.add(fil); const filN = fil.geometry.index.count;
  const halo = put(bulbG, new THREE.SphereGeometry(1.5, 28, 20), new THREE.MeshBasicMaterial({ color: '#FFD060', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 2.7, 0);
  const bl = new THREE.PointLight('#FFC060', 0, 14, 1.6); bl.position.set(0, 2.7, 1.2); bulbG.add(bl);
  bulbG.userData = { draw: 0, on: 0 };
  ups.push((t) => { const { draw, on } = bulbG.userData; fil.geometry.setDrawRange(0, Math.floor(draw * filN / 3) * 3); fil.material.color.set(on > 0.05 ? '#FFFFFF' : '#9FD0FF'); halo.material.opacity = on * 0.22; bl.intensity = on * 20; glass.material.opacity = 0.16 + on * 0.12; halo.scale.setScalar(0.9 + on * 0.25 + Math.sin(t * 9) * 0.02 * on); });

  const api = wrap(scene, E, sun, ups); api.groups = G; api.net = net; api.brain = brainG; api.cubes = cubeG; api.ring = ringG; api.bulb = bulbG;
  api.show = (k) => { Object.keys(G).forEach((n) => { G[n].visible = n === k; }); floor.visible = ringF.visible = k !== 'bulb'; };
  return api;
}

// ── ROME: columns, arches and a colosseum wall at sunset ──
export function rome(E) {
  const scene = new THREE.Scene(), ups = [], sd = [-0.55, 0.2, -0.8];
  sky(scene, { top: '#3C3AB5', horizon: '#FFB070', sun: sd, clouds: 0.5, warm: 1 });
  scene.environment = E.envMap; scene.environmentIntensity = 0.35; scene.fog = new THREE.Fog('#F2B58A', 40, 140);
  const sun = lightRig(scene, { key: '#FFC084', keyI: 2.3, keyPos: [-6, 5, 8], target: [0, 2, 0], shadowBox: 9, rimCol: '#FF9CD0', rimI: 1.8, sky: '#FFD9B8', ground: '#8C6A58', hemiI: 0.6 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(120, 48), std({ color: '#D9B98A', roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  for (let i = 0; i < 40; i++) put(scene, new THREE.BoxGeometry(1.4 + rnd(i) * 0.8, 0.06, 1.2 + rnd(i + 3) * 0.6), std({ color: i % 2 ? '#C9A878' : '#E3C896', roughness: 0.9 }), (rnd(i + 9) - 0.5) * 14, 0.03, -2 + (rnd(i + 12) - 0.5) * 22);
  const stone = std({ color: '#F0DEB8', roughness: 0.62 }), dark = std({ color: '#CFB88C', roughness: 0.8 });
  const col = (x, z, h = 4.4, broken = false) => { const H = broken ? h * 0.55 : h; put(scene, new THREE.BoxGeometry(1.1, 0.25, 1.1), stone, x, 0.12, z); put(scene, new THREE.CylinderGeometry(0.4, 0.46, H, 24), stone, x, 0.25 + H / 2, z); if (!broken) { put(scene, new THREE.BoxGeometry(1.1, 0.22, 1.1), stone, x, 0.25 + H + 0.11, z); put(scene, new THREE.TorusGeometry(0.4, 0.06, 8, 24), stone, x, 0.25 + H - 0.1, z).rotation.x = Math.PI / 2; } };
  for (let i = 0; i < 6; i++) { col(-5 + i * 2.2, -5, 4.6, i === 4); col(-5 + i * 2.2, 0.5, 4.6, i === 2 || i === 5); }
    put(scene, new THREE.BoxGeometry(11.6, 0.35, 7.1), stone, 0, 4.65 + 0.9, -2.2).visible = false;
  for (let i = 0; i < 8; i++) put(scene, new THREE.CylinderGeometry(0.4, 0.46, 1.4 + rnd(i) * 1.2, 20), stone, 5 + rnd(i) * 3.5, 0.7, 3 + rnd(i + 8) * 3).rotation.z = (rnd(i + 3) - 0.5) * 1.4;
  const at = archTex(); at.wrapS = THREE.RepeatWrapping; at.repeat.set(16, 1);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 13, 96, 1, true, Math.PI * 0.525, Math.PI * 0.95), new THREE.MeshStandardMaterial({ map: at, emissiveMap: at, emissive: new THREE.Color('#FF9A50'), emissiveIntensity: 0.03, roughness: 0.9, side: THREE.DoubleSide })); scene.add(wall); wall.position.set(0, 6.5, -2);
  const N = 140, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (rnd(i) - 0.5) * 16; pp[i * 3 + 1] = rnd(i + 5) * 7; pp[i * 3 + 2] = (rnd(i + 9) - 0.5) * 14; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#FFE2A8', size: 0.06, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);
  ups.push((t) => { dust.position.y = Math.sin(t * 0.5) * 0.2; dust.rotation.y = t * 0.02; });
  return wrap(scene, E, sun, ups);
}
