// Night File 3D: SPACE and OBSERVATORY sets (new, 2026-12-03). One light per scene, a red glowing black hole is "the subject".
//   observatory()        dark telescope dome with a slit onto the night sky; { scene, update(t) }
//   solarSystem()        stylised Sun + 6 orbiting planets + comets + black hole; { scene, layout(t, o), ... }
//   lensField()          a plane of background stars you can bend around an invisible mass (gravitational lensing)
//   blackHole()          black core + glowing red accretion disk + lensed halo (radius 1, scale the group)
//   starField(n, R, size, seed)   round soft stars on a sphere
import * as THREE from 'three';
import { lightCone } from './sets3d.js';

const TAU = Math.PI * 2;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = (color, rough = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

let DOT;
export function dotTex() {
  if (DOT) return DOT;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.28, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); DOT = new THREE.CanvasTexture(c); return DOT;
}
const TINT = [[1, 0.95, 0.84], [0.8, 0.88, 1], [1, 1, 1]];
export function starField(n = 1200, R = 80, size = 0.16, seed = 1) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = rnd(i * 3 + seed) * 2 - 1, a = rnd(i * 3 + 1 + seed) * TAU, s = Math.sqrt(1 - u * u), b = 0.3 + 0.7 * Math.pow(rnd(i * 5 + 2 + seed), 2.5), t = TINT[i % 3];
    pos.set([R * s * Math.cos(a), R * u, R * s * Math.sin(a)], i * 3); col.set([t[0] * b, t[1] * b, t[2] * b], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
}

/** gravitational lensing: stars on a plane at z = zp; update(k, cx, cy, E) bends them around (cx, cy) with Einstein radius E*k */
export function lensField(n = 12000, zp = -34, w = 8, h = 13.5, size = 0.13) {
  const base = new Float32Array(n * 2), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { base.set([(rnd(i * 2 + 7) * 2 - 1) * w, (rnd(i * 2 + 8) * 2 - 1) * h], i * 2); const b = 0.35 + 0.65 * Math.pow(rnd(i * 5 + 3), 2.2), t = TINT[i % 3]; col.set([t[0] * b, t[1] * b, t[2] * b], i * 3); }
  const mk = (op) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ size, map: dotTex(), vertexColors: true, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); };
  const A = mk(1), B = mk(0.7), grp = new THREE.Group(); grp.add(A, B);
  grp.update = (k, cx, cy, E) => {
    const pa = A.geometry.attributes.position.array, pb = B.geometry.attributes.position.array, e2 = 4 * (E * k) * (E * k);
    for (let i = 0; i < n; i++) {
      const dx = base[i * 2] - cx, dy = base[i * 2 + 1] - cy, b = Math.hypot(dx, dy) + 1e-6, s = Math.sqrt(b * b + e2), tp = 0.5 * (b + s), tm = 0.5 * (b - s);
      pa[i * 3] = cx + dx / b * tp; pa[i * 3 + 1] = cy + dy / b * tp; pa[i * 3 + 2] = zp;
      pb[i * 3] = cx + dx / b * tm; pb[i * 3 + 1] = cy + dy / b * tm; pb[i * 3 + 2] = zp;
    }
    A.geometry.attributes.position.needsUpdate = B.geometry.attributes.position.needsUpdate = true; B.visible = false;
  };
  grp.update(0, 0, 0, 1); return grp;
}

/** black hole of radius 1: black core, a tilted glowing accretion disk and a camera-facing lensed halo. g.update(t, camera, glow) */
export function blackHole() {
  const g = new THREE.Group(), core = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: '#000000' })); g.add(core);
  const mat = (r0, r1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uR0: { value: r0 }, uR1: { value: r1 }, uA: { value: 1 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT, uR0, uR1, uA; varying vec3 vP; void main(){ float d = length(vP.xy); float t = clamp((d - uR0) / (uR1 - uR0), 0.0, 1.0); float ang = atan(vP.y, vP.x); float sw = 0.72 + 0.28 * sin(ang * 3.0 - uT * 2.6 + t * 9.0); vec3 hot = vec3(1.0, 0.5, 0.28), red = vec3(0.8, 0.1, 0.08); vec3 c = mix(hot, red, pow(t, 0.4)); float a = pow(1.0 - t, 1.8) * smoothstep(0.0, 0.05, t) * sw; gl_FragColor = vec4(c * a * uA * 0.95, 1.0); }' });
  const disk = new THREE.Mesh(new THREE.RingGeometry(1.2, 3.4, 128, 1), mat(1.2, 3.4)); disk.rotation.x = -1.38;
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.9, 96, 1), mat(1.02, 1.9));
  g.add(disk, halo); g.userData = { disk, halo, core };
  g.update = (t, cam, glow = 1) => { disk.material.uniforms.uT.value = halo.material.uniforms.uT.value = t; disk.material.uniforms.uA.value = halo.material.uniforms.uA.value = glow; halo.lookAt(cam.position); };
  return g;
}

