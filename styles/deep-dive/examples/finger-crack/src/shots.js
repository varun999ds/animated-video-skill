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

  // 1 · HOOK: the person tugs a finger, camera pushes in slowly
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'kitchen medium shot: person pulls a finger, push-in', draw(lt, d, t, blit) {
      reset(); tug(Math.max(0, Math.sin(lt * 5)) * seg(lt, 0.8, 1.4)); const k = eio(lt / d);
      cam.position.copy(lerpV(V3(0.6, 1.5, 2.5), V3(0.35, 1.45, 1.9), k)); cam.lookAt(BODY); kitchenRender(cam.position.distanceTo(BODY)); blit();
    } });
    cue(st + 1.9, 'pop', { gain: 0.8 }); }

  // 2 · "It isn't a bone snapping": same kitchen, side orbit
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'kitchen orbit, NOT A BONE? pill', draw(lt, d, t, blit) {
      reset(); tug(0.5 + 0.5 * Math.sin(lt * 4)); const a = lerp(0.8, 0.3, eio(lt / d));
      cam.position.set(0.1 + Math.sin(a) * 2.4, 1.5, -0.6 + Math.cos(a) * 2.4); cam.lookAt(BODY); kitchenRender(2.4); blit();
      pill('NOT A BONE?', 540, 1150, eob(seg(lt, 0.3, 0.6)), '#FFD43B', 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st, 'whoosh'); cue(Wd('bone', 1), 'slam', { gain: 0.5 }); }

  // 3 · knuckle = joint in a capsule (x-ray hand)
  { const st = cut(2), kn = Wd('knuckle', 2) - st, jn = Wd('joint', 2) - st, cp = Wd('capsule', 2) - st;
    add({ id: 'S03', at: st, note: 'x-ray hand, push-in, labels KNUCKLE / JOINT / CAPSULE', draw(lt, d, t, blit) {
      reset(); hand.group.rotation.set(0, Math.sin(lt * 0.8) * 0.25, 0); const at = V3(0, 0.95, 0);
      cam.position.copy(lerpV(V3(0.3, 0.9, 2.8), V3(0.1, 0.95, 1.7), eio(lt / d))); cam.lookAt(at); xrender(at); blit();
      const kp = hand.finger[1].knuckle.getWorldPosition(new THREE.Vector3()); const [lx, ly] = screen(kp, cam);
      label('KNUCKLE', 250, 470, lx, ly, eob(seg(lt, kn, kn + 0.3))); label('JOINT', 800, 340, lx + 8, ly, eob(seg(lt, jn, jn + 0.3)));
      pill('SEALED CAPSULE', 540, 1200, eob(seg(lt, cp, cp + 0.3)), '#7FDDF2');
    } });
    cue(st, 'whoosh'); cue(st + kn, 'pop', { gain: 0.5 }); cue(st + cp, 'sparkle', { gain: 0.5 }); }

  // 4 · macro: bones + synovial fluid
  { const st = cut(3), sy = Wd('synovial', 3) - st;
    add({ id: 'S04', at: st, note: 'macro joint: bone ends, amber fluid between them', draw(lt, d, t, blit) {
      J.update(t, { gap: 0.07, fluid: eio(seg(lt, 0, 0.8)) }); const at = V3(0, 0, 0);
      cam.position.copy(lerpV(V3(0.6, 0.2, 3.4), V3(-0.2, 0.1, 2.8), eio(lt / d))); cam.lookAt(at); jrender(at); blit();
      label('SYNOVIAL FLUID', 540, 330, ...screen(V3(0.0, 0.0, 0.1), cam), eob(seg(lt, sy, sy + 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + sy, 'slide', { dur: 1.0, gain: 0.5 }); }

  // 5 · pull: bones separate, pressure drops
  { const st = cut(4), pl = Wd('pull', 4) - st, dr = Wd('drops', 4) - st;
    add({ id: 'S05', at: st, note: 'macro joint: bones pull apart, pressure gauge falls', draw(lt, d, t, blit) {
      const k = eio(seg(lt, pl, pl + 1.4)); J.update(t, { gap: lerp(0.07, 0.3, k), fluid: 1 }); const at = V3(0, 0, 0);
      cam.position.copy(lerpV(V3(-0.4, 0.15, 3.0), V3(0.3, 0.0, 3.1), eio(lt / d))); cam.lookAt(at); jrender(at); blit();
      const a = eob(seg(lt, 0.15, 0.45)), p = 1 - 0.85 * k; if (a > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = 'rgba(12,14,20,0.82)'; ctx.beginPath(); ctx.roundRect(120, 270, 840, 150, 40); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 46px Inter'; ctx.textAlign = 'left'; ctx.fillText('PRESSURE', 160, 330); const g = ctx.createLinearGradient(160, 0, 920, 0); g.addColorStop(0, '#FF5A5A'); g.addColorStop(1, '#7CF29A'); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(160, 355, 760, 34, 17); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(160, 355, Math.max(34, 760 * p), 34, 17); ctx.fill(); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + pl, 'slide', { dur: 1.4, gain: 0.55 }); }

  // 6 · bubble forms: POP
  { const st = cut(5), bb = Wd('bubble', 5) - st, pp = Wd('pop', 5) - st;
    add({ id: 'S06', at: st, note: 'macro joint: a gas bubble blooms in the gap, flash, POP!', draw(lt, d, t, blit) {
      const k = eo(seg(lt, bb - 0.05, bb + 0.45)), fl = Math.max(0, 1 - (lt - (bb + 0.05)) / 0.6) * (lt > bb ? 1 : 0); J.update(t, { gap: 0.3, bubble: k, flash: fl, fluid: 1 - 0.3 * k }); const at = V3(0, 0, 0);
      cam.position.copy(lerpV(V3(0.2, 0.0, 3.1), V3(0.0, 0.0, 2.5), eio(lt / d))); cam.lookAt(at); jrender(at, { bloom: 0.6 + 0.9 * fl }); blit();
      ctx.save(); ctx.globalAlpha = 0.5 * fl; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      label('GAS BUBBLE', 540, 330, ...screen(V3(0, -0.11, 0.05), cam), eob(seg(lt, bb + 0.2, bb + 0.5)));
      pill('POP!', 540, 1180, eob(seg(lt, pp, pp + 0.25)) * (1 + 0.08 * Math.sin(lt * 12)), '#FFD43B', 'rgba(12,14,20,0.82)', 110);
    } });
    cue(st, 'whoosh'); cue(st + bb + 0.05, 'pop', { gain: 1.0 }); cue(st + bb + 0.05, 'slam', { gain: 0.5 }); }

  // 7 · real-time MRI (2015)
  { const st = cut(6), mr = Wd('caught', 6) - st;
    add({ id: 'S07', at: st, note: 'x-ray hand with an MRI scanline sweep, UNDER 0.31 SECONDS', draw(lt, d, t, blit) {
      reset(); hand.setPull(1, 0.5 + 0.5 * Math.sin(lt * 6)); hand.finger[1].knuckle.material.emissiveIntensity = 0.3 + 1.2 * Math.max(0, Math.sin(lt * 6)); hand.group.rotation.set(0, lerp(0.5, -0.2, eio(lt / d)), 0); const at = V3(0, 0.85, 0);
      cam.position.copy(lerpV(V3(0.2, 0.9, 2.6), V3(-0.1, 0.8, 1.8), eio(lt / d))); cam.lookAt(at); xrender(at); blit();
      const a = eob(seg(lt, 0.1, 0.4)); if (a > 0) { ctx.save(); ctx.globalAlpha = a; const y = 380 + ((lt * 520) % 760); const g = ctx.createLinearGradient(0, y - 40, 0, y + 40); g.addColorStop(0, 'rgba(127,221,242,0)'); g.addColorStop(0.5, 'rgba(160,240,255,0.85)'); g.addColorStop(1, 'rgba(127,221,242,0)'); ctx.fillStyle = g; ctx.fillRect(60, y - 40, 960, 80); ctx.strokeStyle = 'rgba(127,221,242,0.9)'; ctx.lineWidth = 5; ctx.strokeRect(60, 300, 960, 900); ctx.restore(); }
      pill('REAL-TIME MRI · 2015', 540, 1250, eob(seg(lt, mr, mr + 0.3)), '#7FDDF2', 'rgba(12,14,20,0.82)', 54);
      pill('UNDER 0.31 SECONDS', 540, 250, eob(seg(lt, mr + 0.9, mr + 1.2)), '#FFD43B', 'rgba(12,14,20,0.82)', 54);
    } });
    cue(st, 'whoosh'); cue(st + mr, 'sparkle', { gain: 0.5 }); }

  // 8 · the bubble lingers ~20 minutes
  { const st = cut(7), li = Wd('lingers', 7) - st, tw = Wd('twenty', 7) - st;
    add({ id: 'S08', at: st, note: 'macro joint: bubble lingers, 20-minute timer', draw(lt, d, t, blit) {
      const k = 1 - 0.25 * eio(seg(lt, 0.5, d)); J.update(t, { gap: 0.3, bubble: k, fluid: 0.7 }); const at = V3(0, 0, 0);
      cam.position.copy(lerpV(V3(-0.3, 0.0, 2.6), V3(0.1, 0.05, 3.0), eio(lt / d))); cam.lookAt(at); jrender(at); blit();
      const n = Math.round(20 * 60 * (1 - eo(seg(lt, tw, d)))), tm = `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
      pill(tm, 540, 330, eob(seg(lt, li, li + 0.3)), '#FFD43B', 'rgba(12,14,20,0.82)', 96); pill("CAN'T CRACK AGAIN YET", 540, 1180, eob(seg(lt, li + 0.3, li + 0.6)), '#FF8A8A', 'rgba(12,14,20,0.82)', 50);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'sparkle', { gain: 0.6 }); }

  // 9 · no long-term harm shown (kitchen)
  { const st = cut(8), hm = Wd('long', 8) - st;
    add({ id: 'S09', at: st, note: 'kitchen: relaxed person, green pill', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-1, 0, 0], lid: 0.05, look: [0, 0], shL: [4, 0, 8], shR: [4, 0, 8] }); const k = eio(lt / d);
      cam.position.copy(lerpV(V3(-0.5, 1.55, 2.2), V3(-0.2, 1.5, 1.6), k)); cam.lookAt(BODY); kitchenRender(cam.position.distanceTo(BODY)); blit();
      pill('NO LONG-TERM HARM SHOWN', 540, 1180, eob(seg(lt, hm - 0.1, hm + 0.3)), '#7CF29A', 'rgba(12,14,20,0.82)', 50);
    } });
    cue(st, 'whoosh'); cue(st + hm, 'sparkle', { gain: 0.5 }); }

  // 10 · just a bubble (x-ray hand pull-back)
  { const st = cut(9), bb = Wd('bubble', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray hand pull-back, JUST A BUBBLE', draw(lt, d, t, blit) {
      reset(); hand.group.rotation.set(0, lerp(-0.3, 0.3, eio(lt / d)), 0); const at = V3(0, 0.9, 0);
      cam.position.copy(lerpV(V3(0.0, 0.9, 1.8), V3(0.2, 0.95, 3.1), eio(lt / d))); cam.lookAt(at); xrender(at); blit();
      pill('JUST A BUBBLE', 540, 1180, eob(seg(lt, bb - 0.1, bb + 0.3)), '#FFD43B', 'rgba(12,14,20,0.82)', 84);
    } });
    cue(st, 'whoosh'); cue(st + bb, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
