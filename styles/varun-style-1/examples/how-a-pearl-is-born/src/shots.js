// HOW A PEARL IS BORN: the shot list (VarunStyle1 example).
// A shot: { id, at, note, draw(lt, d, t, blit) }: pose the actors, move the camera, E.render(...), blit(), then any 2D overlay.
// Every shot moves the camera. Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as SC from './core/scenes.js';
import { Actor, PovHands } from './core/actor.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t) => 0.3 + 0.7 * Math.abs(Math.sin(t * 12)) * (0.6 + 0.4 * Math.sin(t * 4.7));
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.11 ? 1 : 0);

// the cast (original characters)
const CAST = {
  diver: { outfit: 'diver', top: '#12A4F5', bottom: '#0A2E6E', skin: '#C98E66', hairStyle: 'buzz', hair: '#241812', sleeve: 'long' },
  skipper: { top: '#FF7A1A', bottom: '#233A6B', shoes: '#2B2F3A', skin: '#8F5E40', hair: '#1C1410', hairStyle: 'short', beard: true, hat: 'captain', hatCol: '#F4F7FB', sleeve: 'long', build: 1.08 },
  jeweler: { top: '#E91E7A', bottom: '#1C2433', shoes: '#1C2433', skin: '#F0C09E', hair: '#2B1A14', hairStyle: 'long', sleeve: 'long', build: 0.9, eyes: '#4A7A3A' },
};

