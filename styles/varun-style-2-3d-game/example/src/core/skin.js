// VarunStyle2-3DGame body kit: a giant skin cutaway (hair, follicle, arrector pili muscle, nerve pulse, goosebump bump) and a fluffy ancestor that puffs its fur.
//   skinCut(E) -> { scene, sun, update(t), c, nerve, glow, pts: { hair, follicle, muscle, nerve } }
//        c 0..1: muscle squeezes (hairs stand up, bumps rise)   nerve: pulse progress 0..1 (<0 hidden)   glow: muscle highlight 0..1
//   fluffy(scale) -> { group, puff(0..1), set({ puff, t }) }   fur strands lie flat at puff 0, stand up and body grows at puff 1
import * as THREE from 'three';
import { lightRig } from './engine.js';
import { ctex, rnd } from './game.js';

const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...o });
const phys = (o = {}) => new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, ...o });
const put = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const lerp = (a, b, k) => a + (b - a) * k;
const hex = (c) => new THREE.Color(c);

export function skinCut(E) {
  const scene = new THREE.Scene(), ups = [];
  scene.environment = E.envMap; scene.environmentIntensity = 0.8;
  const sun = lightRig(scene, { key: '#FFFFFF', keyI: 3.0, keyPos: [2, 8, 10], target: [0, -1, 0], shadowBox: 8, rimCol: '#FFB0E0', rimI: 1.2, sky: '#FFE0F0', ground: '#6A2BFF', hemiI: 1.1 });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ toneMapped: false, map: ctex('skbg', 256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5A2BFF'); gr.addColorStop(0.55, '#B02CFF'); gr.addColorStop(1, '#FF4FA0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.1 + rnd(i) * 0.25})`; g.beginPath(); g.arc(rnd(i + 1) * w, rnd(i + 2) * h, 2 + rnd(i + 3) * 5, 0, 7); g.fill(); } }) }));
  bg.position.set(0, 0, -7); scene.add(bg);
  const W = 5.0, DP = 1.6, EPI = '#F0A27A', DER = '#FF8FA3', FAT = '#FFD45E';
  const layer = (y0, y1, col) => put(scene, new THREE.BoxGeometry(W, y0 - y1, DP), phys({ color: col, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 }), 0, (y0 + y1) / 2, -DP / 2);
  layer(0, -0.25, EPI); layer(-0.25, -2.4, DER); layer(-2.4, -3.8, FAT);
  put(scene, new THREE.BoxGeometry(W + 0.2, 0.05, DP + 0.2), phys({ color: '#FFFFFF', transparent: true, opacity: 0.0 }), 0, 0.1, -DP / 2);
  // bumps (domes) + hairs
  const hairM = phys({ color: '#2A1A14', roughness: 0.35, clearcoat: 0.6 });
  const hairX = [-2.0, -1.0, 0, 1.0, 2.0], hairs = hairX.map((x, i) => {
    const hg = new THREE.Group(); hg.position.set(x, 0, 0.07); scene.add(hg);
    put(hg, new THREE.CylinderGeometry(0.045, 0.06, 1.7, 10), hairM, 0, 0.82, 0);                                   // shaft
    if (i === 2) { put(hg, new THREE.CylinderGeometry(0.2, 0.14, 1.9, 20), phys({ color: '#B8456B', roughness: 0.5, transparent: true, opacity: 0.9 }), 0, -0.9, 0); // follicle pocket
      put(hg, new THREE.SphereGeometry(0.26, 20, 14), phys({ color: '#FFE14D', emissive: hex('#FFB300'), emissiveIntensity: 0.4 }), 0, -1.9, 0); put(hg, new THREE.CylinderGeometry(0.1, 0.1, 1.9, 12), hairM, 0, -0.9, 0.12); }
    const dome = put(scene, new THREE.SphereGeometry(0.44, 24, 16), phys({ color: EPI, roughness: 0.45, clearcoat: 0.5 }), x, 0, -0.2); dome.scale.set(1, 0.001, 1);
    return { hg, dome, i, x };
  });
  // muscle (hero follicle) + nerve
  const mus = put(scene, new THREE.CylinderGeometry(1, 1, 1, 16), phys({ color: '#FF2D55', emissive: hex('#FF2D55'), emissiveIntensity: 0.15, roughness: 0.4 })); mus.castShadow = false;
  const A = new THREE.Vector3(1.55, -0.38, 0.12), nerveC = new THREE.CatmullRomCurve3([new THREE.Vector3(2.35, -3.6, 0.12), new THREE.Vector3(2.2, -2.2, 0.12), new THREE.Vector3(1.9, -1.0, 0.12), A]);
  const nerveM = put(scene, new THREE.TubeGeometry(nerveC, 30, 0.07, 8), std({ color: '#FFF1A8', emissive: hex('#FFD21E'), emissiveIntensity: 0.2 })); nerveM.castShadow = false;
  const pulses = [0, 1, 2].map(() => put(scene, new THREE.SphereGeometry(0.17, 14, 10), std({ color: '#FFFFFF', emissive: hex('#FFE14D'), emissiveIntensity: 3 }))); pulses.forEach((p) => (p.castShadow = false));
  const api = { scene, sun, c: 0, nerve: -1, glow: 0, pts: { hair: new THREE.Vector3(), follicle: new THREE.Vector3(), muscle: new THREE.Vector3(), nerve: nerveC.getPoint(0.2) }, update(t) { ups.forEach((f) => f(t)); } };
  const M = new THREE.Vector3(), D = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  ups.push((t) => {
    const c = api.c;
    hairs.forEach((h) => { const lean = 1.12 + h.i * 0.05 - (h.i === 2 ? 0.1 : 0); h.hg.rotation.z = -lerp(lean, 0.1 + 0.03 * Math.sin(t * 2 + h.i), c) ; h.dome.scale.set(1, 0.001 + c * 0.55, 1); });
    const hero = hairs[2].hg; hero.updateMatrixWorld(true); M.copy(hero.localToWorld(new THREE.Vector3(0, -0.8, 0.0)));
    D.subVectors(A, M); const L = D.length(); mus.position.copy(M).addScaledVector(D, 0.5); mus.quaternion.setFromUnitVectors(Y, D.clone().normalize()); const th = lerp(0.1, 0.17, c) + 0.02 * Math.sin(t * 20) * api.glow; mus.scale.set(th, L, th);
    mus.material.emissiveIntensity = 0.15 + 1.6 * api.glow; mus.material.color.set(api.glow > 0.5 ? '#FF5A6E' : '#FF2D55');
    nerveM.material.emissiveIntensity = 0.2 + (api.nerve >= 0 ? 1.2 : 0);
    pulses.forEach((p, i) => { const f = api.nerve - i * 0.13; p.visible = api.nerve >= 0 && f > 0 && f < 1; if (p.visible) p.position.copy(nerveC.getPoint(f)); });
    api.pts.hair.copy(hero.localToWorld(new THREE.Vector3(0, 1.5, 0))); api.pts.follicle.copy(hero.localToWorld(new THREE.Vector3(0, -1.4, 0))); api.pts.muscle.copy(M).lerp(A, 0.5);
  });
  return api;
}

export function fluffy(scale = 1) {
  const G = new THREE.Group(), inner = new THREE.Group(); G.add(inner);
  const FUR = '#FF8A2B', FUR2 = '#FFC46B', fm = phys({ color: FUR, roughness: 0.9, sheen: 1, sheenColor: hex('#FFE0A0') });
  const bodyC = new THREE.Vector3(0, 1.3, 0), headC = new THREE.Vector3(1.75, 1.85, 0), tailC = new THREE.Vector3(-1.9, 1.65, 0);
  const R = { body: [1.5, 1.0, 1.0], head: [0.62, 0.58, 0.58], tail: [0.8, 0.35, 0.35] };
  put(inner, new THREE.SphereGeometry(1, 28, 20), fm, ...bodyC.toArray()).scale.set(...R.body);
  put(inner, new THREE.SphereGeometry(1, 24, 18), fm, ...headC.toArray()).scale.set(...R.head);
  put(inner, new THREE.SphereGeometry(1, 20, 14), fm, ...tailC.toArray()).scale.set(...R.tail);
  [[0.9, 0.55], [-0.9, 0.55], [0.9, -0.55], [-0.9, -0.55]].forEach(([x, z]) => put(inner, new THREE.CapsuleGeometry(0.2, 0.6, 6, 10), fm, x, 0.4, z));
  [-1, 1].forEach((s) => { put(inner, new THREE.ConeGeometry(0.2, 0.5, 10), fm, 1.6, 2.5, s * 0.35); put(inner, new THREE.SphereGeometry(0.09, 12, 10), std({ color: '#111' }), 2.25, 1.95, s * 0.28); });
  put(inner, new THREE.SphereGeometry(0.1, 12, 10), std({ color: '#2B1B1B' }), 2.35, 1.8, 0);
  // fur strands
  const N = 1500, geo = new THREE.ConeGeometry(0.035, 1, 5); geo.translate(0, 0.5, 0);
  const st = new THREE.InstancedMesh(geo, phys({ color: '#FFFFFF', roughness: 0.8 }), N), info = [], c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const which = i < 900 ? 'body' : i < 1250 ? 'head' : 'tail', cen = which === 'body' ? bodyC : which === 'head' ? headC : tailC, r = R[which];
    const u = new THREE.Vector3(rnd(i) * 2 - 1, rnd(i + 5000) * 2 - 1, rnd(i + 9000) * 2 - 1).normalize(), n = new THREE.Vector3(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
    const p = new THREE.Vector3(cen.x + u.x * r[0], cen.y + u.y * r[1], cen.z + u.z * r[2]), back = new THREE.Vector3(-1, -0.15, 0), t = back.clone().addScaledVector(n, -back.dot(n)).normalize();
    info.push({ p, n, t, len: 0.9 + rnd(i + 3) * 0.4 }); st.setColorAt(i, c.set(FUR).lerp(hex(FUR2), rnd(i + 7)));
  }
  inner.add(st); st.castShadow = true; st.instanceColor.needsUpdate = true;
  const D = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), api = {
    group: G, puff: 0,
    set({ puff = 0, t = 0 } = {}) {
      api.puff = puff; inner.scale.setScalar(1 + 0.16 * puff);
      for (let i = 0; i < N; i++) { const f = info[i]; dir.copy(f.t).multiplyScalar(1 - puff).addScaledVector(f.n, puff * 1.0 + 0.0).normalize(); D.position.copy(f.p); D.quaternion.setFromUnitVectors(up, dir); const L = lerp(0.14, 0.42, puff) * f.len * (1 + 0.08 * Math.sin(t * 9 + i) * puff); D.scale.set(1, L, 1); D.updateMatrix(); st.setMatrixAt(i, D.matrix); }
      st.instanceMatrix.needsUpdate = true;
    },
  };
  G.scale.setScalar(scale); api.set({ puff: 0 }); return api;
}
