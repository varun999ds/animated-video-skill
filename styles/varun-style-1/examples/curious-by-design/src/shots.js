// THE YODA LABS (channel intro, VarunStyle1): rooftop presenter, sky, neural net, brain, Rome, exploding cube,
// topic carousel, reassembly with POV hands, blueprint bulb, follow button. Every shot moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as SC from './core/scenes.js';
import * as KIT from './core/intro.js';
import { PovHands } from './core/actor.js';
import { RealHost } from './core/realhost.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.11 ? 1 : 0);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36), pov = new PovHands({ glove: '#1F5BFF', sleeve: '#FF6A1A' });
  const LOOKS = {
    roof: { bloom: 0.3, bloomThreshold: 1.1, aperture: 0.0008, maxblur: 0.005, sat: 1.32, vignette: 0.25, exposure: 0.95 },
    sky: { bloom: 0.3, bloomThreshold: 0.95, aperture: 0.0006, maxblur: 0.004, sat: 1.3, vignette: 0.22, exposure: 1.0 },
    studio: { bloom: 0.35, bloomThreshold: 1.15, aperture: 0.0010, maxblur: 0.005, sat: 1.25, vignette: 0.3, exposure: 0.95 },
    rome: { bloom: 0.3, bloomThreshold: 1.1, aperture: 0.0008, maxblur: 0.005, sat: 1.3, vignette: 0.25, exposure: 0.85 },
  };
  const shoot = (sc, from, to, at, at2, k, look, t, { fov = 36, focus, hands = false } = {}) => {
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); pov.group.visible = hands; if (hands) pov.attach(sc.scene, cam);
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt);
    sc.scene.userData.camPos = cam.position; sc.update(t);
    E.render(sc.scene, cam, { ...look, t, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  const wave = (t, a, y, col, wl, amp) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.beginPath(); for (let x = 90; x <= 990; x += 6) { const yy = y + Math.sin(x / wl * 6.283 - t * 6) * amp; x === 90 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); ctx.restore(); };
  const check = (x, y, s, col, a) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.3, y + s * 0.7); ctx.lineTo(x + s, y - s * 0.7); ctx.stroke(); ctx.restore(); };
  const tag = (text, x, y, a, col = '#38E070') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const sc = 0.85 + 0.15 * eob(a); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(10,8,50,0.78)'; ctx.beginPath(); ctx.roundRect(-190, -50, 380, 100, 30); ctx.fill(); ctx.restore(); check(x - 130, y, 22, col, a); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 56px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x - 85, y + 3); ctx.restore(); };

  // ── worlds ───────────────────────────────────────────────────────────
  const R = KIT.roof(E), ST = KIT.studio(E), RO = KIT.rome(E), HB = SC.harbor(E, {});
  const host = new RealHost({ height: 1.68, outfit: { top: '#F3EFE7', bottom: '#1C2231' } });
  host.at(0.5, 0, 0); R.scene.add(host.group);
  const speak = (t) => 0.5 + 0.5 * Math.sin(t * 13);
  const FACE = V3(0.3, 1.6, 4), hostShot = (t, o = {}, look = FACE) => { host.group.visible = true; host.lookAt(look); host.set({ t, talk: speak(t), ...o }); };

  // ── 00 · "Ever wondered how the world actually works?" crane down; a glowing globe rises ──
  { const st = 0;
    add({ id: 'S00', at: st, note: 'rooftop at golden hour: crane down to the host as a globe floats up', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.globe.position.y = lerp(0.9, 3.5, eo(clamp(lt / 1.6))); R.globe.scale.setScalar(lerp(0.4, 1, eo(clamp(lt / 1.6))));
      R.sign.position.set(-0.9, 0, -10); R.sign.scale.setScalar(1.3); R.sign.rotation.y = 0; R.globe.visible = true; R.globe.position.x = 1.35; host.at(0.5, 0, 0); hostShot(t, { armR: [72, 12, 18] }, R.globe.position);
      shoot(R, V3(0.8, 5.2, 7.2), V3(0.3, 1.55, 2.9), V3(0, 1.2, -1), V3(0, 2.2, -2), k, LOOKS.roof, t, { fov: 42, focus: 4 }); blit();
    } });
    cue(0.04, 'whoosh', { gain: 0.7 }); cue(Wd('world', 0), 'sparkle', { gain: 0.9 }); }

  // ── 01a · "Why the sky is blue": bright sky, a short blue wave and a long red wave ──
  { const st = cut(1), tAI = Wd('ai', 1) - 0.08;
    add({ id: 'S01a', at: st, note: 'look up into a brilliant blue sky; blue and red light waves drawn over it', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / (tAI - st))); host.group.visible = false;
      shoot(HB, V3(0, 1.6, 4), V3(1, 2.4, 4), V3(-8, 14, -40), V3(-2, 24, -40), k, LOOKS.sky, t, { fov: 62, focus: 60 }); blit();
      wave(t, eo(seg(lt, 0.15, 0.6)), 560, '#38B6FF', 120, 34); wave(t, eo(seg(lt, Wd('blue', 1) - st - 0.1, Wd('blue', 1) - st + 0.3)), 700, '#FF4B4B', 420, 34);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('blue', 1), 'ding', { gain: 0.7 }); }

  // ── 01b · "how AI actually learns": a glowing neural net wakes up ──
  { const st = Wd('ai', 1) - 0.08;
    add({ id: 'S01b', at: st, note: 'neural net on the glowing stage; nodes light up as it learns', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); ST.show('net'); ST.net.userData.learn = eio(seg(t, Wd('actually', 1) - 0.1, Wd('learns', 1) + 0.2));
      shoot(ST, V3(-1.2, 2.4, 8.2), V3(0.8, 2.5, 5.8), V3(0, 2.3, 0), V3(0, 2.3, 0), k, LOOKS.studio, t, { fov: 40, focus: 6.5 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('learns', 1), 'sparkle', { gain: 1.0 }); }

  // ── 02 · "how your brain stores a memory": brain with sparks, a golden memory forms ──
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'glowing brain, sparks travel and a golden memory orb forms above it', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); ST.show('brain'); ST.brain.userData.mem = eo(seg(t, Wd('stores', 2) - 0.1, Wd('memory', 2) + 0.3));
      shoot(ST, V3(-3.0, 2.6, 5.4), V3(2.6, 2.9, 5.0), V3(0, 2.7, 0), V3(0, 3.0, 0), k, LOOKS.studio, t, { fov: 40, focus: 5.4 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('memory', 2), 'sparkle', { gain: 1.0 }); }

  // ── 03 · "what really happened in ancient Rome?": sunset ruins, a slow glide through the columns ──
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'sunset Roman columns and a colosseum wall; camera glides forward', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); host.group.visible = false;
      shoot(RO, V3(-6, 1.7, 10), V3(0.5, 2.4, 5.5), V3(1, 3.2, -4), V3(2, 3.6, -6), k, LOOKS.rome, t, { fov: 46, focus: 9 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('rome', 3), 'thud', { gain: 0.6 }); }

  // ── 04 · "Well, that's exactly what we explore here.": host + glowing channel sign ──
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'back on the roof: host gestures at the channel sign as it lights up', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.globe.visible = false; R.sign.position.set(0, 0, -8); R.sign.scale.setScalar(1.0); R.sign.rotation.y = 0; host.at(0, 0, 0);
      R.rim.material.emissiveIntensity = lerp(0.3, 3.0, eo(seg(lt, Wd('exactly', 4) - st, Wd('exactly', 4) - st + 0.4)));
      hostShot(t, { armR: [28, 30, 35] });
      shoot(R, V3(0.2, 1.62, 4.3), V3(0.05, 1.6, 3.7), V3(0, 1.55, 0), V3(0, 1.55, 0), k, LOOKS.roof, t, { fov: 42, focus: 4.0 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('exactly', 4), 'ding', { gain: 0.7 }); cue(Wd('here', 4), 'pop', { gain: 0.7 }); }

  // ── 05 · "Every video takes one big question and pulls it apart": a ? cube explodes ──
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'a big question-mark cube bursts into floating pieces', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); ST.show('cubes'); const f = 0.04 + 0.96 * eio(seg(t, Wd('pulls', 5) - 0.1, Wd('apart', 5) + 0.15));
      ST.cubes.userData.f = f; ST.cubes.userData.spin = lt * 0.5; ST.cubes.userData.q = 1 - eio(seg(f, 0.15, 0.5));
      shoot(ST, V3(0, 2.8, 9.2), V3(0, 2.4, 6.2), V3(0, 2.3, 0), V3(0, 2.3, 0), k, LOOKS.studio, t, { fov: 40, focus: 7 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('question', 5), 'ding', { gain: 0.7 }); cue(Wd('pulls', 5), 'thud', { gain: 0.8 }); }

  // ── 06 · the topic carousel: icons swing to the front as each topic is named ──
  { const st = cut(6), words = ['science', 'technology', 'ai', 'history', 'brain', 'memory', 'productivity', 'literacy', 'more'], tw = words.map((w) => Wd(w, 6));
    add({ id: 'S06', at: st, note: 'ring of 3D topic icons spins to the front on each word', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); ST.show('ring'); let sel = 0; for (let i = 1; i < tw.length; i++) sel = t >= tw[i] - 0.34 ? i - 1 + eio(seg(t, tw[i] - 0.34, tw[i] - 0.04)) : sel;
      ST.ring.userData.sel = sel; shoot(ST, V3(0, 2.7, 11.6), V3(0, 2.3, 10.2), V3(0, 2.0, 2.6), V3(0, 2.0, 2.6), k, LOOKS.studio, t, { fov: 42, focus: 5.4 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); tw.forEach((w, i) => cue(w - 0.05, i % 2 ? 'pop' : 'ding', { gain: 0.45 })); }

  // ── 07 · "Then we rebuild it simple, fast, and useful": the pieces snap back, POV hands finish it ──
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'pieces fly back into one cube; POV hands press the last piece; three ticks pop', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); ST.show('cubes'); const f = 1 - eio(seg(t, Wd('rebuild', 7) - 0.2, Wd('simple', 7) + 0.1)); ST.cubes.userData.f = f; ST.cubes.userData.spin = lt * 0.4; ST.cubes.userData.q = 0;
      const p = eio(seg(t, Wd('simple', 7) - 0.2, Wd('simple', 7) + 0.4));
      pov.set({ l: { x: -0.26, y: -0.44, z: -0.8, rx: 66, curl: 0.35 }, r: { x: lerp(0.3, 0.06, p), y: lerp(-0.44, -0.2, p), z: -0.8, rx: lerp(60, 90, p), curl: lerp(0.2, 0.7, p) } });
      shoot(ST, V3(0, 2.7, 7.0), V3(0, 2.4, 5.2), V3(0, 2.3, 0), V3(0, 2.3, 0), k, LOOKS.studio, t, { fov: 46, focus: 5.2, hands: true }); blit();
      tag('SIMPLE', 540, 460, eo(seg(t, Wd('simple', 7), Wd('simple', 7) + 0.25))); tag('FAST', 540, 600, eo(seg(t, Wd('fast', 7), Wd('fast', 7) + 0.25)), '#FFE14D'); tag('USEFUL', 540, 740, eo(seg(t, Wd('useful', 7), Wd('useful', 7) + 0.25)), '#28F0FF');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('simple', 7), 'ding', { gain: 0.8 }); cue(Wd('fast', 7), 'ding', { gain: 0.7 }); cue(Wd('useful', 7), 'sparkle', { gain: 0.9 }); }

  // ── 08 · "curiosity isn't an accident, it's an experiment": a blueprint lightbulb draws itself, then lights ──
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'blueprint wall; the filament draws itself, then the bulb blazes on "experiment"', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); ST.show('bulb'); const on = eio(seg(t, Wd('experiment', 8) - 0.05, Wd('experiment', 8) + 0.25)); ST.bulb.userData.draw = eio(seg(t, Wd('curiosity', 8), Wd('accident', 8) + 0.1)); ST.bulb.userData.on = on;
      shoot(ST, V3(0, 2.8, 7.2), V3(0, 2.7, 4.8), V3(0, 2.6, 0), V3(0, 2.7, 0), k, { ...LOOKS.studio, bloom: lerp(0.35, 0.6, on) }, t, { fov: 40, focus: 5 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('accident', 8), 'tock', { gain: 0.6 }); cue(Wd('experiment', 8), 'sparkle', { gain: 1.0 }); }

  // ── 09 · "This is The Yoda Labs, so hit follow, and stay curious.": host, sign, follow button ──
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'host points at the viewer in front of the lit sign; a FOLLOW button gets tapped', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.globe.visible = false; R.sign.position.set(0, 0, -8); R.sign.scale.setScalar(1.0); R.sign.rotation.y = 0; host.at(0, 0, 0); R.rim.material.emissiveIntensity = 1.8 + Math.sin(t * 4) * 0.8;
      const tf = Wd('follow', 9); hostShot(t, { armR: [lerp(-20, 12, eio(seg(t, tf - 0.4, tf))), lerp(30, 75, eio(seg(t, tf - 0.4, tf))), lerp(70, 25, eio(seg(t, tf - 0.4, tf)))] });
      shoot(R, V3(-0.15, 1.62, 4.2), V3(0.05, 1.6, 3.6), V3(0, 1.55, 0), V3(0, 1.55, 0), k, LOOKS.roof, t, { fov: 42, focus: 3.9 }); blit();
      const a = eob(seg(t, tf - 0.05, tf + 0.3)), tap = seg(t, tf + 0.5, tf + 0.95), done = tap > 0.5;
      if (a > 0) { ctx.save(); ctx.translate(810, 1010); const sc = 0.7 * (0.6 + 0.4 * a) * (1 - 0.1 * Math.sin(tap * Math.PI)); ctx.scale(sc, sc); ctx.fillStyle = done ? '#2F3552' : '#FF2D6F'; ctx.shadowColor = done ? '#000' : '#FF2D6F'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.roundRect(-240, -70, 480, 140, 70); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 66px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(done ? 'FOLLOWING' : '+  FOLLOW', done ? 25 : 0, 4); if (done) check(-165, 0, 22, '#38E070', 1); ctx.restore();
        if (tap > 0 && tap < 1) { ctx.save(); ctx.globalAlpha = 1 - tap; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(860, 1030, 30 + tap * 120, 0, 7); ctx.stroke(); ctx.restore(); } }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('follow', 9), 'pop', { gain: 0.9 }); cue(Wd('follow', 9) + 0.75, 'ding', { gain: 0.9 }); cue(Wd('stay', 9), 'sparkle', { gain: 0.9 }); }

  return { shots: S, cues: CUES };
}