function planetTex(kind, base) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 128);
  if (kind === 'earth') {
    g.fillStyle = '#2E9B5E'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(rnd(i) * 256, 24 + rnd(i + 9) * 80, 12 + rnd(i + 3) * 26, 8 + rnd(i + 5) * 16, rnd(i + 7) * 3, 0, TAU); g.fill(); }
    g.fillStyle = '#EDEFF2'; g.fillRect(0, 0, 256, 9); g.fillRect(0, 119, 256, 9);
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 10; i++) { const y = 20 + rnd(i + 30) * 88, x = rnd(i + 31) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + rnd(i) * 40, y + 4); g.stroke(); }
  } else { for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '0,0,0'},${0.12 + rnd(i + 4) * 0.16})`; g.fillRect(0, i * 14 + rnd(i + 2) * 6, 256, 6 + rnd(i + 8) * 8); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function planet(r, base, kind = 'gas') { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ map: planetTex(kind, base), roughness: 0.85 })); m.castShadow = m.receiveShadow = true; return m; }

/** stylised solar system seen from above or at an angle. layout(t, { s (orbit stretch 0..1), dx, dz }) places the planets */
export function solarSystem() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#010208');
  const stars = starField(1700, 90, 0.17); scene.add(stars);
  const sun = new THREE.Group(), sunCore = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), new THREE.MeshBasicMaterial({ color: '#FFC24A' }));
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex(), color: '#FFB347', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); sunGlow.scale.setScalar(2.6);
  sun.add(sunCore, sunGlow); scene.add(sun);
  const sunLight = new THREE.PointLight('#FFE0B0', 30, 0, 1.2); scene.add(sunLight);
  scene.add(new THREE.HemisphereLight('#3A4F80', '#05060A', 0.7));
  const hole = blackHole(); hole.visible = false; scene.add(hole);
  const holeLight = new THREE.PointLight('#E4322B', 0, 0, 1.4); hole.add(holeLight);
  const DEF = [['mercury', 0.95, 0.07, '#9A8F86', 'gas'], ['earth', 1.5, 0.17, '#1D56B8', 'earth'], ['mars', 2.0, 0.13, '#B5502E', 'gas'], ['jup', 2.7, 0.42, '#C79A6A', 'gas'], ['sat', 3.3, 0.36, '#D8C28A', 'gas'], ['ura', 3.8, 0.24, '#7FD0DA', 'gas'], ['nep', 4.3, 0.26, '#3E6FE0', 'gas']];
  const planets = {}, list = [], oMat = new THREE.MeshBasicMaterial({ color: '#CFC8B4', transparent: true, opacity: 0.42, depthWrite: false });
  DEF.forEach(([name, R, r, col, kind], i) => {
    const og = new THREE.Group(), orb = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0075, 6, 160), oMat); orb.rotation.x = Math.PI / 2; orb.scale.set(R, R, R); og.add(orb);
    const m = planet(r, col, kind); og.add(m); scene.add(og); const p = { name, R, r, og, orb, mesh: m, ph: rnd(i + 11) * TAU, spd: 0.7 / Math.pow(R, 1.2), i }; planets[name] = p; list.push(p);
  });
  const comets = []; for (let i = 0; i < 7; i++) {
    const g = new THREE.Group(), head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: '#E8F4FF' }));
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 1.8, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#9CCBFF', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); tail.geometry.translate(0, 0.9, 0); tail.rotation.x = Math.PI / 2; // along +z? pointed later
    g.add(head, tail); g.visible = false; scene.add(g); comets.push({ g, head, tail });
  }
  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 8, 16), std('#C9CED8', 0.4, { metalness: 0.6 })); capsule.rotation.z = Math.PI / 2; const capG = new THREE.Group(); capG.add(capsule); capG.visible = false; scene.add(capG);
  return {
    scene, stars, sun, sunCore, sunGlow, sunLight, hole, holeLight, planets, list, comets, capsule: capG,
    /** place every planet. o = { s: orbit stretch 0..1, dx, dz: drift of the whole system, hideOrbits } */
    layout(t, o = {}) {
      const s = o.s || 0;
      list.forEach((p) => {
        const sx = 1 + s * (0.85 - 0.12 * p.i), sz = 1 - s * 0.22 * (((p.i * 5) % 3) - 1), rot = s * 0.5 * (p.i % 2 ? 1 : -1), sh = s * 0.55 * (p.i - 3);
        p.og.position.set((o.dx || 0) + sh, 0, o.dz || 0); p.og.rotation.y = rot; p.orb.scale.set(p.R * sx, p.R * sz, p.R); p.orb.material.opacity = o.orbitA ?? 0.42;
        const a = p.ph + p.spd * t * (o.speed || 1); p.mesh.position.set(Math.cos(a) * p.R * sx, 0, Math.sin(a) * p.R * sz); p.mesh.rotation.y = t * 0.6;
      });
    },
    worldPos(p) { return p.mesh.getWorldPosition(new THREE.Vector3()); },
  };
}

/** a dark telescope dome with a narrow slit onto the sky; telescope, desk with a faint screen, ONE cold light from the slit */
export function observatory() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#010208');
  const R = 8, hw = 0.13, GAP = 4.712;
  scene.add(starField(1400, 60, 0.13, 5)); const sky = lensField(5000, -60, 16, 30, 0.34); sky.position.y = 28; scene.add(sky);
  const domeM = new THREE.MeshStandardMaterial({ color: '#56648A', roughness: 0.6, metalness: 0.25, emissive: '#0E1530', emissiveIntensity: 1, side: THREE.BackSide });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 36, GAP + hw, TAU - 2 * hw, 0, Math.PI / 2), domeM); dome.receiveShadow = true; scene.add(dome);
  const ribM = std('#7F8EB8', 0.4, { metalness: 0.5, emissive: '#2A3A6E', emissiveIntensity: 0.9 });
  for (let i = 0; i < 6; i++) { if (i === 3) continue; const rib = new THREE.Mesh(new THREE.TorusGeometry(R - 0.03, 0.04, 8, 72, Math.PI), ribM); rib.rotation.y = i * Math.PI / 6; scene.add(rib); }
  [2.5, 4.5, 6.5].forEach((y) => { const rr = Math.sqrt(R * R - y * y) - 0.03, g = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.035, 8, 96, TAU - 2 * hw), ribM); ring.rotation.z = GAP + hw; g.add(ring); g.rotation.x = Math.PI / 2; g.position.y = y; scene.add(g); });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 64), std('#202636', 0.4, { metalness: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  scene.add(box(3.0, 1.5, 0.6, std('#2A3247', 0.6, { metalness: 0.4 }), 0, 0.75, -R + 0.3));
  const metal = std('#B9C0D0', 0.5, { metalness: 0.15, emissive: '#10162A', emissiveIntensity: 0.6 });
  scene.add(box(0.4, 1.4, 0.4, std('#3A4258', 0.5, { metalness: 0.5 }), 0.9, 0.7, -2.6));
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 3.2, 40), metal); tube.rotation.x = -0.62; tube.position.set(0.9, 2.7, -3.53); tube.castShadow = true; scene.add(tube);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.05, 40), std('#0A0E18', 0.1, { metalness: 0.9 })); lens.rotation.x = -0.62; lens.position.set(0.9, 4.0, -4.46); scene.add(lens);
  const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 20), std('#1A1E2A', 0.4)); eye.rotation.x = -0.62; eye.position.set(0.9, 1.3, -2.55); scene.add(eye);
  const wood = std('#3A2F2A', 0.6);
  scene.add(box(1.5, 0.05, 0.7, wood, -1.55, 0.78, -1.0)); [[-2.25, -1.3], [-0.85, -1.3], [-2.25, -0.7], [-0.85, -0.7]].forEach(([x, z]) => scene.add(box(0.05, 0.78, 0.05, wood, x, 0.39, z)));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), new THREE.MeshBasicMaterial({ color: '#5E8FD8' })); scr.position.set(-1.55, 1.1, -1.22); scene.add(scr); scene.add(box(0.7, 0.48, 0.03, std('#10131C'), -1.55, 1.1, -1.25));
  scene.add(box(0.34, 0.02, 0.24, std('#D8CFBA', 0.9), -1.2, 0.82, -0.85));
  const spot = new THREE.SpotLight('#A9BEFF', 45, 20, 0.5, 0.7, 1.1); spot.position.set(0.1, 7.6, -0.5); spot.target.position.set(0.1, 0, -0.9); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; scene.add(spot, spot.target);
  const cone = lightCone(7.6, 2.2, '#9DB4FF', 0.07); cone.position.set(0.1, 7.6, -0.5); scene.add(cone);
  scene.add(new THREE.HemisphereLight('#4A5C90', '#080A12', 0.95));
  return { scene, update() {} };
}
