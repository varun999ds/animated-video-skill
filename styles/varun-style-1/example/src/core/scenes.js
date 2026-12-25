// VarunStyle1 worlds: vivid, photoreal-leaning 3D places built in code. Every scene returns { scene, sun, update(t), ... }.
//   harbor(E, opts)   sunny open sea: procedural sky + clouds, glittering waves, wooden dock, boat with crane, pine islands, mountains
//   seabed(E, opts)   underwater: caustics, light shafts, ripple sand, swaying kelp, coral, rocks, fish schools, bubbles, an oyster
//   shop(E, opts)     warm jeweller's room: velvet display, pendant lights, pearl necklace
// Helpers: oyster(), pearlMat(), necklace(), buoy(), crate(), boat(), pineTree(), kelp(), coral(), fishSchool(), bubbles()
import * as THREE from 'three';
import { lightRig } from './engine.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
const phys = (o = {}) => new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, ...o });
const add = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const TEX = {};
const ctex = (key, w, h, draw, rep = [1, 1], srgb = true) => {
  let t = TEX[key]; if (!t) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TEX[key] = t; }
  const u = t.clone(); u.repeat.set(...rep); u.needsUpdate = true; return u;
};
const hex = (c) => new THREE.Color(c);

// ---------- painted textures ----------
export const TX = {
  planks: (col = '#B98350', rep = [1, 1]) => ctex('pl' + col, 512, 512, (g, w, h) => {
    const base = hex(col), n = 6, ph = h / n;
    for (let i = 0; i < n; i++) {
      const k = 0.82 + rnd(i + 3) * 0.3, c = base.clone().multiplyScalar(k); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, i * ph, w, ph - 3);
      for (let j = 0; j < 90; j++) { const y = i * ph + rnd(i * 91 + j) * (ph - 4), l = 40 + rnd(j + i) * 260, x = rnd(j * 3 + i) * w; g.strokeStyle = `rgba(40,22,8,${0.05 + rnd(j) * 0.14})`; g.lineWidth = 1 + rnd(j + 9) * 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + 2 * Math.sin(j), x + l * 0.6, y - 2, x + l, y + Math.sin(i + j)); g.stroke(); }
      g.fillStyle = 'rgba(30,16,6,0.55)'; g.fillRect(0, (i + 1) * ph - 3, w, 3);
    }
  }, rep),
  sand: (rep = [20, 20]) => ctex('sand', 512, 512, (g, w, h) => {
    g.fillStyle = '#D9C27E'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const x = rnd(i) * w, y = rnd(i + 7e3) * h, r = 0.6 + rnd(i * 3) * 1.6, v = rnd(i * 5); g.fillStyle = v > 0.5 ? `rgba(255,240,190,${0.18 + v * 0.2})` : `rgba(120,92,40,${0.16 + v * 0.2})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  }, rep),
  shell: (rep = [1, 1]) => ctex('shell', 512, 256, (g, w, h) => {
    g.fillStyle = '#8C7B66'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const y = (i / 46) * h; g.strokeStyle = `rgba(${40 + rnd(i) * 60},${34 + rnd(i) * 40},${24 + rnd(i) * 30},0.5)`; g.lineWidth = 2 + rnd(i + 1) * 5; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 4); g.stroke(); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,245,225,${rnd(i) * 0.12})`; g.fillRect(rnd(i + 5) * w, rnd(i * 2) * h, 2, 2); }
  }, rep),
  velvet: () => ctex('velvet', 64, 64, (g, w, h) => { g.fillStyle = '#0B7A6B'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(255,255,255,${rnd(i) * 0.07})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 1, 1); } }, [3, 3]),
};

