// HOW RAINBOWS FORM: the shot list (VarunStyle1). Lab shots show one giant raindrop with REAL refraction paths;
// harbor shots show the rainbow, rain and people on the dock. Every shot moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as SC from './core/scenes.js';
import { Actor } from './core/actor.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.11 ? 1 : 0);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(34);
  const LOOKS = {
    sky: { bloom: 0.3, bloomThreshold: 0.95, aperture: 0.0008, maxblur: 0.006, sat: 1.3, vignette: 0.22, exposure: 1.0 },
    lab: { bloom: 0.55, bloomThreshold: 0.85, aperture: 0, sat: 1.3, vignette: 0.35, exposure: 1.0 },
  };
  const shoot = (sc, from, to, at, at2, k, look, t, { fov = 34, focus } = {}) => {
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); sc.update(t);
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt);
    E.render(sc.scene, cam, { ...look, t, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  /** a small rounded label drawn over the frame at a 3D point (the screenshot-style pill) */
  const pill = (world, text, col = '#FFFFFF', dx = 0, dy = 0, a = 1) => {
    if (a <= 0) return; const p = world.clone().project(cam); let x = (p.x * 0.5 + 0.5) * 1080 + dx; const y = (-p.y * 0.5 + 0.5) * 1920 + dy;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 40px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.letterSpacing = '1px';
    const w = ctx.measureText(text).width + 70; x = Math.max(32, Math.min(1080 - w - 16, x)); ctx.fillStyle = 'rgba(8,14,34,0.72)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 34, w, 68, 20); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 14, y, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, x + 38, y + 2); ctx.restore();
  };

  // ── worlds ───────────────────────────────────────────────────────────
  const H = SC.harbor(E, { storm: true, sun: [0.25, 0.32, 0.9] });
  const RB = SC.rainbow({ r: 52, w: 9 }); RB.position.set(0, 0, -110); H.scene.add(RB);
  const RB2 = SC.rainbow({ r: 49, w: 6 }); RB2.position.set(7, 0, -110); H.scene.add(RB2); RB2.material.uniforms.uA.value = 0;
  const rainH = SC.rain(900, { origin: [0, 0, -4], area: [44, 18, 44], op: 0.3 }); H.scene.add(rainH);
  const LAB = SC.dropLab(E); LAB.drop.rotation.z = -Math.PI / 2; LAB.drop.scale.setScalar(0.5);
  const skipper = new Actor({ top: '#FF7A1A', bottom: '#233A6B', shoes: '#2B2F3A', skin: '#8F5E40', hair: '#1C1410', hairStyle: 'short', beard: true, hat: 'captain', hatCol: '#F4F7FB', sleeve: 'long', build: 1.08 });
  const jeweler = new Actor({ top: '#E91E7A', bottom: '#1C2433', shoes: '#1C2433', skin: '#F0C09E', hair: '#2B1A14', hairStyle: 'long', sleeve: 'long', build: 0.9 });
  skipper.at(-0.55, 0.67, 0.4).turn(180); jeweler.at(0.55, 0.67, 0.5).turn(180); H.scene.add(skipper.group, jeweler.group);
  const harborT = (t) => rainH.userData.update(t);
  const arcPos = (ang, r = 52) => V3(Math.cos(ang) * r, Math.sin(ang) * r, -110);
  const people = (t, up = 150, pointR = 0) => {
    skipper.set({ mood: 'wonder', armR: [up, 20, 20], armL: [10, 20, 10], handR: 0.2, blink: blink(t), headPitch: -25 });
    jeweler.set({ mood: 'happy', armR: [pointR, 15, 20], armL: [10, 15, 10], blink: blink(t, 1.2), headPitch: -25 });
  };
  const rb = (reveal = 1.06, below = 0, test = true, a2 = 0) => { RB.material.uniforms.uReveal.value = reveal; RB.material.uniforms.uBelow.value = below; RB.material.depthTest = test; RB2.material.uniforms.uA.value = a2; };

  // ── 00 · "Rainbows aren't objects in the sky": the arc paints itself over the harbor ──
  { const st = 0;
    add({ id: 'S00', at: st, note: 'rain over the harbor; a vivid rainbow sweeps on across the sea; slow push toward it', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); harborT(t); rb(eio(clamp(lt / (d * 0.8))) * 1.06);
      skipper.group.visible = false; jeweler.group.visible = false;
      shoot(H, V3(0, 1.5, 7.5), V3(0, 2.4, 3.0), V3(0, 22, -110), V3(0, 26, -110), k, LOOKS.sky, t, { fov: 56, focus: 60 }); blit();
    } });
    cue(0.04, 'whoosh', { gain: 0.7 }); cue(Wd('light', 0), 'sparkle', { gain: 0.9 }); }

  // ── 01 · "sunlight, which looks white, slams into a raindrop": the white beam hits the drop ──
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'giant glass raindrop on a dark stage; a white sunbeam travels in and hits it', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); LAB.reveal(lerp(0, 1, eio(seg(lt, 0.15, d * 0.8)))); LAB.drop.position.y = Math.sin(t * 1.2) * 0.02;
      shoot(LAB, V3(0.3, 0.9, 7.2), V3(0.1, 0.7, 5.6), V3(0, 0.5, 0), V3(0, 0.3, 0), k, LOOKS.lab, t, { fov: 34 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('slams', 1), 'thud', { gain: 0.6 }); }

  // ── 02 · "white light is secretly every color": the full spectrum bursts out ──
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'the drop lights up: every colour fans out of the white beam', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); LAB.reveal(lerp(2.0, 4, eio(seg(lt, 0.1, d * 0.7)))); LAB.drop.position.y = 0;
      shoot(LAB, V3(-0.8, 0.2, 6.8), V3(0.6, 0.0, 6.0), V3(0, 0.4, 0), V3(0, 0.6, 0), k, { ...LOOKS.lab, bloom: 0.75 }, t, { fov: 34 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('every', 2), 'sparkle', { gain: 1.0 }); }

  // ── 03 · "As it enters the drop, it bends": camera pushes in on the entry point ──
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'push-in on the entry point: the beam bends and the colours part inside the drop', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); LAB.reveal(lerp(0.9, 2.0, eio(seg(lt, 0, d * 0.75)))); const p1 = LAB.drop.localToWorld(LAB.points[3].P1.clone());
      shoot(LAB, V3(1.3, 1.5, 5.2), V3(0.9, 1.0, 3.4), p1.clone().add(V3(0, 0.1, 0)), V3(0, 0.1, 0), k, LOOKS.lab, t, { fov: 34 }); blit();
      pill(p1, 'ENTERS + BENDS', '#9FD8FF', 40, -90, seg(lt, 0.4, 0.7));
    } });
    cue(st, 'slide', { gain: 0.5 }); cue(Wd('bends', 3), 'ding', { gain: 0.6 }); }

  // ── 04 · "Then it bounces off the back of the drop": camera swings round to the back wall ──
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'camera orbits to the back of the drop where the rays reflect', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); LAB.reveal(lerp(2, 3, eio(seg(lt, 0, d * 0.8)))); const p2 = LAB.drop.localToWorld(LAB.points[3].P2.clone());
      shoot(LAB, V3(-1.4, -1.0, 5.0), V3(0.4, -1.1, 4.2), p2, V3(0, -0.2, 0), k, LOOKS.lab, t, { fov: 34 }); blit();
      pill(p2, 'BOUNCES OFF THE BACK', '#FFD76A', 40, 70, seg(lt, 0.3, 0.6));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('bounces', 4), 'pop', { gain: 0.7 }); }

  // ── 05 · "bends again on the way out, fanning into a rainbow": pull back to the fan ──
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'the exit fan spreads into the full spectrum; camera pulls back', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); LAB.reveal(lerp(3, 4, eio(seg(lt, 0.1, d * 0.6)))); const c = LAB.tip(3, 1.0);
      shoot(LAB, V3(0.4, -0.8, 4.4), V3(0.1, 0.4, 8.2), c, V3(0, 0.3, 0), k, { ...LOOKS.lab, bloom: 0.7 }, t, { fov: 34 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('rainbow', 5), 'sparkle', { gain: 1.0 }); }

  // ── 06 · "Red leaves at about forty two degrees, violet a little lower": the fan, labelled ──
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'close on the exit fan: red at the top, violet below, with labels', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); LAB.reveal(4);
      shoot(LAB, V3(-0.3, 0.9, 6.6), V3(0.1, 0.9, 5.4), V3(0, 1.0, 0), V3(0, 1.0, 0), k, { ...LOOKS.lab, bloom: 0.6 }, t, { fov: 34 }); blit();
      pill(LAB.tip(0, 2.3), 'RED ≈ 42°', '#FF4B4B', 24, -20, seg(lt, Wd('red', 6) - st, Wd('red', 6) - st + 0.3));
      pill(LAB.tip(6, 2.3), 'VIOLET ≈ 40°', '#B06BFF', 24, 20, seg(lt, Wd('violet', 6) - st, Wd('violet', 6) - st + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('red', 6), 'ding', { gain: 0.6 }); cue(Wd('violet', 6), 'ding', { gain: 0.5 }); }

  // ── 07 · "red on the outside, violet on the inside": back to the harbor, looking up at the arc ──
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'from behind two people on the dock: look up the arc; red outside, violet inside', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); harborT(t); rb();
      skipper.group.visible = true; jeweler.group.visible = true; people(t, 150, 140);
      shoot(H, V3(0.2, 1.7, 3.2), V3(0.0, 2.2, 2.4), V3(-8, 16, -110), V3(0, 44, -110), k, LOOKS.sky, t, { fov: 52, focus: 40 }); blit();
      pill(arcPos(Math.PI * 0.5, 56.4), 'RED = OUTSIDE', '#FF4B4B', -150, -20, seg(lt, Wd('red', 7) - st, Wd('red', 7) - st + 0.3));
      pill(arcPos(Math.PI * 0.5, 47.6), 'VIOLET = INSIDE', '#B06BFF', -170, 60, seg(lt, Wd('violet', 7) - st, Wd('violet', 7) - st + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('red', 7), 'ding', { gain: 0.5 }); cue(Wd('violet', 7), 'ding', { gain: 0.5 }); }

  // ── 08 · "Millions of drops do this at once, but only if the sun is behind you" ──
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'wide: heavy rain shimmer, rainbow ahead; "SUN BEHIND YOU" tag', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); harborT(t); rb();
      skipper.group.visible = true; jeweler.group.visible = true; people(t, 20, 20);
      shoot(H, V3(-3.5, 2.2, 6.0), V3(3.2, 3.4, 5.0), V3(0, 18, -110), V3(0, 24, -110), k, LOOKS.sky, t, { fov: 58, focus: 50 }); blit();
      const a = seg(lt, Wd('behind', 8) - st, Wd('behind', 8) - st + 0.35); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,34,0.72)'; ctx.beginPath(); ctx.roundRect(250, 1560, 580, 84, 26); ctx.fill();
      ctx.fillStyle = '#FFD21F'; ctx.beginPath(); ctx.arc(318, 1602, 20, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFD21F'; ctx.lineWidth = 5; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(318 + Math.cos(an) * 27, 1602 + Math.sin(an) * 27); ctx.lineTo(318 + Math.cos(an) * 37, 1602 + Math.sin(an) * 37); ctx.stroke(); }
      ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('SUN BEHIND YOU', 372, 1604); ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('behind', 8), 'pop', { gain: 0.7 }); }

  // ── 09 · "it's really a full circle, the ground just gets in the way": crane up, the lower half appears ──
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'crane up over the sea; the hidden lower half of the rainbow draws in to a full circle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); harborT(t); rb(1.06, eio(seg(lt, Wd('circle', 9) - st - 0.1, Wd('circle', 9) - st + 0.9)), false);
      skipper.group.visible = false; jeweler.group.visible = false;
      shoot(H, V3(0, 3, 12), V3(0, 34, 40), V3(0, 6, -110), V3(0, -4, -110), k, LOOKS.sky, t, { fov: 62, focus: 90 }); blit();
      pill(V3(0, -18, -110), 'THE GROUND HIDES THE REST', '#FFFFFF', -260, 0, seg(lt, Wd('ground', 9) - st, Wd('ground', 9) - st + 0.4));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('circle', 9), 'sparkle', { gain: 1.0 }); }

  // ── 10 · "no two people ever see the exact same rainbow": two viewers, two slightly different arcs ──
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'two people point at two slightly different rainbows', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); harborT(t); rb(1.06, 0, true, eo(seg(lt, 0.6, 1.4)) * 0.9);
      skipper.group.visible = true; jeweler.group.visible = true; people(t, 140, 140); skipper.set({ mood: 'proud', armR: [140, 15, 40], blink: blink(t), headPitch: -22 });
      shoot(H, V3(0, 1.5, 3.6), V3(0, 1.8, 2.2), V3(0, 22, -110), V3(0, 26, -110), k, LOOKS.sky, t, { fov: 56, focus: 40 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('rainbow', 10), 'sparkle', { gain: 1.0 }); }

  return { shots: S, cues: CUES };
}
