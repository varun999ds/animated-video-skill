// Space kit (VarunStyle2-3DGame): nebula sky + stars, Voyager probe, golden record, Earth, Sun, solar-system map,
// signal beams, heliopause shell and a ground antenna. All procedural. Sizes are stylised, not to scale.
import * as THREE from 'three';
import { rnd } from './game.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial(o);
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const blob = (x, cx, cy, r, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };

/** soft round glow sprite (additive) */
export function glow(color = '#FFFFFF', size = 3, opacity = 1) {
  const t = canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s;
}

/** a space scene: vivid blue / violet / magenta nebula, 2600 stars, one warm key light. update(t) slowly turns the sky */
export function space(E, { seed = 1, key = [-8, 6, 9] } = {}) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.45; scene.background = new THREE.Color('#050626');
  const neb = canvasTex(2048, 1024, (x, w, h) => {
    x.fillStyle = '#070A33'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
    const cols = ['rgba(40,90,255,0.30)', 'rgba(150,60,255,0.28)', 'rgba(255,50,150,0.18)', 'rgba(0,210,255,0.20)', 'rgba(255,140,60,0.10)'];
    for (let i = 0; i < 260; i++) { const k = i + seed * 97, cy = h * 0.5 + Math.sin(rnd(k) * 12) * h * 0.32 + (rnd(k + 1) - 0.5) * 180; blob(x, rnd(k + 2) * w, cy, 40 + rnd(k + 3) * 210, cols[i % 5]); }
    for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(255,255,255,${0.15 + rnd(i + 7) * 0.5})`; x.fillRect(rnd(i + 11) * w, rnd(i + 13) * h, 1.5, 1.5); }
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.MeshBasicMaterial({ map: neb, side: THREE.BackSide, depthWrite: false, fog: false })); scene.add(sky);
  const dot = canvasTex(64, 64, (x) => blob(x, 32, 32, 32, 'rgba(255,255,255,1)'));
  [[2000, 1.1, '#DCE8FF'], [450, 2.2, '#FFFFFF'], [150, 3.4, '#FFE7B0']].forEach(([n, size, col], j) => { const p = []; for (let i = 0; i < n; i++) { const u = rnd(i + j * 999 + seed) * 2 - 1, a = rnd(i + j * 555 + 3) * 6.283, r = 140 + rnd(i + 5) * 100, s = Math.sqrt(1 - u * u); p.push(Math.cos(a) * s * r, u * r, Math.sin(a) * s * r); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size, map: dot, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); });
  const k = new THREE.DirectionalLight('#FFF0D8', 3.2); k.position.set(...key); scene.add(k);
  const r = new THREE.DirectionalLight('#4F8BFF', 2.4); r.position.set(7, 1, -6); scene.add(r);
  const f = new THREE.DirectionalLight('#D05BFF', 0.9); f.position.set(2, -6, 4); scene.add(f);
  scene.add(new THREE.HemisphereLight('#8FA8FF', '#2A1050', 0.55));
  return { scene, sky, update(t) { sky.rotation.y = t * 0.006; } };
}

const tube = (a, b, r, mat) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return m; };
/** parabolic dish opening toward +y, apex at the origin */
function dishMesh(R = 1.85, depth = 0.55) {
  const pts = []; for (let i = 0; i <= 24; i++) { const x = (i / 24) * R; pts.push(new THREE.Vector2(x, depth * (x / R) ** 2)); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 64), std({ color: '#F4F6FF', roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide })));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 8, 80), std({ color: '#C9CFE6', metalness: 0.8, roughness: 0.3 })); rim.rotation.x = Math.PI / 2; rim.position.y = depth; g.add(rim);
  [0.45, 0.72].forEach((k) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R * k, 0.012, 6, 64), std({ color: '#AEB6D6' })); c.rotation.x = Math.PI / 2; c.position.y = depth * k * k + 0.012; g.add(c); });
  const sm = std({ color: '#B9C0DA', metalness: 0.8, roughness: 0.35 }), tip = V3(0, depth + R * 0.5, 0);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; g.add(tube(V3(Math.cos(a) * R * 0.82, depth * 0.67, Math.sin(a) * R * 0.82), tip, 0.022, sm)); }
  const sub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.1, 0.16, 32), std({ color: '#FFFFFF', roughness: 0.4 })); sub.position.copy(tip); g.add(sub);
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.07, 0.4, 20), sm); horn.position.y = 0.2; g.add(horn);
  return g;
}

/** the golden record: radius r, face toward +z */
export function record(r = 1) {
  const face = canvasTex(1024, 1024, (x) => {
    const g = x.createLinearGradient(0, 0, 1024, 1024); g.addColorStop(0, '#FFF0A8'); g.addColorStop(0.35, '#E0A72C'); g.addColorStop(0.6, '#FFDA66'); g.addColorStop(1, '#A86E10'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    x.strokeStyle = 'rgba(110,66,0,0.45)'; x.lineWidth = 2; for (let i = 150; i < 500; i += 7) { x.beginPath(); x.arc(512, 512, i, 0, 7); x.stroke(); }
    x.fillStyle = '#F6C646'; x.beginPath(); x.arc(512, 512, 150, 0, 7); x.fill(); x.strokeStyle = '#7A4A00'; x.lineWidth = 6; x.stroke();
    x.lineWidth = 4; x.beginPath(); x.arc(450, 470, 40, 0, 7); x.stroke(); x.beginPath(); x.moveTo(500, 560); for (let i = 0; i < 12; i++) x.lineTo(500 + Math.cos(i * 0.52) * (40 + rnd(i) * 70), 560 + Math.sin(i * 0.52) * (40 + rnd(i) * 70)), x.moveTo(500, 560); x.stroke(); x.strokeRect(520, 430, 90, 40);
    x.fillStyle = '#5A3500'; x.beginPath(); x.arc(512, 512, 14, 0, 7); x.fill();
  });
  const g = new THREE.Group();
  const side = std({ color: '#C8901E', metalness: 0.55, roughness: 0.6, envMapIntensity: 0.4 }), top = std({ map: face, metalness: 0.15, roughness: 0.85, envMapIntensity: 0.2, emissive: '#FFFFFF', emissiveMap: face, emissiveIntensity: 0.12 });
  const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.07, 72), [side, top, top]); d.rotation.x = Math.PI / 2; g.add(d);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.035, 10, 80), side); g.add(rim);
  return g;
}

/** Voyager: dish opens toward -x, bus behind it, golden record on the +z side, long boom toward -y */
export function voyager() {
  const g = new THREE.Group();
  const white = std({ color: '#E9ECF8', roughness: 0.5, metalness: 0.15 }), metal = std({ color: '#AAB2CF', metalness: 0.85, roughness: 0.32 }), dark = std({ color: '#23263D', metalness: 0.5, roughness: 0.5 });
  const foil = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#C98A1C'; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { x.fillStyle = ['rgba(255,226,130,0.45)', 'rgba(130,80,0,0.35)', 'rgba(255,190,60,0.4)'][i % 3]; x.beginPath(); const cx = rnd(i) * w, cy = rnd(i + 1) * h; x.moveTo(cx, cy); x.lineTo(cx + rnd(i + 2) * 60 - 30, cy + rnd(i + 3) * 50); x.lineTo(cx + rnd(i + 4) * 60, cy + rnd(i + 5) * 30 - 15); x.fill(); } });
  const gold = std({ map: foil, metalness: 0.8, roughness: 0.34, emissive: '#3A2000', emissiveIntensity: 0.5 });
  const dish = dishMesh(1.85, 0.55); dish.rotation.z = Math.PI / 2; g.add(dish);
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.6, 10), [gold, dark, dark]); bus.rotation.z = Math.PI / 2; bus.position.x = 0.38; g.add(bus);
  const rec = record(0.42); rec.position.set(0.38, -0.05, 0.9); g.add(rec);
  // power source boom (3 finned cylinders)
  g.add(tube(V3(0.4, -0.7, 0), V3(1.5, -2.2, 0), 0.05, metal));
  for (let i = 0; i < 3; i++) { const c = V3(1.5, -2.2, 0).addScaledVector(V3(0.59, -0.81, 0), i * 0.56 + 0.15); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.48, 20), dark); body.position.copy(c); body.rotation.z = 0.63; g.add(body);
    for (let j = 0; j < 6; j++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.4, 0.025), metal); fin.position.copy(c); fin.rotation.set(0, 0, 0.63); fin.rotateY(j * 0.524); g.add(fin); } }
  // instrument boom
  const a = V3(0.5, 0.7, 0), b = V3(1.8, 2.7, 0.2); g.add(tube(a, b, 0.06, metal), tube(a.clone().add(V3(0.3, 0, 0)), b, 0.03, metal));
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.55), gold); box.position.copy(b); g.add(box);
  [[0.15, 0.4, 0.2, 0.14], [-0.2, 0.38, -0.12, 0.1]].forEach(([dx, dy, dz, r]) => { const lens = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.45, 20), white); lens.position.set(b.x + dx, b.y + dy, b.z + dz); lens.rotation.z = -0.5; g.add(lens); const glass = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 20), std({ color: '#101A50', metalness: 0.9, roughness: 0.1 })); glass.position.y = 0.23; glass.rotation.x = -Math.PI / 2; lens.add(glass); });
  // long lattice boom and two whip antennas
  const p0 = V3(0.7, -0.5, -0.2), p1 = V3(2.2, -1.0, -5.6); [[0, 0.09, 0], [0.08, -0.06, 0], [-0.08, -0.06, 0]].forEach((o) => g.add(tube(p0.clone().add(V3(...o)), p1.clone().add(V3(...o)), 0.012, metal)));
  for (let i = 1; i < 18; i++) { const c = p0.clone().lerp(p1, i / 18); g.add(tube(c.clone().add(V3(0, 0.09, 0)), c.clone().add(V3(0.08, -0.06, 0)), 0.008, metal), tube(c.clone().add(V3(0.08, -0.06, 0)), c.clone().add(V3(-0.08, -0.06, 0)), 0.008, metal)); }
  g.add(tube(V3(0.6, 0, 0.3), V3(4.2, 0.9, 3.0), 0.012, metal), tube(V3(0.6, 0, -0.3), V3(4.4, 1.7, -2.4), 0.012, metal));
  g.userData.record = rec;
  return g;
}

/** Earth with clouds and a blue rim; spin(t) */
export function earth(r = 1) {
  const map = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#0B63D6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) blob(x, rnd(i) * w, rnd(i + 1) * h, 40 + rnd(i + 2) * 90, 'rgba(20,150,240,0.5)');
    for (let c = 0; c < 11; c++) { const cx = rnd(c + 21) * w, cy = 90 + rnd(c + 31) * (h - 180); for (let i = 0; i < 70; i++) { x.fillStyle = i % 5 === 0 ? '#C9A24A' : i % 2 ? '#2FA84F' : '#1F8A45'; x.beginPath(); x.ellipse(cx + (rnd(c * 80 + i) - 0.5) * 190, cy + (rnd(c * 80 + i + 7) - 0.5) * 120, 8 + rnd(i + c) * 24, 6 + rnd(i + c + 2) * 17, rnd(i) * 3, 0, 7); x.fill(); } }
    x.fillStyle = '#F4FAFF'; x.fillRect(0, 0, w, 24); x.fillRect(0, h - 28, w, 28); });
  const clouds = canvasTex(1024, 512, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 220; i++) { x.save(); x.translate(rnd(i + 51) * w, rnd(i + 52) * h); x.scale(2.6, 0.7); blob(x, 0, 0, 10 + rnd(i + 53) * 26, 'rgba(255,255,255,0.65)'); x.restore(); } });
  const g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), std({ map, roughness: 0.6, emissive: '#FFFFFF', emissiveMap: map, emissiveIntensity: 0.18 })); g.add(ball);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(r * 1.015, 64, 48), std({ map: clouds, transparent: true, depthWrite: false, roughness: 1 })); g.add(cl);
  g.add(glow('#3FA9FF', r * 3.1, 0.45));
  g.userData.spin = (t) => { ball.rotation.y = t * 0.15; cl.rotation.y = t * 0.2; };
  return g;
}

export function sun(r = 1.6) {
  const map = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#FF9A12'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) blob(x, rnd(i) * w, rnd(i + 3) * h, 4 + rnd(i + 5) * 20, i % 3 ? 'rgba(255,225,90,0.7)' : 'rgba(230,70,0,0.6)'); });
  const g = new THREE.Group(); const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.5, 1.35, 1.15) })); g.add(ball, glow('#FFB02E', r * 5.2, 0.8), glow('#FF5A1F', r * 8, 0.35));
  g.userData.spin = (t) => { ball.rotation.y = t * 0.1; }; return g;
}

/** a light / radio beam from a to b; set(k0, k1) shows the part between the two fractions, with a glowing head */
export function beam(a, b, color = '#8FF4FF', r = 0.07) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.7), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12, 1, true), mat), halo = new THREE.Mesh(new THREE.CylinderGeometry(r * 3, r * 3, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })), head = glow(color, r * 22);
  const faint = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, depthWrite: false }));
  g.add(core, halo, head, faint);
  const d = b.clone().sub(a), len = d.length(); d.normalize();
  const place = (m, k0, k1) => { const l = Math.max(0.001, (k1 - k0) * len); m.scale.y = l; m.position.copy(a).addScaledVector(d, k0 * len + l / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d); };
  place(faint, 0, 1);
  g.userData.set = (k0, k1, headAt = k1) => { place(core, k0, k1); place(halo, k0, k1); head.position.copy(a).addScaledVector(d, headAt * len); head.visible = headAt > 0.001 && headAt < 0.999; };
  return g;
}

/** stylised solar-system map in the x-z plane: sun, 8 orbit rings with planets; spin(t) */
export function solarMap() {
  const g = new THREE.Group(), s = sun(0.7); g.add(s); const pl = [];
  const cols = ['#C9B8A0', '#FFC36B', '#2E8BFF', '#FF5A36', '#E8A85C', '#F5D98A', '#6BE3E8', '#4D6BFF'], rad = [1.3, 1.9, 2.6, 3.3, 4.6, 5.9, 7.1, 8.2], size = [0.12, 0.2, 0.22, 0.16, 0.58, 0.48, 0.34, 0.33];
  rad.forEach((R, i) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 6, 160), new THREE.MeshBasicMaterial({ color: '#5B8CFF', transparent: true, opacity: 0.75 })); ring.rotation.x = Math.PI / 2; g.add(ring);
    const p = new THREE.Mesh(new THREE.SphereGeometry(size[i], 24, 18), std({ color: cols[i], emissive: cols[i], emissiveIntensity: 0.45, roughness: 0.6 })); g.add(p); pl.push({ p, R, a: rnd(i + 70) * 6.28, v: 0.5 / Math.sqrt(R) });
    if (i === 5) { const sr = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.98, 48), std({ color: '#FFE3A8', emissive: '#C9A060', emissiveIntensity: 0.4, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })); sr.rotation.x = -1.2; p.add(sr); } });
  g.userData.spin = (t) => { s.userData.spin(t); pl.forEach(({ p, R, a, v }) => p.position.set(Math.cos(a + t * v) * R, 0, Math.sin(a + t * v) * R)); };
  return g;
}

/** heliopause: a see-through shimmering shell (bright at the rim) */
export function shell(R = 18, color = '#35E0FF') {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uT: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; uniform float uT; varying vec3 vN, vV, vP; void main(){ float f = pow(max(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0), 2.2); float w = sin(vP.x*1.3 + uT*2.0) * sin(vP.y*1.1 - uT*1.4) * sin(vP.z*1.2 + uT); float a = f*1.1 + 0.05 + smoothstep(0.35, 0.8, w) * 0.16; gl_FragColor = vec4(uC * a, a); }' });
  const m = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), mat); m.userData.tick = (t) => { mat.uniforms.uT.value = t; }; return m;
}

/** big ground radio antenna on a night hill; aim(elevation radians) */
export function antenna() {
  const g = new THREE.Group(), white = std({ color: '#EEF1FF', roughness: 0.5, metalness: 0.2 }), steel = std({ color: '#8F9BC4', metalness: 0.7, roughness: 0.4 });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(40, 44, 1, 64), std({ color: '#2C1B5C', roughness: 1 })); ground.position.y = -0.5; g.add(ground);
  for (let i = 0; i < 26; i++) { const a = rnd(i + 3) * 6.28, r = 11 + rnd(i + 9) * 22, h = new THREE.Mesh(new THREE.SphereGeometry(1.5 + rnd(i) * 3, 20, 12), std({ color: i % 2 ? '#3A2472' : '#241552', roughness: 1 })); h.scale.y = 0.4; h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 6); g.add(h); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.6, 1.2, 10), white); base.position.y = 0.6; g.add(base);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; g.add(tube(V3(Math.cos(a) * 1.5, 1.1, Math.sin(a) * 1.5), V3(0, 3.4, 0), 0.13, steel)); }
  const head = new THREE.Group(); head.position.y = 3.5; g.add(head); const d = dishMesh(3.2, 1.0); d.position.y = 0.2; head.add(d);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), std({ color: '#FF3040', emissive: '#FF3040', emissiveIntensity: 3 })); lamp.position.y = 0.2 + 1.0 + 1.75; head.add(lamp);
  g.userData = { aim: (el, yaw = 0) => { head.rotation.set(0, 0, 0); head.rotation.order = 'YXZ'; head.rotation.y = yaw; head.rotation.x = -(Math.PI / 2 - el); }, lamp };
  return g;
}