// ---------- sky + sea shaders ----------
const NOISE = `float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*vn(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }`;
export function sky(scene, { top = '#1E78F0', horizon = '#BDE6FF', sun = [-0.5, 0.42, -0.75], clouds = 0.55, warm = 0, r = 700 } = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: hex(top) }, hor: { value: hex(horizon) }, sun: { value: new THREE.Vector3(...sun).normalize() }, uT: { value: 0 }, cl: { value: clouds }, warm: { value: warm } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, hor, sun; uniform float uT, cl, warm; varying vec3 vP; ${NOISE}
      void main(){ vec3 d = normalize(vP); float y = max(d.y, 0.0);
        vec3 c = mix(hor, top, pow(y, 0.55)); if (d.y < 0.0) c = hor * 0.92;
        float s = max(dot(d, sun), 0.0); c += vec3(1.0, 0.85, 0.6) * (pow(s, 900.0) * 14.0 + pow(s, 12.0) * 0.28) + warm * vec3(1.0, 0.45, 0.2) * pow(s, 3.0) * 0.5;
        if (d.y > 0.0) { vec2 p = d.xz / (d.y + 0.22) * 1.4 + vec2(uT * 0.01, 0.0); float n = fbm(p * 1.3), n2 = fbm(p * 3.0 + 4.0); float dens = smoothstep(1.0 - cl, 1.0 - cl + 0.32, n * 0.75 + n2 * 0.35);
          float lit = clamp(0.62 + 0.55 * (n2 - 0.5) + 0.5 * pow(s, 2.0), 0.0, 1.2); vec3 cc = mix(vec3(0.62, 0.7, 0.84), vec3(1.0, 0.98, 0.96), lit); c = mix(c, cc, dens * smoothstep(0.0, 0.25, d.y) * 0.95); }
        gl_FragColor = vec4(c, 1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), m); s.renderOrder = -10; s.frustumCulled = false; scene.add(s); return s;
}
export function sea(scene, { deep = '#0A4FB0', shallow = '#10B5D8', skyCol = '#9ED6FF', sunDir = [-0.5, 0.42, -0.75], y = 0, size = 1600, amp = 1 } = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: false,
    uniforms: { uT: { value: 0 }, deep: { value: hex(deep) }, sh: { value: hex(shallow) }, skyC: { value: hex(skyCol) }, sun: { value: new THREE.Vector3(...sunDir).normalize() }, amp: { value: amp } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT, amp; uniform vec3 deep, sh, skyC, sun; varying vec3 vW;
      vec2 gw(vec2 p, vec2 d, float f, float a, float sp){ return normalize(d) * f * a * cos(dot(p, normalize(d)) * f + uT * sp); }
      void main(){ vec2 p = vW.xz; vec2 g = gw(p, vec2(1.0, 0.3), 0.9, 0.05, 1.3) + gw(p, vec2(-0.6, 1.0), 1.7, 0.03, 1.9) + gw(p, vec2(0.3, -1.0), 3.1, 0.018, 2.6) + gw(p, vec2(1.0, 1.0), 6.3, 0.008, 3.4) + gw(p * 1.0, vec2(-1.0, 0.2), 11.0, 0.004, 4.1);
        vec3 N = normalize(vec3(-g.x * amp, 1.0, -g.y * amp)); vec3 V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW);
        if (!gl_FrontFacing) { N = -N; float up = clamp(dot(N, V), 0.0, 1.0); vec3 c = mix(sh * 1.0, vec3(0.6, 0.9, 1.0), pow(1.0 - up, 3.0)); c += vec3(1.0) * pow(max(dot(reflect(-V, N), sun), 0.0), 8.0) * 0.5; gl_FragColor = vec4(c, 1.0); return; }
        float fr = pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.92 + 0.035; vec3 R = reflect(-V, N); vec3 refl = mix(skyC, vec3(0.2, 0.5, 0.95), pow(max(R.y, 0.0), 0.5));
        vec3 base = mix(deep, sh, pow(max(dot(N, V), 0.0), 2.2) * 0.8 + 0.1 * (0.5 + 0.5 * sin(p.x * 0.35 + p.y * 0.2)));
        vec3 c = mix(base, refl, fr); c += vec3(1.0, 0.93, 0.78) * pow(max(dot(R, sun), 0.0), 420.0) * 22.0 + vec3(1.0, 0.95, 0.8) * pow(max(dot(R, sun), 0.0), 40.0) * 0.45;
        c = mix(c, skyC, smoothstep(120.0, 900.0, dist)); gl_FragColor = vec4(c, 1.0); }` });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(size, size, 1, 1), m); s.rotation.x = -Math.PI / 2; s.position.y = y; scene.add(s); return s;
}

// ---------- props ----------
export function pineTree(h = 6, col = '#1F7A52') {
  const g = new THREE.Group(); const m = std({ color: col, roughness: 0.7 }), tr = std({ color: '#5A3A22', roughness: 0.9 });
  add(g, new THREE.CylinderGeometry(0.12 * h / 6, 0.2 * h / 6, h * 0.25, 8), tr, 0, h * 0.12, 0);
  for (let i = 0; i < 5; i++) { const r = (1.5 - i * 0.26) * h / 6, c = add(g, new THREE.ConeGeometry(r, h * 0.38, 9), m, 0, h * (0.28 + i * 0.17), 0); c.rotation.y = i; }
  return g;
}
export function crate(s = 1) {
  const g = new THREE.Group(), m = std({ color: '#C98E4D', map: TX.planks('#C98E4D', [1, 1]), roughness: 0.75 }), dark = std({ color: '#7A4A22', roughness: 0.8 });
  add(g, new THREE.BoxGeometry(s, s * 0.8, s), m, 0, s * 0.4, 0);
  [-1, 1].forEach((a) => { [-1, 1].forEach((b) => add(g, new THREE.BoxGeometry(s * 0.09, s * 0.82, s * 0.09), dark, a * s * 0.5, s * 0.4, b * s * 0.5)); add(g, new THREE.BoxGeometry(s * 1.02, s * 0.09, s * 0.09), dark, 0, s * (0.4 + a * 0.38), 0); });
  return g;
}
export function buoy(col = '#FF3B30') {
  const g = new THREE.Group(); const body = [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.18, 0.04), new THREE.Vector2(0.24, 0.16), new THREE.Vector2(0.2, 0.3), new THREE.Vector2(0.12, 0.4), new THREE.Vector2(0.001, 0.42)];
  add(g, new THREE.LatheGeometry(body, 24), phys({ color: col, roughness: 0.35, clearcoat: 0.6 }), 0, -0.12, 0);
  add(g, new THREE.CylinderGeometry(0.245, 0.245, 0.08, 24), phys({ color: '#FFFFFF', roughness: 0.4 }), 0, 0.06, 0);
  add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), std({ color: '#222' }), 0, 0.7, 0); const f = add(g, new THREE.PlaneGeometry(0.34, 0.22), std({ color: '#FFD60A', side: THREE.DoubleSide }), 0.17, 1.0, 0); void f;
  return g;
}
export function boat({ hull = '#1D4ED8', cabin = '#F4F7FB', crane = '#FFC400' } = {}) {
  const g = new THREE.Group(), L = 10, hh = 1.7;
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, hh); sh.lineTo(-L / 2, 0.1); sh.lineTo(L / 2 - 1.6, 0.0); sh.quadraticCurveTo(L / 2 + 0.2, 0.4, L / 2 + 1.2, hh); sh.lineTo(-L / 2, hh);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }); hg.translate(0, 0, -1.6);
  add(g, hg, phys({ color: hull, roughness: 0.3, clearcoat: 0.7 }), 0, -0.5, 0);
  add(g, new THREE.BoxGeometry(L + 2.4, 0.14, 0.02), phys({ color: '#FFFFFF', roughness: 0.3 }), 0.5, 0.9, 1.69).scale.x = 0.9;
  add(g, new THREE.BoxGeometry(L - 1.2, 0.1, 3.0), std({ color: '#C7CDD6', roughness: 0.6 }), -0.4, 1.2, 0);                         // deck
  add(g, new THREE.BoxGeometry(2.6, 2.2, 2.4), phys({ color: cabin, roughness: 0.35 }), -3.2, 2.35, 0);
  [-1, 1].forEach((s) => add(g, new THREE.BoxGeometry(1.2, 0.8, 0.05), std({ color: '#0B1220', roughness: 0.1, metalness: 0.3 }), -3.1, 2.7, s * 1.23));
  add(g, new THREE.BoxGeometry(0.06, 1.8, 0.06), std({ color: '#B0B8C4' }), -3.7, 4.4, 0.4);
  const arm = add(g, new THREE.BoxGeometry(0.26, 4.4, 0.26), phys({ color: crane, roughness: 0.4 }), 0.6, 3.8, 0); arm.rotation.z = -0.55; arm.position.set(1.4, 3.6, 0);
  add(g, new THREE.BoxGeometry(0.5, 1.5, 0.5), phys({ color: crane, roughness: 0.4 }), 0.2, 1.9, 0);
  return g;
}
/** sand-coloured, noisy rock */
export function rock(s = 1, col = '#7F93A3', seed = 1) {
  const gm = new THREE.SphereGeometry(1, 40, 28), p = gm.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.22 * Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 + seed * 2) + 0.12 * Math.sin(z * 6 + seed); p.setXYZ(i, x * n, y * n * 0.7, z * n); }
  gm.computeVertexNormals(); const m = add(new THREE.Group(), gm, std({ color: col, roughness: 0.92, flatShading: false })); m.scale.setScalar(s); return m;
}
export function coral(kind = 0, col = '#FF5E8A', s = 1) {
  const g = new THREE.Group(), m = phys({ color: col, roughness: 0.45, clearcoat: 0.3, emissive: hex(col).multiplyScalar(0.12) });
  if (kind === 0) { const br = (x, y, z, L, a, b, d) => { if (d > 3) return; const c = add(g, new THREE.CylinderGeometry(0.035 * (4 - d) * 0.5, 0.05 * (4 - d) * 0.5, L, 7), m, 0, 0, 0); const dir = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); c.position.set(x + dir.x * L / 2, y + dir.y * L / 2, z + dir.z * L / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); const ex = x + dir.x * L, ey = y + dir.y * L, ez = z + dir.z * L; for (let k = 0; k < 2; k++) br(ex, ey, ez, L * 0.72, a + (k ? 0.55 : -0.5) + rnd(d * 5 + k) * 0.3, b + k * 2.4 + d, d + 1); }; br(0, 0, 0, 0.55, 0.1, 0, 0); }
  else { const b = add(g, new THREE.SphereGeometry(0.4, 24, 16), m, 0, 0.2, 0); b.scale.set(1, 0.7, 1); for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.28, e = rnd(i + 3) * 1.2; const r = add(g, new THREE.TorusGeometry(0.16, 0.012, 6, 20, 5), m, Math.cos(a) * Math.sin(e) * 0.36, 0.2 + Math.cos(e) * 0.27, Math.sin(a) * Math.sin(e) * 0.36); r.lookAt(0, 0.2, 0); } }
  g.scale.setScalar(s); return g;
}
const SWAY = { value: 0 };
export function kelp(n = 9, h = 3, col = '#79B51E') {
  const g = new THREE.Group(); const m = std({ color: col, roughness: 0.6, side: THREE.DoubleSide, emissive: hex(col).multiplyScalar(0.08) });
  m.onBeforeCompile = (sh) => { sh.uniforms.uSw = SWAY; sh.vertexShader = 'uniform float uSw;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; float ph = (modelMatrix * vec4(0.,0.,0.,1.)).x * 1.7 + (modelMatrix * vec4(0.,0.,0.,1.)).z; float hh = max(transformed.y, 0.0); transformed.x += sin(uSw * 1.1 + ph + hh * 0.9) * hh * hh * 0.07; transformed.z += cos(uSw * 0.9 + ph * 1.3 + hh) * hh * hh * 0.04;`); };
  for (let i = 0; i < n; i++) { const L = h * (0.7 + rnd(i) * 0.6), gm = new THREE.PlaneGeometry(0.16 + rnd(i + 2) * 0.1, L, 1, 10); gm.translate(0, L / 2, 0); const b = new THREE.Mesh(gm, m); b.position.set((rnd(i + 5) - 0.5) * 0.9, 0, (rnd(i + 8) - 0.5) * 0.9); b.rotation.y = rnd(i * 3) * 6.28; b.castShadow = true; g.add(b); }
  return g;
}
export function fishSchool(n = 14, cols = ['#FF8A1F', '#FFD60A', '#18B7E8'], { r = 2.2, y = 2, s = 1, center = [0, 0, 0] } = {}) {
  const g = new THREE.Group(), fish = [];
  const body = new THREE.SphereGeometry(0.5, 14, 10); body.scale(1, 0.42, 0.16); const tail = new THREE.ConeGeometry(0.22, 0.4, 3); tail.rotateZ(Math.PI / 2); tail.scale(1, 1, 0.3); tail.translate(-0.62, 0, 0);
  for (let i = 0; i < n; i++) {
    const f = new THREE.Group(), c = cols[i % cols.length], m = phys({ color: c, roughness: 0.25, clearcoat: 0.8, emissive: hex(c).multiplyScalar(0.1) });
    add(f, body, m); const t = add(f, tail, m); f.userData = { a: rnd(i) * 6.28, sp: 0.5 + rnd(i + 3) * 0.5, rr: r * (0.5 + rnd(i + 5) * 0.7), yy: y + (rnd(i + 7) - 0.5) * 1.4, tail: t }; f.scale.setScalar(0.28 * s * (0.8 + rnd(i) * 0.5)); g.add(f); fish.push(f);
  }
  g.userData.update = (t) => fish.forEach((f) => { const u = f.userData, a = u.a + t * u.sp * 0.55, x = center[0] + Math.cos(a) * u.rr, z = center[2] + Math.sin(a) * u.rr * 0.7; f.position.set(x, center[1] + u.yy + Math.sin(t + u.a) * 0.15, z); f.rotation.y = -a - Math.PI / 2 + Math.PI; u.tail.rotation.y = Math.sin(t * 9 + u.a) * 0.5; });
  g.userData.update(0); return g;
}
export function bubbles(n = 60, { area = [3, 4, 3], origin = [0, 0, 0] } = {}) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#E8FBFF', size: 0.07, transparent: true, opacity: 0.75, depthWrite: false, sizeAttenuation: true }));
  p.userData.update = (t) => { for (let i = 0; i < n; i++) { const ph = (t * (0.18 + rnd(i) * 0.22) + rnd(i + 9)) % 1; pos[i * 3] = origin[0] + (rnd(i + 1) - 0.5) * area[0] + Math.sin(t * 2 + i) * 0.06; pos[i * 3 + 1] = origin[1] + ph * area[1]; pos[i * 3 + 2] = origin[2] + (rnd(i + 2) - 0.5) * area[2]; } geo.attributes.position.needsUpdate = true; }; p.userData.update(0); p.frustumCulled = false; return p;
}
export function godRays(scene, { n = 7, col = '#BDF4FF', x = 0, z = -4, spread = 6 } = {}) {
  const g = new THREE.Group(); const tex = ctex('ray', 64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.85)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = v; c.fillRect(0, 0, w, h); });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + rnd(i) * 1.6, 22), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: 0.08 + rnd(i + 2) * 0.06, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.position.set(x + (rnd(i + 4) - 0.5) * spread, 10, z + (rnd(i + 6) - 0.5) * spread * 0.6); m.rotation.z = 0.28; m.rotation.y = rnd(i) * 1.2 - 0.6; m.userData.p = i; g.add(m); }
  g.userData.update = (t) => g.children.forEach((m) => { m.material.opacity = (0.08 + rnd(m.userData.p + 2) * 0.06) * (0.75 + 0.25 * Math.sin(t * 0.7 + m.userData.p * 1.7)); m.rotation.z = 0.28 + Math.sin(t * 0.3 + m.userData.p) * 0.03; });
  scene.add(g); return g;
}

