// COULD YOU OUTRUN A T. REX (VarunStyle2-3DGame example): game-real street, resort pool and test lab; a T. rex in a running singlet.
// Punch on every cut (flash + rainbow sweep + fov pop). Camera FAR (rex scaled 0.7, camera 9-16 m). Overlays stay above y 1230 except captions.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as G from './core/game.js';
import { Actor } from './core/actor.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const RAINBOW = ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#B06BFF'];

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  let LT = 9;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { LT = lt; dr(lt, d, t, blit); const f = Math.max(0, 1 - lt / 0.1); if (f > 0 && o.at > 0) { ctx.save(); ctx.globalAlpha = 0.22 * f; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    if (lt < 0.45 && o.at > 0) { const a = 1 - lt / 0.45, y = lt / 0.45 * 1920, gr = ctx.createLinearGradient(0, 0, 1080, 0); RAINBOW.forEach((c, i) => gr.addColorStop(i / 5, c)); ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = gr; ctx.fillRect(0, y - 14, 1080, 28); ctx.restore(); } }; S.push(o); return o; };
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(42);
  const LOOK = { bloom: 0.3, bloomThreshold: 1.0, aperture: 0.0006, maxblur: 0.004, sat: 1.42, vignette: 0.2, exposure: 1.0, contrast: 0.3 };
  const RLOOK = { ...LOOK, exposure: 0.62, sat: 1.5 };
  const LABL = { ...LOOK, bloom: 0.2, exposure: 0.85, aperture: 0.0004 };
  const shoot = (sc, from, to, at, at2, k, look, t, { fov = 42, focus, shake = 0 } = {}) => {
    const pf = fov * (1 - 0.09 * Math.max(0, 1 - LT / 0.3) ** 2); if (cam.fov !== pf) { cam.fov = pf; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    if (shake) cam.position.add(V3(Math.sin(t * 61) * shake, Math.cos(t * 53) * shake, 0)); cam.lookAt(tgt); sc.update(t);
    E.render(sc.scene, cam, { ...look, t, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  const pill = (world, text, col = '#FFFFFF', dx = 0, dy = 0, a = 1) => {
    if (a <= 0) return; const p = world.clone().project(cam); let x = (p.x * 0.5 + 0.5) * 1080 + dx; let y = (-p.y * 0.5 + 0.5) * 1920 + dy;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 42px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.letterSpacing = '1px';
    const w = ctx.measureText(text).width + 74; x = Math.max(76, Math.min(960 - w, x)); y = Math.max(250, Math.min(1230, y));
    ctx.fillStyle = 'rgba(8,14,34,0.78)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 36, w, 72, 22); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 14, y, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, x + 38, y + 2); ctx.restore();
  };
  /** speed dial (rainbow arc + needle + big number), centred at (cx, cy) */
  const dial = (v, max, label, a = 1, cx = 540, cy = 560, r = 250, col = '#FFE14D') => {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(8,14,34,0.8)'; ctx.beginPath(); ctx.roundRect(-r - 40, -r - 40, 2 * r + 80, r + 350, 44); ctx.fill();
    const gr = ctx.createLinearGradient(-r, 0, r, 0); RAINBOW.forEach((c, i) => gr.addColorStop(i / 5, c));
    ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
    ctx.strokeStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * clamp(v / max))); ctx.stroke();
    const ang = Math.PI * (0.85 + 1.3 * clamp(v / max)); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * (r - 40), Math.sin(ang) * (r - 40)); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.font = '900 150px Inter'; ctx.lineJoin = 'round'; ctx.fillText(String(Math.round(v)), 0, 190);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px Inter'; ctx.letterSpacing = '2px'; ctx.fillText('MPH', 0, 238); ctx.font = '900 38px Inter'; ctx.fillText(label, 0, 286); ctx.restore();
  };
  const range = (lo, hi, max, y, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(70, y - 70, 940, 260, 36); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.textAlign = 'left'; ctx.fillText('ESTIMATES RANGE FROM', 110, y - 12);
    const x0 = 110, w = 860; ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x0, y + 40, w, 40, 20); ctx.fill();
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); RAINBOW.forEach((c, i) => g.addColorStop(i / 5, c)); ctx.fillStyle = g; const bx = x0 + w * lo / max, bw = w * (hi - lo) / max * a; ctx.beginPath(); ctx.roundRect(bx, y + 40, Math.max(40, bw), 40, 20); ctx.fill();
    ctx.fillStyle = '#FFE14D'; ctx.font = '900 54px Inter'; ctx.fillText(`${lo} to ${hi} MPH`, 110, y + 150); ctx.restore(); };
  const bannerPop = (text, a, y = 330, col = '#FFE14D') => { if (a <= 0) return; ctx.save(); ctx.translate(540, y); const s = 0.8 + 0.2 * Math.min(1, a); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 112px Inter'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#0B1030'; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore(); };
  const speedLines = (a, t) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = 0.5 * a; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; for (let i = 0; i < 18; i++) { const y = 280 + G.rnd(i) * 900, x = ((G.rnd(i + 3) * 1400 - t * 2600) % 1500 + 1500) % 1500 - 200, l = 140 + G.rnd(i + 9) * 260; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke(); } ctx.restore(); };

  // ── worlds ───────────────────────────────────────────────────────────
  const ST = G.street(E), RS = G.resort(E), LB = G.lab(E);
  const rexS = G.rex({ scale: 0.7 }), rexR = G.rex({ scale: 0.7 }), rexL = G.rex({ scale: 0.7 });
  ST.scene.add(rexS.group); RS.scene.add(rexR.group); LB.scene.add(rexL.group);
  const jeep = G.carBody('#FF7A1A', { len: 4.2 }); jeep.rotation.y = Math.PI; ST.scene.add(jeep);
  [['#18B7E8', 3.75, -40], ['#FFC400', 3.75, -90], ['#E83E8C', -3.75, -75], ['#7B4DFF', 3.75, 10]].forEach(([c, x, z]) => { const car = G.carBody(c); car.position.set(x, 0, z); car.rotation.y = x > 0 ? 0 : Math.PI; ST.scene.add(car); });
  const bolt = new Actor({ top: '#FFE14D', bottom: '#1B1F3A', shoes: '#FF3D3D', skin: '#6B4430', hair: '#14100E', hairStyle: 'buzz', sleeve: 'short', build: 1.02 }); ST.scene.add(bolt.group);
  const tourist = new Actor({ top: '#FF4DA6', bottom: '#2D6BFF', skin: '#E0A982', hair: '#2B1A14', hairStyle: 'short', glasses: true, sleeve: 'short' }); RS.scene.add(tourist.group);
  G.crowd(ST.scene, Array.from({ length: 14 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (8.6 + (i % 3)), z: 20 - i * 9, pose: 'stand' })));
  const sprint = (a, t, k = 1) => { a.set({ legs: 'run', phase: t * 11 * k, armL: [30 + 40 * Math.sin(t * 11 * k), 90, 5], armR: [30 - 40 * Math.sin(t * 11 * k), 90, 5], lean: 12, blink: 0, look: [0, 0], mood: 'determined' }); };

  const faceZ = Math.PI / 2;   // rex yaw that faces -z (down the street)
  const ST_T = (rx, x, z, t, amp, rate = 8) => { rx.group.position.set(x, 0, z); rx.group.rotation.y = faceZ; rx.set({ phase: t * rate, amp, jaw: 0.1 + 0.1 * Math.sin(t * 5), pitch: -0.05 }); };

  // ── 00 · "Movies show a T. rex chasing down a jeep.": street chase ──
  { const st = cut(0), sp = Wd('reality', 0) - 0.08;
    add({ id: 'S00', at: st, note: 'street: the movie chase, camera behind the rex, jeep ahead', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / (sp - st + 0.01))); rexS.group.visible = true; bolt.group.visible = false; jeep.visible = true;
      jeep.position.set(-3.75, 0, -22 - lt * 14); ST_T(rexS, -3.75, -4 - lt * 13.4, t, 1, 8);
      shoot(ST, V3(-1.2, 3.4, 14), V3(-2.2, 2.7, 9), V3(-3.0, 1.0, -10), V3(-3.2, 1.0, -12), k, LOOK, t, { fov: 44 }); blit(); speedLines(0.6, t);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('chasing', 0), 'thud', { gain: 0.5 }); }

  // ── 01 · "Reality is much slower.": rex lumbers, the jeep speeds off ──
  { const st = Wd('reality', 0) - 0.08;
    add({ id: 'S01', at: st, note: 'low side-tracking: jeep speeds away, rex plods', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); jeep.visible = true; bolt.group.visible = false; rexS.group.visible = true;
      const zr = -8 - lt * 3.2; ST_T(rexS, -3.75, zr, t, 0.55, 5); jeep.position.set(-3.75, 0, -4 - lt * 19);
      shoot(ST, V3(8, 1.7, zr + 5), V3(9, 2.2, zr + 2), V3(-3.5, 1.6, zr - 1), V3(-3.5, 1.7, zr - 1), k, LOOK, t, { fov: 44 }); blit();
      bannerPop('SLOWER', eob(seg(lt, 0.1, 0.5)), 330);
    } });
    cue(st, 'zip', { gain: 0.6 }); cue(Wd('slower', 0), 'slam', { gain: 0.7 }); }

  // ── 02 · "One 2017 study...": lab, rex on the treadmill, side view ──
  { const st = cut(1), sp = Wd('twelve', 1) - 0.08;
    add({ id: 'S02', at: st, note: 'lab: rex jogs on a treadmill, side view', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / (sp - st + 0.01))); rexL.group.position.set(0, 0.55, 2); rexL.group.rotation.y = faceZ; rexL.set({ phase: t * 6, amp: 0.7, jaw: 0.12, pitch: -0.03 });
      shoot(LB, V3(14, 2.8, 4), V3(12, 2.4, 3), V3(0, 1.9, 2), V3(0, 1.9, 2), k, LABL, t, { fov: 44 }); blit();
      pill(V3(0, 4.4, 2), '2017 STUDY', '#18B7E8', 0, 0, eob(seg(lt, 0.2, 0.6)));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('study', 1), 'pop', { gain: 0.6 }); }

  // ── 03 · "...about twelve miles an hour.": the dial climbs to 12 ──
  { const st = Wd('twelve', 1) - 0.08;
    add({ id: 'S03', at: st, note: 'lab 3/4 front, big dial counts up to 12 MPH', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); rexL.group.position.set(0, 0.55, 2); rexL.group.rotation.y = faceZ; rexL.set({ phase: t * 6.4, amp: 0.75, jaw: 0.15, pitch: -0.03 });
      shoot(LB, V3(-8, 3.2, 17), V3(-5, 2.8, 14), V3(0, 3.3, 2), V3(0, 3.3, 2), k, LABL, t, { fov: 44 }); blit();
      dial(12 * eo(seg(lt, 0.1, Math.min(1.2, d * 0.6))), 35, 'T. REX TOP SPEED', eob(seg(lt, 0, 0.3)), 540, 520);
    } });
    cue(st, 'slide', { gain: 0.6 }); cue(Wd('twelve', 1), 'ding', { gain: 0.7 }); }

  // ── 04 · "That huge body weighed several tons...": resort, rex towers over the pool deck ──
  { const st = cut(2);
    add({ id: 'S04', at: st, note: 'resort: rex beside the pool, tourists tiny; SEVERAL TONS pill', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); rexR.group.position.set(3.5, 0, -3.5); rexR.group.rotation.y = -1.0; rexR.set({ phase: 0, amp: 0, jaw: 0.1, roar: 0.35 * Math.max(0, Math.sin(lt * 2.2)), pitch: 0.05 });
      tourist.group.visible = true; tourist.at(-4.5, 0, 5.8).turn(150); tourist.set({ legs: 'stand', mood: 'shock', look: [0, 0], blink: 0, armL: [60, 70, 10], armR: [60, 70, 10] });
      shoot(RS, V3(-8, 3.0, 12.5), V3(-5.5, 2.6, 10.5), V3(1.2, 1.8, -2), V3(1.5, 1.9, -3), k, RLOOK, t, { fov: 44 }); blit();
      pill(V3(3.5, 2.6, -3.5), 'SEVERAL TONS', '#FF8A1F', 60, -150, eob(seg(lt, 0.4, 0.8)));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('tons', 2), 'thud', { gain: 0.8 }); }

  // ── 05 · "Running faster could put so much stress on its leg bones": lab, stress builds ──
  { const st = cut(3), sp = Wd('break', 3) - 0.05;
    add({ id: 'S05', at: st, note: 'lab: rex speeds up, skin flushes red, strain bar fills', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / (sp - st + 0.01))), s = seg(lt, 0.3, sp - st); rexL.group.position.set(0, 0.55, 2); rexL.group.rotation.y = faceZ; rexL.set({ phase: t * lerp(6, 11, s), amp: lerp(0.8, 1.35, s), jaw: 0.2, pitch: -0.05, stress: s });
      shoot(LB, V3(12, 2.4, 9), V3(9.5, 1.9, 6), V3(0, 1.4, 2), V3(0, 1.3, 2.3), k, LABL, t, { fov: 44 }); blit();
      pill(V3(0, 3.2, 2), 'LEG BONES UNDER STRAIN', '#FF3D3D', -120, -300, eob(seg(lt, 0.2, 0.6)));
      ctx.save(); ctx.globalAlpha = eob(seg(lt, 0.3, 0.7)); ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(100, 1010, 880, 120, 30); ctx.fill(); const g = ctx.createLinearGradient(130, 0, 950, 0); g.addColorStop(0, '#38E070'); g.addColorStop(0.5, '#FFE14D'); g.addColorStop(1, '#FF2D2D'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(130, 1040, Math.max(40, 820 * s), 60, 30); ctx.fill(); ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('stress', 3), 'alarm', { gain: 0.5, dur: 1.2 }); }

  // ── 06 · "...they might break.": red alert shake ──
  { const st = Wd('break', 3) - 0.05;
    add({ id: 'S06', at: st, note: 'lab: red alert, camera shake, rex stumbles', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); rexL.group.position.set(0, 0.55, 2); rexL.group.rotation.y = faceZ; rexL.set({ phase: t * 11, amp: 1.4, jaw: 0.3, pitch: -0.1 + 0.2 * Math.sin(lt * 12), stress: 1, roar: 0.4 });
      shoot(LB, V3(9.5, 1.9, 6), V3(8.5, 1.8, 5), V3(0, 1.3, 2.3), V3(0, 1.3, 2.3), k, LABL, t, { fov: 44, shake: 0.09 * Math.exp(-lt * 1.5) }); blit();
      ctx.save(); ctx.globalAlpha = 0.22 + 0.12 * Math.sin(t * 14); ctx.fillStyle = '#FF1A1A'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      bannerPop('SNAP RISK!', eob(seg(lt, 0.05, 0.4)), 330, '#FF5A4D');
    } });
    cue(st, 'slam', { gain: 0.9 }); cue(st + 0.1, 'zip', { gain: 0.5 }); }

  // ── 07 · "Meanwhile, sprinter Usain Bolt hit about 28 mph": street, sprinter, dial to 28 ──
  { const st = cut(4), tw = Wd('twenty', 4);
    add({ id: 'S07', at: st, note: 'street side-track on a sprinter, speed lines, dial to 28', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); rexS.group.visible = false; jeep.visible = false; bolt.group.visible = true; const z = 6 - lt * 12;
      bolt.at(-3.75, 0, z).turn(180); sprint(bolt, t);
      shoot(ST, V3(9, 1.7, z + 3), V3(8, 1.9, z + 1), V3(-3.5, 1.1, z - 1), V3(-3.5, 1.1, z - 1), k, LOOK, t, { fov: 44 }); blit(); speedLines(1, t);
      dial(28 * eo(seg(lt, Math.max(0.3, tw - st - 0.1), d * 0.9)), 35, 'USAIN BOLT', eob(seg(lt, 0.1, 0.4)), 540, 520, 250, '#38E070');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(tw, 'ding', { gain: 0.8 }); }

  // ── 08 · "So a world-class sprinter would leave it in the dust.": wide, the gap grows ──
  { const st = cut(5);
    add({ id: 'S08', at: st, note: 'street high behind: sprinter pulls away from a plodding rex', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); rexS.group.visible = true; jeep.visible = false; bolt.group.visible = true; const zb = -6 - lt * 12.4, zr = -3 - lt * 3.3;
      bolt.at(-3.75, 0, zb).turn(180); sprint(bolt, t); ST_T(rexS, -3.75, zr, t, 0.6, 5);
      shoot(ST, V3(-1, 8.5, 18), V3(0.5, 6.0, 12), V3(-3.6, 1.2, -9), V3(-3.6, 1.2, -16), k, LOOK, t, { fov: 44 }); blit();
      bannerPop('+16 MPH', eob(seg(lt, 0.3, 0.7)), 330, '#38E070');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('dust', 5), 'slam', { gain: 0.6 }); }

  // ── 09 · "Other estimates ran higher...": range bar, camera orbits the treadmill ──
  { const st = cut(6);
    add({ id: 'S09', at: st, note: 'lab orbit; range bar 11 to 34 mph fills', draw(lt, d, t, blit) {
      const k = clamp(lt / d), a = lerp(-0.9, 0.5, eio(k)); rexL.group.position.set(0, 0.55, 2); rexL.group.rotation.y = faceZ; rexL.set({ phase: t * 8, amp: 1.0, jaw: 0.15, pitch: -0.03, stress: 0 });
      shoot(LB, V3(Math.sin(a) * 15, 3.6, 2 + Math.cos(a) * 15), V3(Math.sin(a) * 15, 3.6, 2 + Math.cos(a) * 15), V3(0, 1.9, 2), V3(0, 1.9, 2), 0, LABL, t, { fov: 44 }); blit();
      range(11, 34, 40, 330, eo(seg(lt, 0.2, 1.4)));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('higher', 6), 'pop', { gain: 0.7 }); }

  // ── 10 · "Could you outrun a T. rex? Maybe.": resort, a tourist and a rex face to face ──
  { const st = cut(7), sp = Wd('test', 7) - 0.06, mb = Wd('maybe', 7);
    add({ id: 'S10', at: st, note: 'resort: tourist shrugs, rex rises from the pool behind', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / (sp - st + 0.01))); rexR.group.position.set(2.5, -0.9, -1.5); rexR.group.rotation.y = -1.2; rexR.set({ phase: 0, amp: 0, jaw: 0.1, roar: 0.3 + 0.2 * Math.sin(lt * 4), pitch: 0.08 });
      tourist.at(-2.6, 0, 5.8).turn(120); tourist.set({ legs: 'stand', mood: lt > 1.4 ? 'worried' : 'smug', look: [0, 0], blink: 0, armL: [10, 20, 20], armR: [70, 80, 30 + Math.sin(t * 5) * 8] });
      shoot(RS, V3(-8, 2.8, 13), V3(-6, 2.5, 10.5), V3(0, 1.6, 0.5), V3(0, 1.6, 0.5), k, RLOOK, t, { fov: 44 }); blit();
      bannerPop('MAYBE?', eob(seg(lt, mb - st - 0.1, mb - st + 0.3)), 330, '#FFE14D');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(mb, 'pop', { gain: 0.8 }); }

  // ── 11 · "But don't test it.": the tourist bolts, rex pursues ──
  { const st = Wd('test', 7) - 0.06;
    add({ id: 'S11', at: st, note: 'resort wide: tourist sprints off, rex follows', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); const tx = -2.6 - lt * 6, rz = 5.8; tourist.at(tx, 0, rz).turn(-90); sprint(tourist, t, 0.9); tourist.set({ mood: 'worried' });
      rexR.group.position.set(2.6 - lt * 5.2, -0.2 * Math.max(0, 1 - lt), 0.5 + lt * 2.2); rexR.group.rotation.y = 3.4; rexR.set({ phase: t * 5, amp: 0.55, jaw: 0.3, roar: 0.3 });
      shoot(RS, V3(5, 3.4, 16), V3(-2, 3.2, 15), V3(-1, 1.5, 3), V3(-5, 1.4, 4), k, RLOOK, t, { fov: 44 }); blit();
      bannerPop("DON'T TEST IT", eob(seg(lt, 0.15, 0.6)), 330, '#FF5A4D');
    } });
    cue(st, 'zip', { gain: 0.7 }); cue(Wd('test', 7), 'slam', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
