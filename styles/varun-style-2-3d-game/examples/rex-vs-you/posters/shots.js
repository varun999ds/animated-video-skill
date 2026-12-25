// POSTER STILLS for thumbnails (not a video): dramatic close hero renders of the rex. Frames are captured at t = 2, 7, 12, 17 (lt = 2 s of each shot).
import * as THREE from 'three';
import { camera } from './core/engine.js';
import * as G from './core/game.js';
import { Actor } from './core/actor.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildShots(E) {
  const S = [], cam = camera(40);
  const LOOK = { bloom: 0.35, bloomThreshold: 1.0, aperture: 0.0008, maxblur: 0.006, sat: 1.5, vignette: 0.28, exposure: 0.9, contrast: 0.35 };
  const shoot = (sc, pos, at, look, t, fov = 40) => { if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.removeFromParent(); cam.position.copy(pos); cam.lookAt(at); sc.update(t); E.render(sc.scene, cam, { ...look, t, focus: pos.distanceTo(at) }); };
  const add = (o) => S.push(o);
  const ST = G.street(E, { sunset: true }), RS = G.resort(E, { sunset: true }), LB = G.lab(E);
  const rS = G.rex({ scale: 0.7 }), rR = G.rex({ scale: 0.7 }), rL = G.rex({ scale: 0.7 }), rC = G.rex({ scale: 0.7 });
  ST.scene.add(rS.group); RS.scene.add(rR.group); LB.scene.add(rL.group); ST.scene.add(rC.group);
  const runner = new Actor({ top: '#FFE14D', bottom: '#1B1F3A', shoes: '#FF3D3D', skin: '#6B4430', hair: '#14100E', hairStyle: 'buzz', sleeve: 'short' }); ST.scene.add(runner.group);
  const tourist = new Actor({ top: '#FF4DA6', bottom: '#2D6BFF', skin: '#E0A982', hair: '#2B1A14', hairStyle: 'short', glasses: true, sleeve: 'short' }); RS.scene.add(tourist.group);
  const faceCam = -Math.PI / 2;   // rex yaw that faces +z (towards a camera placed on +z)

  // P1 (t=2): extreme roar close-up, low angle, sunset street
  add({ at: 0, draw(lt, d, t, blit) {
    rC.group.visible = true; rS.group.visible = false; runner.group.visible = false;
    rC.group.position.set(0, 0, 0); rC.group.rotation.y = faceCam + 0.12; rC.set({ phase: 0, amp: 0, jaw: 0.5, roar: 1.0, pitch: 0.12 });
    shoot(ST, V3(1.3, 1.5, 6.2), V3(0, 2.75, 2.2), LOOK, t, 42); blit();
  } });
  // P2 (t=7): the rex runs straight at the camera, a runner flees in front
  add({ at: 5, draw(lt, d, t, blit) {
    rC.group.visible = false; rS.group.visible = true; runner.group.visible = true;
    rS.group.position.set(-0.3, 0, -1.5); rS.group.rotation.y = faceCam; rS.set({ phase: 1.2, amp: 1.2, jaw: 0.5, roar: 0.8, pitch: -0.05 });
    runner.at(0.9, 0, 4.2).turn(0); runner.set({ legs: 'run', phase: 2.2, armL: [60, 90, 5], armR: [-20, 90, 5], lean: 14, mood: 'shock', look: [0, 0], blink: 0 });
    shoot(ST, V3(0.2, 1.1, 10.5), V3(0, 1.9, 0.5), LOOK, t, 44); blit();
  } });
  // P3 (t=12): resort, giant roaring rex rising from the pool over a shocked tourist
  add({ at: 10, draw(lt, d, t, blit) {
    tourist.at(-1.6, 0, 5.2).turn(160); tourist.set({ legs: 'stand', mood: 'shock', look: [0, 0], blink: 0, armL: [150, 60, 20], armR: [150, 60, 20] });
    rR.group.position.set(1.4, -0.9, -1.2); rR.group.rotation.y = faceCam + 0.55; rR.set({ phase: 0, amp: 0, jaw: 0.5, roar: 1.0, pitch: 0.1 });
    shoot(RS, V3(-1.4, 0.7, 8.8), V3(1.2, 2.3, -0.5), { ...LOOK, exposure: 0.62 }, t, 42); blit();
  } });
  // P4 (t=17): lab, rex flushed red on the treadmill, 3/4 front, dramatic
  add({ at: 15, draw(lt, d, t, blit) {
    rL.group.position.set(0, 0.55, 2); rL.group.rotation.y = faceCam + 0.5; rL.set({ phase: 1.0, amp: 1.3, jaw: 0.45, roar: 0.8, pitch: -0.05, stress: 1 });
    shoot(LB, V3(-3.2, 1.8, 10), V3(0, 2.3, 2), { ...LOOK, exposure: 0.85 }, t, 44); blit();
  } });
  return { shots: S, cues: [] };
}