// ---------- the pearl ----------
export const pearlMat = (tint = '#E8DCE2') => new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 1, iridescenceIOR: 2.0, iridescenceThicknessRange: [300, 800], sheen: 1, sheenColor: new THREE.Color('#FFB6DC'), sheenRoughness: 0.25, envMapIntensity: 0.8 });
export function necklace(n = 30, R = 0.42) {
  const g = new THREE.Group(), m = pearlMat();
  for (let i = 0; i < n; i++) { const a = -Math.PI * 0.62 + (i / (n - 1)) * Math.PI * 1.24, s = 0.03 + 0.01 * Math.cos((i / (n - 1) - 0.5) * 3); add(g, new THREE.SphereGeometry(s, 24, 18), m, Math.sin(a) * R, -Math.cos(a) * R * 0.95 + R * 0.9, 0.0); }
  return g;
}
/** an oyster: two ridged shell halves, a pink mantle, a nacre-lined inside, and a pearl you can grow. oyster.open(0..1) · oyster.pearl(size 0..1) */
export function oyster(s = 1) {
  const g = new THREE.Group(); const outer = std({ color: '#9A8A74', map: TX.shell([2, 2]), roughness: 0.86 });
  const inner = phys({ color: '#F1E6EE', roughness: 0.25, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 520], sheen: 1, sheenColor: new THREE.Color('#FFD1EC'), clearcoat: 0.5, side: THREE.BackSide, envMapIntensity: 1.3 });
  const half = (up) => {
    const h = new THREE.Group(), th = up ? [0, Math.PI / 2] : [Math.PI / 2, Math.PI / 2];
    const oGeo = new THREE.SphereGeometry(0.5, 48, 24, 0, Math.PI * 2, th[0], th[1]); const iGeo = new THREE.SphereGeometry(0.47, 48, 24, 0, Math.PI * 2, th[0], th[1]);
    const o = add(h, oGeo, outer), i = add(h, iGeo, inner); [o, i].forEach((m) => m.scale.set(1.05, up ? 0.42 : 0.5, 0.92)); return h;
  };
  const bottom = half(false), top = half(true); const hinge = new THREE.Group(); hinge.position.set(0, 0.0, -0.42); hinge.add(top); top.position.set(0, 0, 0.42); g.add(bottom, hinge);
  const mantle = add(g, new THREE.SphereGeometry(0.42, 32, 16), phys({ color: '#C98B7E', roughness: 0.6, clearcoat: 0.5, sheen: 1, sheenColor: new THREE.Color('#FFB0A0') }), 0, -0.04, 0); mantle.scale.set(1.0, 0.34, 0.82);
  const grain = add(g, new THREE.DodecahedronGeometry(0.018, 0), std({ color: '#CDB98A', roughness: 0.9 }), 0.0, 0.115, 0.04);
  const pearl = add(g, new THREE.SphereGeometry(0.5, 48, 36), pearlMat(), 0, 0.09, 0.04); pearl.scale.setScalar(0.001);
  const glow = new THREE.PointLight('#FFE3F4', 0, 2.2, 2); glow.position.set(0, 0.5, 0.1); g.add(glow);
  g.userData.open = (v) => { hinge.rotation.x = -v * 0.75; }; g.userData.pearl = (v) => { const r = 0.012 + v * 0.17; pearl.scale.setScalar(Math.max(0.001, r * 2)); pearl.position.y = 0.1 + r * 0.9; grain.visible = v < 0.2; glow.intensity = v > 0.6 ? (v - 0.6) * 0.7 : 0; };
  g.userData.open(0.45); g.userData.pearl(0); g.scale.setScalar(s); g.userData.parts = { grain, pearl, mantle, glow };
  return g;
}

