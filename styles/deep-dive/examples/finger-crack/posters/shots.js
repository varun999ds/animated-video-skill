// WHY DO FINGERS CRACK? (Deep Dive 3D): kitchen hook, x-ray hand, macro knuckle joint (bones, synovial fluid, gas bubble).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot. cut(i) = just before line i, Wd('word', i) = when it is said.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { xrayHand, knuckle } from './core/joint.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 }, JLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, vignette: 0.4 };

  // ── the world ──────────────────────────────────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const X = SETS.xrayStage(E), hand = xrayHand(); hand.group.scale.setScalar(5); hand.group.position.set(0, 0.55, 0); X.scene.add(hand.group);
  const J = knuckle(E);
  const reset = () => { hero.pose({}); for (let i = 0; i < 5; i++) { hand.setPull(i, 0); hand.finger[i].knuckle.material.emissiveIntensity = 0.3; } };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const xrender = (at, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(at), ...extra });
  const jrender = (at, extra = {}) => E.render(J.scene, cam, { ...JLOOK, focus: cam.position.distanceTo(at), ...extra });
  const BODY = V3(0.1, 1.35, -0.6);
  // hero tugs one fingertip with the other hand (seen from a distance: hands are simple mittens)
  const tug = (k) => hero.pose({ head: [2, -4, 0], lid: 0, look: [4, 0], spine: [2, 0, 0], shL: [38, 34, 6], elL: 85, shR: [34 + 6 * k, -34 + 8 * k, 14], elR: 90 + 8 * k });


  const P1=(t,blit)=>{};
  // P1 t=2: macro joint, big bubble between pulled-apart bones
  S.push({at:0,draw(lt,d,t,blit){J.update(t,{gap:0.3,bubble:1,fluid:0.7});cam.position.set(0.15,0.0,2.6);cam.lookAt(V3(0,-0.1,0));jrender(V3(0,-0.1,0));blit();}});
  // P2 t=7: x-ray hand, one finger pulled
  S.push({at:5,draw(lt,d,t,blit){reset();hand.setPull(1,1);hand.finger[1].knuckle.material.emissiveIntensity=1.6;hand.group.rotation.set(0,0.35,0);const at=V3(0,0.85,0);cam.position.set(0.25,0.85,2.0);cam.lookAt(at);xrender(at);blit();}});
  // P3 t=12: person tugging a finger, medium close
  S.push({at:10,draw(lt,d,t,blit){reset();tug(1);cam.position.set(0.45,1.45,1.9);cam.lookAt(V3(0.1,1.4,-0.6));kitchenRender(cam.position.distanceTo(V3(0.1,1.4,-0.6)));blit();}});
  return {shots:S,cues:[]};
}
