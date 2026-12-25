// Deep Dive joint kit: an x-ray hand with glowing finger bones, and a macro knuckle joint (two bone ends, capsule, synovial fluid, gas bubble).
import * as THREE from 'three';
import { ellipsoid, capsule, smin, ssub, sphere, mesh, noise3 } from './sdf.js';
import { xrayMaterial } from './sets.js';

const boneMat = () => new THREE.MeshStandardMaterial({ color: '#EAF8FF', emissive: '#7FDDF2', emissiveIntensity: 0.3, roughness: 0.4 });

/** x-ray hand (points +y, palm faces +z, ~0.19 m long). hand.finger[i] = { root, knuckle }: move root.position.y to "pull" that finger; knuckle.material.emissiveIntensity flashes the joint */
export function xrayHand() {
  const g = new THREE.Group(), glass = xrayMaterial('#4FD1E8', 1), finger = [];
  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), glass); palm.scale.set(0.046, 0.052, 0.016); palm.position.set(0, 0.045, 0); g.add(palm);
  const wrist = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.05, 6, 16), glass); wrist.position.set(0, -0.025, 0); g.add(wrist);
  for (let i = 0; i < 5; i++) {
    const th = i === 4, x = th ? -0.046 : -0.03 + i * 0.02, m = th ? 0.85 : [0.9, 1.0, 0.95, 0.78][i], root = new THREE.Group();
    root.position.set(x, th ? 0.02 : 0.085, 0); if (th) root.rotation.z = 0.8;
    const lens = th ? [0.04 * m, 0.03 * m] : [0.045 * m, 0.028 * m, 0.022 * m];
    let parent = root; const kn = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 16, 12), boneMat().clone()); root.add(kn);
    lens.forEach((L, j) => {
      const seg = new THREE.Group(); seg.position.set(0, j === 0 ? 0 : lens[j - 1], 0); parent.add(seg);
      const gl = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085 - j * 0.0008, L - 0.017, 6, 14), glass); gl.position.y = L / 2; seg.add(gl);
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0046 - j * 0.0005, L - 0.012, 6, 12), boneMat()); b.position.y = L / 2; seg.add(b);
      const jt = new THREE.Mesh(new THREE.SphereGeometry(0.0062 - j * 0.0004, 12, 10), boneMat()); jt.position.y = L; seg.add(jt);
      parent = seg;
    });
    g.add(root); finger.push({ root, knuckle: kn, base: root.position.y });
  }
  for (let k = 0; k < 5; k++) { const mc = new THREE.Mesh(new THREE.CapsuleGeometry(0.0048, 0.04, 6, 10), boneMat()); mc.position.set(-0.03 + k * 0.015, 0.05, 0); mc.rotation.z = (k - 2) * 0.05; g.add(mc); }
  return { group: g, finger, setPull(i, p) { finger[i].root.position.y = finger[i].base + p * 0.012; } };
}

/** macro knuckle joint, in a dark red cavity. update(t, { gap, bubble, flash, fluid }): gap 0.05 rest .. 0.3 pulled, bubble 0..1, flash 0..1 (pop ring), fluid 0..1 */
export function knuckle(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2A0508'); scene.fog = new THREE.FogExp2('#3A070C', 0.32);
  scene.add(new THREE.HemisphereLight('#FFE0D0', '#300308', 0.8));
  const l1 = new THREE.PointLight('#FFD2B0', 7, 8, 1.6); l1.position.set(0.9, 0.5, 1.6); scene.add(l1); const l2 = new THREE.PointLight('#FF6B8B', 4, 8, 1.6); l2.position.set(-1.0, -0.4, 1.2); scene.add(l2);
  const bone = new THREE.MeshPhysicalMaterial({ color: '#F1E8D4', roughness: 0.45, clearcoat: 0.4, emissive: '#3A2A20', emissiveIntensity: 0.15 });
  const up = new THREE.Mesh(mesh((p) => { let d = ellipsoid(p, [0, 0.2, 0], [0.27, 0.2, 0.22]); d = smin(d, capsule(p, [0, 0.2, 0], [0, 1.3, 0], 0.17, 0.2), 0.12); return d + 0.004 * noise3(p[0] * 14, p[1] * 14, p[2] * 14); }, [[-0.36, -0.02, -0.3], [0.36, 1.3, 0.3]], 0.022), bone);
  const lo = new THREE.Mesh(mesh((p) => { let d = ellipsoid(p, [0, -0.2, 0], [0.3, 0.2, 0.25]); d = smin(d, capsule(p, [0, -0.2, 0], [0, -1.3, 0], 0.17, 0.2), 0.12); d = ssub(d, sphere(p, [0, 0.16, 0], 0.24), 0.05); return d + 0.004 * noise3(p[0] * 14, p[1] * 14, p[2] * 14); }, [[-0.36, -1.3, -0.3], [0.36, 0.04, 0.3]], 0.022), bone);
  scene.add(up, lo);
  const memb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#FFC9D4', transparent: true, opacity: 0.16, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide, emissive: '#FF8FA8', emissiveIntensity: 0.25 })); scene.add(memb);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0.3, depthWrite: false })); scene.add(fl);
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshBasicMaterial({ color: '#8FDFFF', transparent: true, opacity: 0.5, depthWrite: false })); bub.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), xrayMaterial('#6FD8FF', 1.3))); bub.renderOrder = 5; scene.add(bub);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); ring.position.z = 0.35; scene.add(ring);
  const ND = 90, dr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshStandardMaterial({ color: '#FFD08A', emissive: '#FFA64D', emissiveIntensity: 0.9, roughness: 0.3 }), ND); scene.add(dr);
  const seeds = []; for (let i = 0; i < ND; i++) seeds.push([Math.random() * 6.28, 0.25 + Math.random() * 0.5, Math.random(), 0.2 + Math.random() * 0.6]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    scene, up, lo,
    update(t, { gap = 0.05, bubble = 0, flash = 0, fluid = 1 } = {}) {
      lo.position.y = -gap; memb.scale.set(1, gap + 1.1, 1); memb.position.y = -gap / 2;
      fl.position.y = -gap / 2 + 0.04; fl.scale.set(0.36, Math.max(0.01, (gap + 0.14) * 0.5) * fluid, 0.3); fl.material.opacity = 0.42 * (1 - 0.65 * bubble) * Math.min(1, fluid * 1.5);
      const br = bubble * (0.15 + 0.02 * Math.sin(t * 5)); bub.visible = bubble > 0.001; bub.position.set(0, -gap / 2 + 0.04, 0.05); bub.scale.set(br * 1.25, br, br * 1.1);
      ring.material.opacity = flash * 0.9; ring.scale.setScalar(0.25 + (1 - flash) * 1.8 + 0.01); ring.position.y = -gap / 2 + 0.04;
      for (let i = 0; i < ND; i++) { const [a, r, z0, sp] = seeds[i]; v.set(Math.cos(a + t * 0.3 * sp) * r, -gap / 2 + 0.04 + Math.sin(a * 2 + t * sp) * (gap * 0.45 + 0.08), Math.sin(a + t * 0.3 * sp) * r * 0.55); s.setScalar(fluid > 0.05 ? 0.6 + z0 * 0.8 : 0.001); m.compose(v, q.identity(), s); dr.setMatrixAt(i, m); }
      dr.instanceMatrix.needsUpdate = true;
    },
  };
}