// ---------- scene builders ----------
const finish = (scene, E, sun, ups) => ({ scene, sun, update(t) { SWAY.value = t; ups.forEach((f) => f(t)); } });

export function harbor(E, { sunset = false, sun: sunOpt = null, storm = false } = {}) {
  const scene = new THREE.Scene(), ups = [];
  const sd = sunOpt || (sunset ? [-0.6, 0.14, -0.2] : [-0.75, 0.45, -0.15]), kp = sd.map((v) => v * 18);
  const sk = sky(scene, storm ? { top: '#34456E', horizon: '#B9C8E0', sun: sd, clouds: 0.82 } : sunset ? { top: '#3B3FA8', horizon: '#FFB27A', sun: sd, clouds: 0.5, warm: 1 } : { top: '#1B72F0', horizon: '#C4E8FF', sun: sd, clouds: 0.5 });
  const sw = sea(scene, sunset ? { deep: '#1B2D7A', shallow: '#3A8FC9', skyCol: '#FFB98A', sunDir: sd } : { deep: '#0845B5', shallow: '#12C0DE', skyCol: '#A9DBFF', sunDir: sd });
  ups.push((t) => { sk.material.uniforms.uT.value = t; sw.material.uniforms.uT.value = t; });
  scene.environment = E.envMap; scene.environmentIntensity = sunset ? 0.6 : 1.1;
  const sun = lightRig(scene, { key: sunset ? '#FFB070' : '#FFF1D8', keyI: sunset ? 3.2 : 3.8, keyPos: kp, target: [0, 0, -4], shadowBox: 12, rimCol: '#9CC8FF', rimI: 0.6, sky: sunset ? '#FFC9A8' : '#BFE0FF', ground: '#6E8CA6', hemiI: 1.0 });
  sun.key.shadow.camera.far = 60; sun.key.shadow.camera.updateProjectionMatrix();
  // wooden dock along -z
  const dock = new THREE.Group(); scene.add(dock); const pl = std({ color: '#B09470', map: TX.planks('#B09470', [1, 1]), roughness: 0.78 });
  for (let i = 0; i < 46; i++) { const b = add(dock, new THREE.BoxGeometry(3.4, 0.1, 0.34), std({ color: new THREE.Color('#FFFFFF').multiplyScalar(0.8 + rnd(i) * 0.25), map: TX.planks('#B09470', [0.4, 0.2]), roughness: 0.8 }), (rnd(i + 4) - 0.5) * 0.04, 0.62, 2.5 - i * 0.38); b.rotation.y = (rnd(i + 2) - 0.5) * 0.015; }
  [-1.55, 0, 1.55].forEach((x) => add(dock, new THREE.BoxGeometry(0.16, 0.2, 18), std({ color: '#6B4326', roughness: 0.9 }), x, 0.5, -6.5));
  for (let i = 0; i < 10; i++) [-1.55, 1.55].forEach((x) => { const p = add(dock, new THREE.CylinderGeometry(0.15, 0.17, 3.0, 10), std({ color: '#5B3A22', roughness: 0.95 }), x, -0.6, 2.2 - i * 2.0); void p; });
  // bollards + ropes + crates
  [[-1.5, 0.4, 0xff], [1.5, -3.0, 0]].forEach(([x, z]) => { const b = add(dock, new THREE.CylinderGeometry(0.1, 0.13, 0.4, 10), std({ color: '#2B2F3A', metalness: 0.5, roughness: 0.4 }), x, 0.85, z); void b; });
  const c1 = crate(0.7); c1.position.set(1.0, 0.67, -1.2); c1.rotation.y = 0.4; dock.add(c1); const c2 = crate(0.55); c2.position.set(1.0, 0.67 + 0.56, -1.2); c2.rotation.y = -0.2; dock.add(c2); const c3 = crate(0.6); c3.position.set(-1.0, 0.67, -4.8); c3.rotation.y = 1.0; dock.add(c3);
  const bu = buoy('#FF3B30'); bu.position.set(-4.5, 0, 0.5); scene.add(bu); const bu2 = buoy('#FFB300'); bu2.position.set(6, 0, -6); scene.add(bu2);
  ups.push((t) => { bu.position.y = Math.sin(t * 1.3) * 0.08 - 0.05; bu.rotation.z = Math.sin(t * 1.1) * 0.12; bu2.position.y = Math.sin(t * 1.5 + 1) * 0.08 - 0.05; bu2.rotation.x = Math.sin(t * 1.2) * 0.12; });
  const bt = boat(); bt.position.set(10.5, 0.1, -9); bt.rotation.y = -0.45; scene.add(bt); ups.push((t) => { bt.position.y = 0.1 + Math.sin(t * 0.8) * 0.06; bt.rotation.z = Math.sin(t * 0.7) * 0.012; });
  // far shore: pine islands + mountains
  const shore = new THREE.Group(); scene.add(shore);
  [[-60, -90, 26], [-25, -130, 34], [50, -140, 30], [90, -110, 22]].forEach(([x, z, r], i) => {
    const isl = add(shore, new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#2F7D4A', roughness: 0.9 }), x, -1, z); isl.scale.set(r, 7 + rnd(i) * 5, r * 0.7);
    for (let k = 0; k < 16; k++) { const t = pineTree(5 + rnd(i * 20 + k) * 5, ['#1F7A52', '#26905D', '#1A6B4B'][k % 3]); const a = rnd(k + i * 3) * 6.28, rr = rnd(k * 7 + i) * r * 0.7; t.position.set(x + Math.cos(a) * rr, 5 * (1 - rr / r), z + Math.sin(a) * rr * 0.6); t.scale.setScalar(1.6); shore.add(t); }
  });
  [[-140, -320, 70, 70], [10, -360, 100, 95], [150, -320, 80, 60]].forEach(([x, z, r, h], i) => { const m = add(shore, new THREE.ConeGeometry(r, h, 7), std({ color: '#7C93BC', roughness: 0.95, emissive: hex('#5A7098').multiplyScalar(0.25) }), x, h / 2 - 8, z); m.rotation.y = i; add(shore, new THREE.ConeGeometry(r * 0.32, h * 0.3, 7), std({ color: '#F4F8FF', roughness: 0.8 }), x, h * 0.86 - 8, z).rotation.y = i; });
  return { ...finish(scene, E, sun, ups), dock, boat: bt, buoy: bu, sea: sw, pines: shore, sky: sk };
}

export function seabed(E, { depth = 'deep' } = {}) {
  const scene = new THREE.Scene(), ups = [], FOG = depth === 'deep' ? '#04467F' : '#0A6FA4';
  scene.background = hex(FOG); scene.fog = new THREE.FogExp2(FOG, depth === 'deep' ? 0.07 : 0.05);
  scene.environment = E.envMap; scene.environmentIntensity = 0.9;
  const sun = lightRig(scene, { key: '#CFF4FF', keyI: 3.0, keyPos: [-4, 14, 5], target: [0, 0, -2], shadowBox: 9, rimCol: '#5BE0FF', rimI: 0.9, sky: '#6FD8FF', ground: '#C9B26A', hemiI: 1.15 });
  sun.key.shadow.camera.far = 40; sun.key.shadow.camera.updateProjectionMatrix();
  // rippled sand
  const gm = new THREE.PlaneGeometry(90, 90, 180, 180); gm.rotateX(-Math.PI / 2); const p = gm.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.07 * Math.sin(x * 2.4 + 1.4 * Math.sin(z * 0.9)) + 0.03 * Math.sin(z * 4.1 + x) + 0.25 * Math.sin(x * 0.18) * Math.cos(z * 0.2)); }
  gm.computeVertexNormals(); const floor = add(scene, gm, std({ color: '#D2B676', map: TX.sand([26, 26]), roughness: 0.95 }));
  // caustics on the floor
  const cm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT; varying vec3 vW;
      float caus(vec2 uv, float tm){ vec2 p = mod(uv * 6.28318, 6.28318) - 250.0; vec2 i = p; float c = 1.0, inten = 0.005;
        for (int n = 0; n < 5; n++){ float t = tm * (1.0 - (3.5 / float(n + 1))); i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten))); }
        c /= 5.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0); }
      void main(){ float d = length(vW.xz - cameraPosition.xz); float c = caus(vW.xz * 0.16, uT * 0.55 + 23.0) + 0.6 * caus(vW.xz * 0.27 + 0.3, uT * 0.4 + 9.0); gl_FragColor = vec4(vec3(0.55, 0.95, 1.0) * c * 0.3 * (1.0 - smoothstep(4.0, 18.0, d)), 1.0); }` });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), cm); cp.rotation.x = -Math.PI / 2; cp.position.y = 0.16; scene.add(cp); ups.push((t) => { cm.uniforms.uT.value = t; });
  // surface seen from below + light shafts
  const surf = sea(scene, { deep: '#0A6FA4', shallow: '#3CC8E8', y: 16, size: 400 }); ups.push((t) => { surf.material.uniforms.uT.value = t; });
  const rays = godRays(scene, { x: 0, z: -6, spread: 14 }); ups.push(rays.userData.update);
  // decor
  const dec = new THREE.Group(); scene.add(dec);
  const ring = (i, lo, hi) => { const a = rnd(i * 3 + 1) * 6.28, r = lo + rnd(i + 11) * (hi - lo); return [Math.cos(a) * r, Math.sin(a) * r + 2]; };
  for (let i = 0; i < 30; i++) { const k = kelp(5 + (i % 4), 2.6 + rnd(i) * 2.4, ['#2E8F2A', '#3FA027', '#58AE22'][i % 3]); const [x, z] = ring(i, 7, 24); k.position.set(x, 0.02, z); dec.add(k); }
  const cols = ['#FF4F7B', '#FF9A1F', '#B84DFF', '#FF6A3D', '#FFD23F'];
  for (let i = 0; i < 22; i++) { const c = coral(i % 3 === 0 ? 1 : 0, cols[i % 5], 0.8 + rnd(i) * 1.3); const [x, z] = ring(i + 40, 6, 20); c.position.set(x, 0.05, z); c.rotation.y = rnd(i) * 6; dec.add(c); }
  for (let i = 0; i < 18; i++) { const r = rock(0.5 + rnd(i) * 1.8, ['#7F93A3', '#8A9AA8', '#6E8294'][i % 3], i + 1); const [x, z] = ring(i + 80, 6, 26); r.position.set(x, 0.1, z); r.rotation.y = i; dec.add(r); }
  [[-2.6, -1.6, 0, '#FF4F7B', 1.3], [2.9, -1.4, 1, '#FFB020', 1.2], [-4.2, 0.4, 0, '#B84DFF', 1.1], [4.6, 1.0, 0, '#FF6A3D', 1.0]].forEach(([x, z, kd, c, s]) => { const co = coral(kd, c, s); co.position.set(x, 0.05, z); dec.add(co); });
  [[-3.4, -3.4], [3.9, -3.6], [-5.5, -1.0], [5.6, -0.8]].forEach(([x, z], i) => { const k = kelp(6, 3.2, ['#2E8F2A', '#58AE22'][i % 2]); k.position.set(x, 0.02, z); dec.add(k); });
  const school = fishSchool(16, ['#FF8A1F', '#FFD60A', '#18B7E8', '#FF4F9A'], { r: 3.4, y: 2.6, center: [-1, 0, -7] }); scene.add(school); ups.push(school.userData.update);
  const school2 = fishSchool(10, ['#2FD3C0', '#FFD60A'], { r: 2.4, y: 1.2, center: [3, 0, -3], s: 0.8 }); scene.add(school2); ups.push((t) => school2.userData.update(t + 7));
  const bub = bubbles(70, { area: [2.5, 6, 2.5], origin: [0.4, 0.2, -1] }); scene.add(bub); ups.push(bub.userData.update);
  // hero oyster
  const oy = oyster(1.0); oy.position.set(0, 0.28, 0); oy.rotation.y = 0.25; scene.add(oy);
  const bed = rock(1.6, '#9C8F6E', 9); bed.position.set(0, -0.1, 0.0); bed.scale.set(1.7, 0.45, 1.5); scene.add(bed);
  const out = { ...finish(scene, E, sun, ups), oyster: oy, floor, school };
  return out;
}

export function shop(E) {
  const scene = new THREE.Scene(), ups = []; scene.background = hex('#0A5A66'); scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  const sun = lightRig(scene, { key: '#FFD9A8', keyI: 2.4, keyPos: [2, 5, 4], target: [0, 1.2, 0], shadowBox: 5, rimCol: '#7FE3FF', rimI: 1.1, sky: '#FFE2C4', ground: '#3A2A22', hemiI: 0.8 });
  const wall = add(scene, new THREE.PlaneGeometry(16, 8), std({ color: '#0E7F8C', roughness: 0.8 }), 0, 2.5, -3); [-6, -3, 0, 3, 6].forEach((x) => add(scene, new THREE.BoxGeometry(0.08, 6, 0.1), std({ color: '#E8C06A', metalness: 0.8, roughness: 0.3 }), x, 2.5, -2.97));
  add(scene, new THREE.PlaneGeometry(30, 20), std({ color: '#5A2E1A', map: TX.planks('#6B3A22', [5, 5]), roughness: 0.4 }), 0, 0, 0).rotation.x = -Math.PI / 2;
  const plinth = add(scene, new THREE.CylinderGeometry(0.62, 0.7, 1.1, 40), phys({ color: '#F4EFE6', roughness: 0.3, clearcoat: 0.5 }), 2.2, 0.55, -1.7); void plinth;
  add(scene, new THREE.CylinderGeometry(0.66, 0.66, 0.06, 40), phys({ color: '#E8C06A', metalness: 0.9, roughness: 0.25 }), 2.2, 1.13, -1.7);
  const bust = new THREE.Group(); bust.position.set(2.2, 1.16, -1.7); scene.add(bust); const vel = std({ color: '#0B7A6B', map: TX.velvet(), roughness: 0.95 });
  add(bust, new THREE.CylinderGeometry(0.22, 0.34, 0.36, 32), vel, 0, 0.18, 0); const nk = add(bust, new THREE.SphereGeometry(0.3, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), vel, 0, 0.35, 0); nk.scale.set(1.1, 1.0, 0.8);
  const ne = necklace(34, 0.3); ne.position.set(0, 0.33, 0.13); ne.scale.setScalar(1.0); bust.add(ne);
  [[-1.8, 3.2], [-0.6, 3.5], [0.7, 3.4], [1.9, 3.1]].forEach(([x, y], i) => { add(scene, new THREE.CylinderGeometry(0.01, 0.01, 4 - y + 3, 6), std({ color: '#111' }), x, y + (4 - y + 3) / 2, -1.8); const l = add(scene, new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color: '#FFE2A8' }), x, y, -1.8); void l; const pt = new THREE.PointLight('#FFC37A', 4, 7, 2); pt.position.set(x, y - 0.2, -1.7); scene.add(pt); void i; });
  // tiny pearls on a shelf
  const sh = add(scene, new THREE.BoxGeometry(2.8, 0.06, 0.5), std({ color: '#E8C06A', metalness: 0.9, roughness: 0.3 }), -3.4, 1.9, -2.6); void sh;
  for (let i = 0; i < 7; i++) add(scene, new THREE.SphereGeometry(0.08, 24, 18), pearlMat(['#F8F2EC', '#FFE8F0', '#E9EEF9'][i % 3]), -4.4 + i * 0.32, 2.02, -2.6);
  return { ...finish(scene, E, sun, ups), bust, necklace: ne };
}

// ---------- science kit: rainbow, raindrop lab (real refraction paths), rain ----------
/** a flat rainbow ring facing +z: rb.material.uniforms.uReveal 0..1.06 sweeps it on, uBelow 1 shows the hidden lower half, uA opacity */
export function rainbow({ r = 45, w = 7 } = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uR0: { value: r - w / 2 }, uR1: { value: r + w / 2 }, uReveal: { value: 1.06 }, uA: { value: 1 }, uBelow: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uR0, uR1, uReveal, uA, uBelow; varying vec2 vP;
      vec3 spec(float t){ vec3 c0 = vec3(0.61, 0.24, 1.0), c1 = vec3(0.23, 0.29, 1.0), c2 = vec3(0.1, 0.78, 1.0), c3 = vec3(0.17, 0.9, 0.29), c4 = vec3(1.0, 0.9, 0.1), c5 = vec3(1.0, 0.5, 0.1), c6 = vec3(1.0, 0.14, 0.16); float x = t * 6.0;
        if (x < 1.0) return mix(c0, c1, x); if (x < 2.0) return mix(c1, c2, x - 1.0); if (x < 3.0) return mix(c2, c3, x - 2.0); if (x < 4.0) return mix(c3, c4, x - 3.0); if (x < 5.0) return mix(c4, c5, x - 4.0); return mix(c5, c6, x - 5.0); }
      void main(){ float t = (length(vP) - uR0) / (uR1 - uR0); if (t < 0.0 || t > 1.0) discard; float ang = atan(vP.y, vP.x);
        float p = ang >= 0.0 ? (3.14159 - ang) / 3.14159 * 0.5 : 0.5 + (-ang) / 3.14159 * 0.5; float vis = ang >= 0.0 ? 1.0 : uBelow;
        float rv = 1.0 - smoothstep(uReveal - 0.06, uReveal, p); float edge = smoothstep(0.0, 0.16, t) * smoothstep(1.0, 0.84, t);
        gl_FragColor = vec4(spec(t) * 1.15, edge * 0.8 * uA * rv * vis); }` });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(r - w / 2, r + w / 2, 200, 1), m); mesh.renderOrder = 5; mesh.frustumCulled = false; return mesh;
}
export function rain(n = 600, { area = [34, 16, 30], origin = [0, 0, -4], len = 0.6, op = 0.35 } = {}) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 6); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#D6E8FF', transparent: true, opacity: op, depthWrite: false })); l.frustumCulled = false;
  l.userData.update = (t) => { for (let i = 0; i < n; i++) { const x = origin[0] + (rnd(i) - 0.5) * area[0], z = origin[2] + (rnd(i + 5) - 0.5) * area[2], y = origin[1] + area[1] - ((t * (16 + rnd(i + 9) * 6) + rnd(i + 2) * area[1]) % area[1]); pos.set([x, y, z, x + 0.05 * len, y + len, z], i * 6); } geo.attributes.position.needsUpdate = true; };
  l.userData.update(0); return l;
}
/** a big glass raindrop on a dark bokeh stage with REAL ray paths: lab.reveal(0..4) draws sunbeam (0-1), entry refraction (1-2), back reflection (2-3), exit fan (3-4) */
export function dropLab(E, { n = [1.31, 1.38], b = 0.86 } = {}) {
  const scene = new THREE.Scene(), ups = []; scene.background = hex('#08123A'); scene.environment = E.envMap; scene.environmentIntensity = 1.0;
  const sun = lightRig(scene, { key: '#DDEBFF', keyI: 2.4, keyPos: [-3, 4, 6], target: [0, 0, 0], shadowBox: 4, rimCol: '#7FB0FF', rimI: 1.2, sky: '#6F9BFF', ground: '#101830', hemiI: 0.6 });
  for (let i = 0; i < 46; i++) { const c = ['#2F5DFF', '#38D0FF', '#7A4DFF', '#FFFFFF'][i % 4], m = add(scene, new THREE.CircleGeometry(0.1 + rnd(i) * 0.5, 28), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.06 + rnd(i + 3) * 0.16, depthWrite: false, toneMapped: false }), (rnd(i + 1) - 0.5) * 16, (rnd(i + 2) - 0.5) * 12, -5 - rnd(i + 4) * 6); m.castShadow = m.receiveShadow = false; m.userData.p = i; ups.push((t) => { m.position.y += Math.sin(t * 0.5 + m.userData.p) * 0.0006; }); }
  const drop = new THREE.Group(); scene.add(drop);
  add(drop, new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhysicalMaterial({ color: '#9FD0FF', transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.6, side: THREE.FrontSide })).castShadow = false;
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);
  const refract = (d, nrm, eta) => { const cosI = -d.dot(nrm), s2 = eta * eta * (1 - cosI * cosI), cosT = Math.sqrt(Math.max(0, 1 - s2)); return d.clone().multiplyScalar(eta).add(nrm.clone().multiplyScalar(eta * cosI - cosT)).normalize(); };
  const trace = (nn) => { const d0 = V(1, 0), P1 = V(-Math.sqrt(1 - b * b), b), d1 = refract(d0, P1.clone().normalize(), 1 / nn), P2 = P1.clone().addScaledVector(d1, -2 * P1.dot(d1)), d2 = d1.clone().addScaledVector(P2, -2 * d1.dot(P2)), P3 = P2.clone().addScaledVector(d2, -2 * P2.dot(d2)), d3 = refract(d2, P3.clone().negate(), nn); return { P1, P2, P3, d3 }; };
  const glow = (col, k = 2.4) => hex(col).multiplyScalar(k);
  const segm = (col, r, k = 2.4) => { const g = new THREE.CylinderGeometry(r, r, 1, 8, 1, true); g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: glow(col, k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); m.renderOrder = 10; m.frustumCulled = false; m.userData.set = (a, c, f) => { const dir = c.clone().sub(a), len = dir.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Y, dir.normalize()); m.scale.set(1, Math.max(1e-4, len * f), 1); m.visible = f > 0.001; }; drop.add(m); return m; };
  const COLS = ['#FF2A2A', '#FF8A1F', '#FFE21F', '#2BE04A', '#25C7FF', '#3B4BFF', '#9B3DFF'], T = COLS.map((_, i) => trace(n[0] + (n[1] - n[0]) * i / 6));
  const beam = segm('#FFFFFF', 0.03, 2.6), A = V(-9, b), s1 = COLS.map((c) => segm(c, 0.014)), s2 = COLS.map((c) => segm(c, 0.014)), s3 = COLS.map((c) => segm(c, 0.018, 2.8));
  const dots = [T[3].P1, T[3].P2, T[3].P3].map((p) => { const d = add(drop, new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: glow('#FFFFFF', 2.6), toneMapped: false, depthTest: false, transparent: true }), p.x, p.y, 0); d.renderOrder = 11; d.castShadow = false; return d; });
  const cl = (x) => Math.max(0, Math.min(1, x));
  const reveal = (v) => { beam.userData.set(A, T[3].P1, cl(v)); T.forEach((t, i) => { s1[i].userData.set(t.P1, t.P2, cl(v - 1)); s2[i].userData.set(t.P2, t.P3, cl(v - 2)); s3[i].userData.set(t.P3, t.P3.clone().addScaledVector(t.d3, 3.4), cl(v - 3)); }); dots[0].visible = v > 0.98; dots[1].visible = v > 1.98; dots[2].visible = v > 2.98; };
  reveal(4);
  /** world position of colour i's exit ray at distance L (for labels) */
  const tip = (i, L = 2.2) => drop.localToWorld(T[i].P3.clone().addScaledVector(T[i].d3, L));
  return { ...finish(scene, E, sun, ups), drop, reveal, tip, points: T };
}
