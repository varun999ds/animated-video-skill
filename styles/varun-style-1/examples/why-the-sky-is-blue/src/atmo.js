// ATMOSPHERE LAB kit (VarunStyle1): a glowing column of air full of molecules, a prism, a white sunbeam, a red ray that slips through
// and blue rays that scatter everywhere. atmoLab(E) -> { scene, sun, update(t), prism, white, fan, red, blue }   (0..1 values set by the shot before shoot())
//   white: sunbeam grows down from the top   fan: prism rainbow fan   red: red ray travels straight through   blue: blue rays bounce out   prism: 0/1 shows the prism
import * as THREE from 'three';
import { lightRig } from './engine.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const glow = (c, i = 2.2) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: i, roughness: 0.4 });
const cvTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function atmoLab(E) {
  const scene = new THREE.Scene(), ups = [];
  scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  const sun = lightRig(scene, { key: '#FFFFFF', keyI: 1.6, keyPos: [3, 5, 10], target: [0, 0, 0], shadowBox: 6, rimCol: '#9CC8FF', rimI: 1.2, sky: '#BFD9FF', ground: '#2A1BB8', hemiI: 0.9 });
  const api = { scene, sun, prism: 0, white: 0, fan: 0, red: 0, blue: 0, update(t) { ups.forEach((f) => f(t)); } };
  const put = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };

  // backdrop: deep indigo to electric blue with a few stars
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0E0A5C'); g.addColorStop(0.55, '#2A1BC8'); g.addColorStop(1, '#1E78F0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + rnd(i) * 0.5})`; c.beginPath(); c.arc(rnd(i + 1) * w, rnd(i + 2) * h * 0.7, 1 + rnd(i + 3) * 2.2, 0, 7); c.fill(); }
  }) })); bg.position.set(0, 0, -5); scene.add(bg);

  // the air column (glass box + frame)
  const W = 3.6, H = 9.6, Dp = 2.4, cy = 0.4;
  put(scene, new THREE.BoxGeometry(W, H, Dp), new THREE.MeshPhysicalMaterial({ color: '#A8DCFF', transparent: true, opacity: 0.1, roughness: 0.1, depthWrite: false }), 0, cy, 0);
  const fr = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, Dp)), new THREE.LineBasicMaterial({ color: '#7FE6FF', transparent: true, opacity: 0.8 })); fr.position.y = cy; scene.add(fr);

  // molecules
  const NM = 190, mol = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 10, 8), glow('#D6EBFF', 1.0), NM); scene.add(mol); const D = new THREE.Object3D();
  const base = Array.from({ length: NM }, (_, i) => [(rnd(i) - 0.5) * (W - 0.5), cy + (rnd(i + 50) - 0.5) * (H - 1.2), (rnd(i + 99) - 0.5) * (Dp - 0.4)]);
  ups.push((t) => { for (let i = 0; i < NM; i++) { const b = base[i]; D.position.set(b[0] + Math.sin(t * 1.3 + i) * 0.07, b[1] + Math.cos(t * 1.1 + i * 2) * 0.07, b[2]); D.scale.setScalar(0.85 + 0.25 * Math.sin(t * 2 + i)); D.updateMatrix(); mol.setMatrixAt(i, D.matrix); } mol.instanceMatrix.needsUpdate = true; });

  // prism
  const pr = put(scene, new THREE.CylinderGeometry(0.95, 0.95, 1.0, 3), new THREE.MeshPhysicalMaterial({ color: '#E8F6FF', transparent: true, opacity: 0.4, roughness: 0.05, clearcoat: 1, depthWrite: false }), 0, 0.2, 0.2); pr.rotation.set(Math.PI / 2, 0, 0); pr.rotation.y = 0;
  const prEdge = new THREE.LineSegments(new THREE.EdgesGeometry(pr.geometry), new THREE.LineBasicMaterial({ color: '#FFFFFF' })); pr.add(prEdge);
  ups.push(() => { pr.visible = api.prism > 0.01; pr.scale.setScalar(0.6 + 0.4 * api.prism); });

  // rays: unit boxes along +x, grown by progress p from (x0,y0) toward angle
  const mkRay = (x0, y0, ang, len, w, col, gi = 3.2) => { const m = put(scene, new THREE.BoxGeometry(1, w, w), glow(col, gi), x0, y0, 0.35); m.userData = { x0, y0, ang, len }; m.rotation.z = ang; return m; };
  const setRay = (m, p) => { p = clamp(p); m.visible = p > 0.003; const { x0, y0, ang, len } = m.userData; m.scale.x = Math.max(1e-3, len * p); m.position.set(x0 + Math.cos(ang) * len * p / 2, y0 + Math.sin(ang) * len * p / 2, 0.35); };
  const DOWN = -Math.PI / 2;
  const beam = mkRay(0, 5.2, DOWN, 4.1, 0.16, '#FFFFFF', 3.5);                       // sunbeam from the top to the prism / hit point (y 1.1)
  const beam2 = mkRay(0, 1.1, DOWN, 6.0, 0.16, '#FFFFFF', 3.5);                      // white beam continuing through the air when there is no prism
  const cols = ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#3A5BFF', '#B06BFF'];
  const fan = cols.map((c, i) => mkRay(0, -0.35, DOWN + (i - 3) * 0.13, 5.0, 0.1, c, 3.2));
  const redRay = mkRay(0, 1.1, DOWN, 6.0, 0.2, '#FF2D2D', 3.6);
  const blues = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2 + 0.3, y0 = 1.1 - rnd(i + 5) * 2.4; return mkRay((rnd(i + 9) - 0.5) * 0.5, y0, a, 1.5 + rnd(i + 20) * 0.9, 0.09, '#2BA8FF', 4.0); });
  ups.push((t) => {
    const both = api.prism > 0.5;
    setRay(beam, api.white * (both ? 1 : 1)); setRay(beam2, both ? 0 : (api.white > 0.99 && api.red < 0.01 && api.blue < 0.01 ? 0.0 : 0));
    fan.forEach((r, i) => setRay(r, clamp(api.fan * 1.4 - i * 0.05))); redRay.material.emissiveIntensity = 3.0 + 0.8 * Math.sin(t * 8);
    setRay(redRay, api.red); blues.forEach((r, i) => { setRay(r, clamp(api.blue * 1.7 - i * 0.07)); r.material.emissiveIntensity = 3.2 + 1.2 * Math.sin(t * 7 + i); });
  });
  return api;
}