export function buildShots(E) {
  const S = [], CUES = [], resets = [], add = (o) => { const f = o.draw; o.draw = (...a) => { resets.forEach((r) => r()); return f(...a); }; S.push(o); return o; }, cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(34), pov = new PovHands({ glove: '#1F5BFF', sleeve: '#FF6A1A' });
  const LOOKS = {
    sea: { bloom: 0.25, bloomThreshold: 1.0, aperture: 0.0012, maxblur: 0.008, exposure: 1.0, sat: 1.3, vignette: 0.22 },
    deep: { bloom: 0.28, bloomThreshold: 1.05, aperture: 0.0012, maxblur: 0.008, exposure: 1.0, sat: 1.3, vignette: 0.3, warm: -0.01 },
    shop: { bloom: 0.35, bloomThreshold: 1.0, aperture: 0.0018, maxblur: 0.009, exposure: 1.05, sat: 1.25, vignette: 0.3, warm: 0.03 },
  };
  /** move the camera from→to (lookAt at→at2) by k, update the scene's clock, render with depth of field */
  const shoot = (sc, from, to, at, at2, k, look, t, { fov = 34, focus, hands = false } = {}) => {
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); pov.group.visible = hands; if (hands) pov.attach(sc.scene, cam);
    sc.update(t);
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt);
    E.render(sc.scene, cam, { ...look, t, focus: focus ?? cam.position.distanceTo(tgt) });
  };

  // ── worlds ───────────────────────────────────────────────────────────
  const H = SC.harbor(E), B = SC.seabed(E), SH = SC.shop(E);
  const skipper = new Actor(CAST.skipper); skipper.at(0.5, 0.67, -4.2).turn(-150); H.scene.add(skipper.group);
  const pearl0 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 64, 48), SC.pearlMat()); pearl0.castShadow = true; H.scene.add(pearl0);
  const farmOy = SC.oyster(0.9); farmOy.position.set(1.0, 0.67 + 0.56 + 0.5, -1.2); farmOy.rotation.y = -0.3; H.scene.add(farmOy);   // on the crate stack
  farmOy.position.set(-0.3, 0.67 + 0.05, -1.5); farmOy.userData.open(1);
  const farmBead = new THREE.Mesh(new THREE.SphereGeometry(0.03, 32, 24), SC.pearlMat()); H.scene.add(farmBead);
  const diver = new Actor(CAST.diver); B.scene.add(diver.group);
  const diver2 = new Actor({ ...CAST.diver, top: '#FF5A1F', skin: '#E0A982' }); B.scene.add(diver2.group);
  const grain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.03, 0), new THREE.MeshStandardMaterial({ color: '#D9C58E', roughness: 0.9 })); B.scene.add(grain);
  const row = []; for (let i = 0; i < 6; i++) { const o = SC.oyster(0.8); o.position.set(-3.4 + i * 1.5, 0.22, 2.6 - (i % 2) * 0.5); o.rotation.y = 0.5 - i * 0.3; o.userData.open(0.5); o.userData.pearl(0.2 + (i % 3) * 0.1); B.scene.add(o); row.push(o); }
  const jeweler = new Actor(CAST.jeweler); jeweler.at(1.15, 0, -0.55).turn(-28); SH.scene.add(jeweler.group);

  resets.push(() => { [skipper, diver, diver2].forEach((a) => (a.group.visible = false)); row.forEach((o) => (o.visible = false)); [grain, farmBead, farmOy, pearl0].forEach((o) => (o.visible = false)); });
  // underwater helpers: the hero oyster (opens, grows its pearl) + a swimming diver
  const swim = (a, t, x, y, z, yaw, o = {}) => { a.at(x, y, z + Math.sin(t * 0.8) * 0.15).turn(yaw); a.group.rotation.x = 0; a.set({ legs: 'swim', phase: t * 5, armL: [40, 10, 10], armR: [40, 10, 10], bob: 0.93, lean: -10, blink: blink(t), look: [0, 0], ...o }); };
  const hero = B.oyster;

  // ── 00 · "A pearl is what happens when an oyster has a really bad day": the hero pearl in the sun ──
  { const st = 0;
    add({ id: 'S00', at: st, note: 'hero pearl turning in the sun over the glittering sea, dock behind', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); pearl0.visible = true; pearl0.position.set(0.05, 1.5 + Math.sin(t * 1.4) * 0.02, 0.6); pearl0.rotation.y = t * 0.6; pearl0.rotation.x = 0.3; farmOy.visible = false; farmBead.visible = false; skipper.group.visible = false;
      shoot(H, V3(-0.5, 1.3, 3.3), V3(-0.1, 1.5, 2.0), V3(0.05, 1.5, 0.6), V3(0.05, 1.5, 0.6), k, LOOKS.sea, t, { fov: 30, focus: 2.2 }); blit();
    } });
    cue(0.04, 'whoosh', { gain: 0.7 }); cue(Wd('pearl', 0), 'sparkle', { gain: 0.8 }); cue(Wd('bad', 0), 'thud', { gain: 0.5 }); }

  // ── 01 · "one tiny intruder, like a grain of sand": glide over the seabed toward the oyster, a diver passes ──
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'low glide over rippled sand to the oyster; diver swims past; sand grain drifts', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hero.userData.open(0.45); hero.userData.pearl(0); diver.group.visible = true; diver2.group.visible = false; swim(diver, t, lerp(-5.5, 2.5, k), 2.1, -4.2, 90);
      grain.position.set(lerp(1.6, 0.9, k), lerp(1.4, 1.0, k) + Math.sin(t * 3) * 0.03, 1.2); grain.rotation.set(t, t * 1.3, 0); grain.visible = true; row.forEach((o) => (o.visible = false));
      shoot(B, V3(-2.0, 0.55, 5.2), V3(-0.2, 0.7, 3.1), V3(0.3, 0.45, 0.2), V3(0.1, 0.5, 0.2), k, LOOKS.deep, t, { fov: 36 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'bubbles', { dur: 2.5, gain: 0.5 }); cue(Wd('grain', 1), 'pop', { gain: 0.6 }); }

  // ── 02 · "that slips inside the shell": the grain falls into the open oyster ──
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'macro push-in: the grain sinks into the open shell', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), f = seg(lt, 0.15, d * 0.8); hero.userData.open(lerp(0.5, 0.8, eo(seg(lt, 0, 0.4)))); hero.userData.pearl(0); diver.group.visible = false; row.forEach((o) => (o.visible = false));
      grain.visible = true; grain.position.set(lerp(0.3, 0.0, f), lerp(0.95, 0.4, eio(f)), lerp(0.7, 0.02, f)); grain.rotation.set(t * 3, t * 2, 0);
      shoot(B, V3(1.9, 0.85, 2.5), V3(1.0, 0.55, 1.5), V3(0, 0.38, 0.1), V3(0, 0.3, 0.05), k, LOOKS.deep, t, { fov: 34 }); blit();
    } });
    cue(Wd('slips', 2), 'slide', { gain: 0.6 }); cue(Wd('shell', 2), 'plop', { gain: 0.7 }); }

  // ── 03 · "The oyster usually can't get rid of it": the shell clamps, camera circles ──
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'oyster clamps shut and strains; camera circles; diver watches from behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hero.userData.open(0.25 + 0.25 * Math.sin(lt * 7) * Math.exp(-lt * 0.8)); hero.userData.pearl(0); row.forEach((o) => (o.visible = false)); grain.visible = false;
      diver2.group.visible = true; diver.group.visible = false; swim(diver2, t, 3.2, 1.9, -2.0, 200, { armL: [10, 70, 20], armR: [30, 20, 30] });
      const a = lerp(-0.7, 0.45, k); shoot(B, V3(Math.sin(a) * 2.5, 0.95, Math.cos(a) * 2.5), V3(Math.sin(a + 0.2) * 2.0, 0.8, Math.cos(a + 0.2) * 2.0), V3(0, 0.38, 0), V3(0, 0.32, 0), 0.5, LOOKS.deep, t, { fov: 38 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('rid', 3), 'thud', { gain: 0.45 }); }

  // ── 04 · "so it does something incredible": the first shimmer ──
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'shafts of light; a first nacre shimmer wakes inside the shell', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hero.userData.open(0.65); hero.userData.pearl(0.06 + 0.06 * eo(seg(lt, 0.4, d))); diver2.group.visible = false; row.forEach((o) => (o.visible = false));
      shoot(B, V3(-1.3, 0.8, 2.3), V3(-0.6, 1.4, 2.0), V3(0, 0.35, 0.05), V3(0, 0.55, 0.05), k, LOOKS.deep, t, { fov: 32 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('incredible', 4), 'sparkle', { gain: 0.8 }); }

  // ── 05 · "It wraps the intruder in a shiny coat called nacre": extreme macro, the pearl grows ──
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'extreme macro on the pearl as nacre layers wrap it', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hero.userData.open(0.8); hero.userData.pearl(lerp(0.12, 0.42, eio(seg(lt, 0.2, d)))); diver2.group.visible = false;
      shoot(B, V3(0.8, 0.7, 0.9), V3(0.35, 0.5, 0.5), V3(0, 0.3, 0.05), V3(0, 0.28, 0.05), k, LOOKS.deep, t, { fov: 30, focus: 0.5 }); blit();
    } });
    cue(st, 'slide', { gain: 0.5 }); cue(Wd('nacre', 5), 'ding', { gain: 0.6 }); }

  // ── 06 · "layer after layer, year after year": time-lapse, light cycles, kelp races ──
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'time-lapse: pearl swells while the light cycles day/night; orbiting camera', draw(lt, d, t, blit) {
      const k = clamp(lt / d), cyc = 0.55 + 0.45 * Math.sin(lt * 5.5), a = lerp(-0.9, 0.9, eio(k));
      hero.userData.open(0.85); hero.userData.pearl(lerp(0.42, 0.78, eio(k))); B.sun.key.intensity = 1.2 + 3.2 * cyc; B.sun.group.visible = true;
      shoot(B, V3(Math.sin(a) * 2.2, 0.8, Math.cos(a) * 2.2), V3(Math.sin(a) * 2.0, 0.82, Math.cos(a) * 2.0), V3(0, 0.34, 0.05), null, 0, { ...LOOKS.deep, exposure: 0.75 + 0.5 * cyc }, t * 3.2, { fov: 34 }); blit(); B.sun.key.intensity = 3.0;
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 4; i++) cue(Wd('layer', 6) + i * 0.38, 'tock', { gain: 0.5 }); }

  // ── 07 · "until that annoying speck becomes a glowing pearl": the full pearl glows ──
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'the finished pearl glows in the open shell, rays and fish behind', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hero.userData.open(1); hero.userData.pearl(lerp(0.8, 1, eo(seg(lt, 0, 0.8)))); B.sun.key.intensity = 3.0;
      shoot(B, V3(0.8, 1.0, 3.2), V3(0.3, 0.8, 2.0), V3(0, 0.4, 0.05), V3(0, 0.38, 0.05), k, { ...LOOKS.deep, bloom: 0.35, bloomThreshold: 1.0 }, t, { fov: 32 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('glowing', 7), 'sparkle', { gain: 1.0 }); cue(Wd('pearl', 7), 'ding', { gain: 0.8 }); }

  // ── 08 · "Today, most pearls are farmed": back up in the sun, the skipper on his dock ──
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'crane-down over the dock: skipper waves, boat and pines behind', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); pearl0.visible = false; skipper.group.visible = true; farmOy.visible = true; farmBead.visible = false;
      skipper.at(0.3, 0.67, -3.6).turn(-168); skipper.set({ mood: lt > 0.5 ? 'happy' : 'proud', talk: talk(t) * 0.0, armL: [20, 20, 10], armR: [150, 25, 25 + Math.sin(t * 7) * 18], blink: blink(t, 1.1), look: [0, 0] }); skipper.lookAt(cam.position);
      shoot(H, V3(3.4, 3.8, 5.2), V3(2.0, 1.75, 2.0), V3(0, 1.1, -3.5), V3(0, 1.35, -3.6), k, LOOKS.sea, t, { fov: 38 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('farmed', 8), 'pop', { gain: 0.6 }); }

  // ── 09 · "where people plant the speck on purpose": POV gloved hands set a bead in an oyster ──
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'POV: blue gloved hands place a pearl bead inside an open oyster on the dock', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), f = eio(seg(lt, 0.2, d * 0.85)); skipper.group.visible = false; pearl0.visible = false; farmOy.visible = true; farmOy.userData.open(1); farmOy.userData.pearl(0); farmOy.visible = true; farmOy.position.set(0, 0.74, -1.5);
      farmBead.visible = true; farmBead.position.set(lerp(0.12, 0.0, f), lerp(1.12, 0.84, f), lerp(-1.15, -1.5, f));
      pov.set({ l: { x: -0.2, y: -0.3, z: -0.6, rx: 70, curl: 0.35 }, r: { x: lerp(0.12, 0.02, f), y: lerp(-0.12, -0.2, f), z: lerp(-0.7, -0.78, f), rx: lerp(76, 98, f), curl: 0.8 } });
      shoot(H, V3(0.1, 1.62, 0.2), V3(0.05, 1.5, -0.2), V3(0, 0.76, -1.5), V3(0, 0.75, -1.5), k, { ...LOOKS.sea, aperture: 0.0025 }, t, { fov: 46, hands: true, focus: 1.9 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('plant', 9), 'plop', { gain: 0.8 }); }

  // ── 10 · "but the oyster still does every bit of the work": a farm row, diver gives a thumbs-up ──
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'wide: a farm row of oysters each growing a pearl; diver thumbs-up', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); farmBead.visible = false; row.forEach((o, i) => { o.visible = true; o.userData.open(0.55 + 0.2 * Math.sin(t * 1.6 + i)); o.userData.pearl(0.35 + (i % 3) * 0.18); });
      hero.userData.open(1); hero.userData.pearl(1); diver.group.visible = true; diver2.group.visible = false;
      swim(diver, t, 0.6, 1.3, 1.2, 205, { legs: 'swim', armR: [150, 20, 15], handR: 0.9, armL: [30, 20, 15], mood: 'happy' }); diver.lookAt(cam.position);
      shoot(B, V3(-4.4, 1.0, 5.6), V3(-1.2, 1.4, 5.0), V3(0, 0.6, 1.4), V3(-0.6, 0.9, 1.2), k, LOOKS.deep, t, { fov: 44 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('work', 10), 'ding', { gain: 0.6 }); }

  // ── 11 · "every pearl is a scar that turned into treasure": the jeweller holds up a pearl necklace, slow push, fade out ──
  const held = SC.necklace(34, 0.3); held.scale.setScalar(0.8); held.position.set(0, 1.04, 0.52); jeweler.group.add(held);
  { const st = cut(11);
    add({ id: 'S11', at: st, note: "jeweller's shop: she holds up the pearl necklace; slow push-in, pearls glint", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); jeweler.at(0, 0, -0.4).turn(6); held.rotation.y = Math.sin(t * 0.8) * 0.08;
      jeweler.set({ mood: lt > 1.4 ? 'proud' : 'happy', talk: talk(t) * (lt < 1.8 ? 1 : 0), armL: [45, 70, 10], armR: [45, 70, 10], handL: 0.5, handR: 0.5, blink: blink(t, 0.4) }); jeweler.lookAt(cam.position);
      shoot(SH, V3(0.6, 1.62, 3.2), V3(0.15, 1.42, 1.7), V3(0, 1.38, 0.2), V3(0, 1.32, 0.3), k, LOOKS.shop, t, { fov: 32 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('treasure', 11), 'sparkle', { gain: 1.0 }); cue(Wd('treasure', 11) + 0.1, 'ding', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
