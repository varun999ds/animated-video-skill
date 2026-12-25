// Poster stills for Voyager 1 thumbnails: four dramatic hero frames (capture at t = 2, 7, 12, 17 with &nocap=1).
import * as THREE from 'three';
import { camera } from './core/engine.js';
import * as S2 from './core/space.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function buildShots(E) {
  const cam = camera(44), S = [];
  const LOOK = { bloom: 0.45, bloomThreshold: 1.0, aperture: 0, sat: 1.45, vignette: 0.2, exposure: 0.95, contrast: 0.3 };
  const still = (at, w, from, to, look = LOOK, fov = 44) => S.push({ at, id: 'P' + at, draw(lt, d, t, blit) { cam.fov = fov; cam.updateProjectionMatrix(); cam.position.copy(from); cam.lookAt(to); w.update(3); E.render(w.scene, cam, { ...look, t: 0 }); blit(); } });
  // 0..5: hero probe, big and three-quarter
  const A = S2.space(E, { seed: 12 }), va = S2.voyager(); va.rotation.set(0.15, 0.55, 0.45); A.scene.add(va); const rim = new THREE.PointLight('#FF4D8D', 60, 30, 1.6); rim.position.set(5, -2, 3); A.scene.add(rim);
  still(0, A, V3(-5, 0.5, 14), V3(0.2, 0.2, 0));
  // 5..10: golden record close, probe behind
  const B = S2.space(E, { seed: 7, key: [-4, 5, 10] }), rec = S2.record(2.4), vb = S2.voyager(); rec.rotation.set(-0.15, -0.35, 0.4); vb.position.set(3.4, 2.6, -12); vb.rotation.set(0.2, -0.5, 0.3); B.scene.add(rec, vb);
  still(5, B, V3(0, 0, 15), V3(0, 0, 0), { ...LOOK, bloom: 0.15, exposure: 0.82 });
  // 10..15: tiny Earth far below, probe high and far (distance)
  const C = S2.space(E, { seed: 4 }), eb = S2.earth(1.0), vc = S2.voyager(); eb.position.set(-2.2, -5.2, -2); eb.userData.spin(2); vc.position.set(1.0, 3.2, 0); vc.rotation.set(0.1, 0.45, 0.7); vc.scale.setScalar(0.85); C.scene.add(eb, vc);
  C.scene.add(S2.beam(V3(-1.75, -4.4, -1.6), V3(0.5, 2.5, 0), '#8FF4FF', 0.06));
  still(10, C, V3(0, 0, 22), V3(0, 0, 0));
  // 15..20: silent probe, dim and red
  const D = S2.space(E, { seed: 21 }), vd = S2.voyager(); vd.rotation.set(-0.1, 0.8, 0.25); D.scene.add(vd); const red = new THREE.PointLight('#FF1A2E', 55, 30, 1.6); red.position.set(-3, -1, 5); D.scene.add(red);
  still(15, D, V3(-6, -1.5, 14), V3(0, 0.2, 0), { ...LOOK, bloom: 0.15, exposure: 0.5, sat: 1.3, vignette: 0.45 });
  return { shots: S, cues: [] };
}
