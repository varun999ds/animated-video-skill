// HOW GTA 6 IS CREATED (VarunStyle2-3DGame): game-real resort, street and lab worlds; floating map, blueprint, rising city, mocap, code panel, bugs, gold coins, timeline.
// Punch on every cut (flash + rainbow sweep + fov pop). Camera FAR. Overlays stay above y 1230 except captions.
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
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { LT = lt; dr(lt, d, t, blit); const f = Math.max(0, 1 - lt / 0.1); if (f > 0) { ctx.save(); ctx.globalAlpha = 0.22 * f; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    if (lt < 0.45) { const a = 1 - lt / 0.45, y = lt / 0.45 * 1920, gr = ctx.createLinearGradient(0, 0, 1080, 0); RAINBOW.forEach((c, i) => gr.addColorStop(i / 5, c)); ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = gr; ctx.fillRect(0, y - 14, 1080, 28); ctx.restore(); } }; S.push(o); return o; };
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


  // generic HUD bits
  const panel = (title, sub, a, y = 330, col = '#FFE14D') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(70, y - 70, 940, sub ? 230 : 150, 36); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.font = '900 92px Inter'; ctx.fillText(title, 540, y + 36); if (sub) { ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px Inter'; ctx.letterSpacing = '2px'; ctx.fillText(sub, 540, y + 112); } ctx.restore(); };
  const range2 = (lo, hi, max, y, a, title, fmt) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(70, y - 70, 940, 260, 36); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.textAlign = 'left'; ctx.fillText(title, 110, y - 12);
    const x0 = 110, w = 860; ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x0, y + 40, w, 40, 20); ctx.fill();
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); RAINBOW.forEach((c, i) => g.addColorStop(i / 5, c)); ctx.fillStyle = g; const bx = x0 + w * lo / max, bw = w * (hi - lo) / max * a; ctx.beginPath(); ctx.roundRect(bx, y + 40, Math.max(40, bw), 40, 20); ctx.fill();
    ctx.fillStyle = '#FFE14D'; ctx.font = '900 54px Inter'; ctx.fillText(fmt(lo, hi), 110, y + 150); ctx.restore(); };
  const MONO = (s) => `700 ${s}px Consolas, "Courier New", monospace`;
  const PAL = ['#7B4DFF', '#18B7E8', '#E83E8C', '#FFC400', '#38E070', '#FF7A1A'];

  // ── worlds ───────────────────────────────────────────────────────────
  const ST = G.street(E), RS = G.resort(E), LB = G.lab(E), STS = G.street(E, { sunset: true });
  const mk = (top, bottom, skin, hair, hs, extra = {}) => new Actor({ top, bottom, shoes: '#FFFFFF', skin, hair, hairStyle: hs, sleeve: 'short', ...extra });
  const SK = ['#E0A982', '#6B4430', '#F2C9A0', '#9A6A4A', '#C98B62'], HR = ['#2B1A14', '#14100E', '#6B3A1E', '#C9A24A', '#14100E'];

  // floating game-world map (resort)
  const mapM = new THREE.Group(); { const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.15, 4), new THREE.MeshStandardMaterial({ color: '#0B2A6B', emissive: '#1B6BFF', emissiveIntensity: 0.9, roughness: 0.4 })); mapM.add(base);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 4.6 : 0.12, 0.05, i % 2 ? 0.12 : 3.6), new THREE.MeshStandardMaterial({ color: '#FFE14D', emissive: '#FFE14D', emissiveIntensity: 1.2 })); r.position.set(i % 2 ? 0 : -1.5 + i * 1.0, 0.1, i % 2 ? -1.1 + i * 0.7 : 0); mapM.add(r); }
    for (let i = 0; i < 30; i++) { const h = 0.25 + G.rnd(i + 5) * 1.3, c = PAL[i % 6], b = new THREE.Mesh(new THREE.BoxGeometry(0.3 + G.rnd(i) * 0.25, h, 0.3 + G.rnd(i + 2) * 0.25), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.4 })); b.position.set(-2.2 + G.rnd(i + 9) * 4.4, h / 2 + 0.08, -1.7 + G.rnd(i + 17) * 3.4); mapM.add(b); }
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 20), new THREE.MeshStandardMaterial({ color: '#FF2D2D', emissive: '#FF2D2D', emissiveIntensity: 0.9 })); pin.rotation.x = Math.PI; pin.position.set(0.6, 1.9, 0.2); mapM.add(pin); mapM.userData.pin = pin; mapM.scale.setScalar(1.15); }
  RS.scene.add(mapM);

  // blueprint wall (lab)
  const bpTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#0A2C7A'; x.fillRect(0, 0, 1024, 512); x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke(); } for (let j = 0; j <= 512; j += 32) { x.beginPath(); x.moveTo(0, j); x.lineTo(1024, j); x.stroke(); }
    x.strokeStyle = '#FFFFFF'; x.lineWidth = 5; x.strokeRect(60, 60, 380, 260); x.beginPath(); x.moveTo(60, 190); x.lineTo(440, 190); x.moveTo(250, 60); x.lineTo(250, 320); x.stroke(); x.beginPath(); x.arc(700, 200, 110, 0, 7); x.stroke(); x.beginPath(); x.moveTo(520, 420); x.lineTo(960, 420); x.lineTo(960, 330); x.stroke();
    const notes = [['#FFE14D', 560, 50], ['#FF6FB0', 780, 70], ['#6BE3FF', 90, 360], ['#8BFF8A', 330, 350], ['#FFB347', 600, 330]]; notes.forEach(([col, nx, ny], i) => { x.save(); x.translate(nx + 60, ny + 60); x.rotate((i % 2 ? 1 : -1) * 0.07); x.fillStyle = col; x.fillRect(-60, -60, 120, 120); x.fillStyle = '#1A0850'; x.fillRect(-40, -30, 80, 8); x.fillRect(-40, -8, 60, 8); x.fillRect(-40, 14, 70, 8); x.restore(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshStandardMaterial({ map: bpTex, emissive: '#FFFFFF', emissiveMap: bpTex, emissiveIntensity: 0.7, roughness: 0.6 })); bp.position.set(0, 4.3, -3); LB.scene.add(bp);
  const planner = mk('#FF4DA6', '#2D6BFF', SK[0], HR[0], 'short', { glasses: true }); LB.scene.add(planner.group);

  // rising city blocks (street)
  const blocks = new THREE.Group(); const bl = []; for (let i = 0; i < 9; i++) { const h = 3 + G.rnd(i + 4) * 5, c = PAL[i % 6], m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 2.2), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.18, roughness: 0.45 })); m.position.set(-4.8 + (i % 3) * 4.8, 0, -10 - Math.floor(i / 3) * 6.4); bl.push({ m, h }); blocks.add(m); } ST.scene.add(blocks);
  // crowd of workers (street)
  const crowd = []; for (let i = 0; i < 30; i++) { const a = mk(PAL[i % 6], ['#1B1F3A', '#2D6BFF', '#3A2A6B'][i % 3], SK[i % 5], HR[i % 5], i % 2 ? 'buzz' : 'short', { glasses: i % 7 === 0 }); ST.scene.add(a.group); crowd.push(a); }
  // mocap pair (lab)
  const mocap = mk('#FFFFFF', '#1B1F3A', SK[1], HR[1], 'buzz'), twin = mk('#18E0FF', '#18E0FF', '#18E0FF', '#0AA5C8', 'buzz'); LB.scene.add(mocap.group, twin.group);
  const dots = new THREE.Group(); [[0, 1.72], [-0.25, 1.4], [0.25, 1.4], [0, 1.15], [-0.18, 0.95], [0.18, 0.95], [-0.2, 0.5], [0.2, 0.5], [-0.2, 0.12], [0.2, 0.12], [-0.45, 1.15], [0.45, 1.15]].forEach(([dx, dy]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshStandardMaterial({ color: '#FFE14D', emissive: '#FFE14D', emissiveIntensity: 2 })); s.position.set(dx, dy, 0.18); dots.add(s); }); mocap.group.add(dots);
  // traffic + storm (street)
  const cars = [['#18B7E8', 3.75, 1], ['#FFC400', 3.75, 1], ['#E83E8C', -3.75, -1], ['#7B4DFF', -3.75, -1], ['#FF7A1A', 3.75, 1], ['#38E070', -3.75, -1]].map(([c, x, dir], i) => { const car = G.carBody(c); car.rotation.y = dir > 0 ? 0 : Math.PI; ST.scene.add(car); return { car, x, dir, off: i * 17 }; });
  const storm = new THREE.Group(); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(3 + G.rnd(i) * 2, 16, 12), new THREE.MeshStandardMaterial({ color: '#3A3F66', emissive: '#252A55', emissiveIntensity: 0.6, roughness: 1 })); s.position.set((i - 4) * 3.2, G.rnd(i + 3) * 1.8, G.rnd(i + 8) * 3); storm.add(s); } storm.position.set(0, 15, -30); ST.scene.add(storm);
  // bug (lab)
  const bug = new THREE.Group(); { const red = new THREE.MeshStandardMaterial({ color: '#FF2D2D', emissive: '#FF2D2D', emissiveIntensity: 0.5, roughness: 0.35 }), blk = new THREE.MeshStandardMaterial({ color: '#16122E', roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), red); body.scale.set(1, 0.7, 1.35); body.position.y = 0.45; bug.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), blk); head.position.set(0, 0.5, -0.7); bug.add(head);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), blk); s.position.set((i % 2 ? 1 : -1) * 0.2, 0.8, -0.3 + Math.floor(i / 2) * 0.35); bug.add(s); }
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), blk); l.rotation.z = (i % 2 ? -1 : 1) * 1.1; l.position.set((i % 2 ? 1 : -1) * 0.6, 0.25, -0.4 + Math.floor(i / 2) * 0.4); bug.add(l); } bug.scale.setScalar(1.6); LB.scene.add(bug); }
  const tester = mk('#6BE3FF', '#1B1F3A', SK[3], HR[3], 'short', { glasses: true }); LB.scene.add(tester.group);
  // coins (resort)
  const coins = []; { const geo = new THREE.CylinderGeometry(0.42, 0.42, 0.09, 24), mat = new THREE.MeshStandardMaterial({ color: '#FFC83A', metalness: 0.9, roughness: 0.28, emissive: '#7A4A00', emissiveIntensity: 0.5 });
    for (let i = 0; i < 110; i++) { const m = new THREE.Mesh(geo, mat), ang = G.rnd(i) * 6.28, r = Math.sqrt(G.rnd(i + 40)) * 2.5, y = 0.1 + (1 - r / 2.5) * 1.5 + G.rnd(i + 60) * 0.2; m.userData = { x: Math.cos(ang) * r, z: 9 + Math.sin(ang) * r * 0.8, y, d: G.rnd(i + 80) * 1.6, rx: (G.rnd(i + 90) - 0.5) * 1.2 }; RS.scene.add(m); coins.push(m); } }
  // sunset finale
  const fin = []; for (let i = 0; i < 18; i++) { const a = mk(PAL[i % 6], ['#1B1F3A', '#2D6BFF', '#3A2A6B'][i % 3], SK[i % 5], HR[i % 5], i % 2 ? 'buzz' : 'short'); STS.scene.add(a.group); fin.push(a); }
  const hideAll = () => { mapM.visible = false; bp.visible = false; planner.group.visible = false; blocks.visible = false; crowd.forEach((a) => (a.group.visible = false)); mocap.group.visible = false; twin.group.visible = false; cars.forEach((c) => (c.car.visible = false)); storm.visible = false; bug.visible = false; tester.group.visible = false; coins.forEach((c) => (c.visible = false)); fin.forEach((a) => (a.group.visible = false)); };
  const sprint = (a, t, k = 1) => { a.set({ legs: 'run', phase: t * 11 * k, armL: [30 + 40 * Math.sin(t * 11 * k), 90, 5], armR: [30 - 40 * Math.sin(t * 11 * k), 90, 5], lean: 12, blink: 0, look: [0, 0], mood: 'determined' }); };
  const T0 = (w, line, st, o = 0) => Wd(w, line) - st + o;

  // ── 00 · "GTA 6 is one of the biggest games ever made": a glowing game-world map floats over the pool ──
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'resort: floating city map orbits, title banner', draw(lt, d, t, blit) {
      hideAll(); mapM.visible = true; mapM.position.set(0, 5.2, -1); mapM.rotation.set(0.35, t * 0.55, 0); mapM.userData.pin.position.y = 1.9 + 0.15 * Math.sin(t * 4); const k = eo(clamp(lt / d));
      shoot(RS, V3(-2, 5.5, 17), V3(1, 5.3, 14), V3(0, 4.7, 0), V3(0, 4.8, 0), k, RLOOK, t, { fov: 44 }); blit();
      bannerPop('GTA 6', eob(seg(lt, 0.2, 0.6)), 330, '#FFE14D'); panel('HOW IT IS MADE', null, eob(seg(lt, T0('here', 0, st), T0('here', 0, st, 0.4))), 560);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('biggest', 0), 'pop', { gain: 0.7 }); }

  // ── 01 · "It starts on paper...": a planner pins ideas to a blueprint wall ──
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'lab: blueprint wall, planner with notes; IDEAS pills', draw(lt, d, t, blit) {
      hideAll(); bp.visible = true; planner.group.visible = true; planner.at(-1.6, 0, 7).turn(180); planner.set({ legs: 'stand', mood: 'happy', look: [0, 0], blink: 0, armL: [20, 20, 10], armR: [150 + 20 * Math.sin(t * 5), 60, 20] }); const k = eo(clamp(lt / d));
      shoot(LB, V3(5, 3.2, 24), V3(1.5, 3.6, 21), V3(0, 3.4, -1), V3(0, 3.6, -1), k, LABL, t, { fov: 44 }); blit();
      pill(V3(0, 7.2, -3), 'A STORY', '#FFE14D', 0, 0, eob(seg(lt, T0('story', 1, st, -0.1), T0('story', 1, st, 0.3))));
      pill(V3(0, 6.2, -3), 'A CITY', '#18B7E8', 0, 80, eob(seg(lt, T0('city', 1, st, -0.1), T0('city', 1, st, 0.3))));
      pill(V3(0, 5.2, -3), 'THOUSANDS OF IDEAS', '#FF8A1F', 0, 160, eob(seg(lt, T0('thousands', 1, st, -0.1), T0('thousands', 1, st, 0.3))));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('story', 1), 'pop', { gain: 0.6 }); cue(Wd('thousands', 1), 'ding', { gain: 0.6 }); }

  // ── 02 · "Then artists build the world, one street at a time.": city blocks rise ──
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'street: blocks rise one by one, high chase camera', draw(lt, d, t, blit) {
      hideAll(); blocks.visible = true; bl.forEach((b, i) => { const s = eo(seg(lt, 0.15 + i * 0.26, 0.75 + i * 0.26)); b.m.scale.y = Math.max(0.01, b.h * s); b.m.position.y = b.m.scale.y / 2; }); const k = eo(clamp(lt / d));
      shoot(ST, V3(-12, 10, 24), V3(6, 8, 20), V3(0, 2.5, -16), V3(0, 3, -17), k, LOOK, t, { fov: 44 }); blit();
      bannerPop('BUILD IT', eob(seg(lt, 0.15, 0.5)), 330, '#18E0FF');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 4; i++) cue(st + 0.5 + i * 0.62, 'thud', { gain: 0.45 }); }

  // ── 03 · "Reports say about six thousand people": a crowd of workers, counter climbs ──
  { const st = cut(3), six = Wd('six', 3);
    add({ id: 'S03', at: st, note: 'street: crowd of 30 waves, counter to 6,000 (reported), DOUBLE badge', draw(lt, d, t, blit) {
      hideAll(); crowd.forEach((a, i) => { a.group.visible = true; a.at(-5.4 + (i % 6) * 2.2, 0, -2 - Math.floor(i / 6) * 2.6).turn(180 + ((i * 37) % 20) - 10); a.set({ legs: 'stand', mood: 'happy', look: [0, 0], blink: 0, armL: [15, 20, 10], armR: [i % 3 ? 15 : 150 + 25 * Math.sin(t * 5 + i), 60, 20] }); }); const k = eo(clamp(lt / d));
      shoot(ST, V3(3, 9, 20), V3(-3, 11, 17), V3(0, 1.4, -8), V3(0, 1.4, -8), k, LOOK, t, { fov: 44 }); blit();
      const n = 6000 * eo(seg(lt, Math.max(0.1, six - st - 0.2), d * 0.75));
      panel(Math.round(n).toLocaleString('en-US'), 'PEOPLE (REPORTED)', eob(seg(lt, 0.1, 0.4)), 330, '#38E070');
      bannerPop('2x LAST RED DEAD', eob(seg(lt, T0('double', 3, st, -0.1), T0('double', 3, st, 0.3))), 600, '#FFE14D');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(six, 'ding', { gain: 0.7 }); cue(Wd('double', 3), 'slam', { gain: 0.7 }); }

  // ── 04 · "Actors wear motion capture suits": actor + glowing digital twin ──
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'lab side view: mocap actor with markers, cyan digital twin copies the run', draw(lt, d, t, blit) {
      hideAll(); mocap.group.visible = true; twin.group.visible = true; mocap.at(0, 0, 0.4).turn(180); twin.at(0, 0, 3.8).turn(180); sprint(mocap, t, 0.8); sprint(twin, t, 0.8); const k = eo(clamp(lt / d));
      shoot(LB, V3(13, 2.6, 3), V3(11, 2.3, 3), V3(0, 1.3, 2.1), V3(0, 1.3, 2.1), k, LABL, t, { fov: 44 }); blit();
      pill(V3(0, 2.7, 0.4), 'MOTION CAPTURE', '#FFE14D', 0, 0, eob(seg(lt, T0('motion', 4, st, -0.1), T0('motion', 4, st, 0.3))));
      pill(V3(0, 2.7, 3.8), 'DIGITAL COPY', '#18E0FF', 0, 0, eob(seg(lt, T0('real', 4, st, -0.7), T0('real', 4, st, -0.3))));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('motion', 4), 'pop', { gain: 0.7 }); cue(Wd('real', 4), 'ding', { gain: 0.6 }); }

  // ── 05 · "Programmers write code...": cars, storm and a scrolling code panel ──
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'street: traffic flows, storm cloud, code panel scrolls; keywords pop', draw(lt, d, t, blit) {
      hideAll(); storm.visible = true; cars.forEach((c) => { c.car.visible = true; c.car.position.set(c.x, 0, -((t * 12 * (c.dir > 0 ? 1 : -1) + c.off * 4) % 100) + 10); }); const k = eo(clamp(lt / d));
      shoot(ST, V3(11, 5.5, 14), V3(8, 5, 8), V3(0, 4.5, -16), V3(0, 4.5, -18), k, LOOK, t, { fov: 44 }); blit();
      const code = ['traffic.spawn(cars);', 'weather.set("storm");', 'crowd.walk(streets);', 'lights.cycle(2.5);', 'if (rain) wipers.on();', 'npc.react(player);', 'sun.move(time);']; ctx.save(); ctx.globalAlpha = eob(seg(lt, 0.1, 0.5)); ctx.fillStyle = 'rgba(8,14,34,0.85)'; ctx.beginPath(); ctx.roundRect(70, 260, 940, 560, 30); ctx.fill();
      ctx.font = MONO(40); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; code.forEach((s, i) => { const row = (i + Math.floor(t * 1.2)) % code.length, y = 340 + i * 70, vis = i * 0.12 < lt; ctx.fillStyle = i % 2 ? '#38E070' : '#6BE3FF'; if (vis) ctx.fillText('> ' + code[row], 110, y); }); ctx.restore();
      if (Math.sin(t * 9) > 0.93) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('traffic', 5), 'zip', { gain: 0.5 }); cue(Wd('weather', 5), 'pop', { gain: 0.6 }); }

  // ── 06 · "Then testers hunt bugs for years.": a giant bug, a tester, BUG FOUND → FIXED ──
  { const st = cut(6), fx = Wd('years', 6);
    add({ id: 'S06', at: st, note: 'lab: giant bug scuttles, tester shocked; BUG FOUND turns FIXED', draw(lt, d, t, blit) {
      hideAll(); bug.visible = true; tester.group.visible = true; const bz = 4 - lt * 1.4; bug.position.set(1.5 - lt * 0.5, 0.55, bz); bug.rotation.y = Math.PI - 0.3; bug.scale.setScalar(1.6 * (lt > fx - st ? Math.max(0.01, 1 - (lt - (fx - st)) * 3) : 1));
      tester.at(-3.2, 0, 3.4).turn(120); tester.set({ legs: 'stand', mood: 'shock', look: [0, 0], blink: 0, armL: [60, 70, 10], armR: [80 + 8 * Math.sin(t * 6), 60, 20] }); const k = eo(clamp(lt / d));
      shoot(LB, V3(-10, 3.2, 13), V3(-6, 2.8, 11), V3(0, 1.0, 3), V3(0, 1.0, 3), k, LABL, t, { fov: 44 }); blit();
      ctx.save(); ctx.globalAlpha = lt < fx - st ? 0.12 + 0.08 * Math.sin(t * 12) : 0; ctx.fillStyle = '#FF1A1A'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      if (lt < fx - st) bannerPop('BUG FOUND!', eob(seg(lt, 0.1, 0.45)), 330, '#FF5A4D'); else bannerPop('FIXED ✓', eob(seg(lt, fx - st, fx - st + 0.3)), 330, '#38E070');
    } });
    cue(st, 'zip', { gain: 0.6 }); cue(st + 0.3, 'alarm', { gain: 0.35, dur: 0.8 }); cue(fx, 'ding', { gain: 0.8 }); }

  // ── 07 · "Estimates put the cost at one to three billion": gold coins rain on the deck ──
  { const st = cut(7), bw = Wd('billion', 7);
    add({ id: 'S07', at: st, note: 'resort: gold coins pour into a mound, $1B-$3B range bar', draw(lt, d, t, blit) {
      hideAll(); coins.forEach((c) => { const u = c.userData, f = clamp((lt - u.d * 0.9) / 0.9); c.visible = f > 0; c.position.set(u.x, lerp(16, u.y, f * f), u.z); c.rotation.set(Math.PI / 2 * (1 - f) + u.rx * f + t * 6 * (1 - f), 0, u.rx * (1 - f)); }); const k = eo(clamp(lt / d));
      shoot(RS, V3(-7, 3.2, 21), V3(-4, 3.6, 19), V3(0, 3.0, 9), V3(0, 3.2, 9), k, RLOOK, t, { fov: 44 }); blit();
      range2(1, 3, 4, 330, eo(seg(lt, Math.max(0.2, bw - st - 0.6), Math.max(0.9, bw - st + 0.6))), 'ESTIMATED COST (NOT OFFICIAL)', (a, b) => `$${a}B to $${b}B`);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 5; i++) cue(st + 0.3 + i * 0.4, 'pop', { gain: 0.35 }); cue(bw, 'ding', { gain: 0.8 }); }

  // ── 08 · "Work began around twenty eighteen, release date moved twice": timeline HUD ──
  { const st = cut(8), tw = Wd('twice', 8);
    add({ id: 'S08', at: st, note: 'resort: map orbits again, timeline 2018 > 2020 > delays', draw(lt, d, t, blit) {
      hideAll(); mapM.visible = true; mapM.position.set(0, 5.0, -1); mapM.rotation.y = -t * 0.4 + 1; const a = lerp(-0.6, 0.6, eio(clamp(lt / d)));
      shoot(RS, V3(Math.sin(a) * 16, 5.5, Math.cos(a) * 16 - 1), V3(Math.sin(a) * 16, 5.5, Math.cos(a) * 16 - 1), V3(0, 4.8, -1), V3(0, 4.8, -1), 0, RLOOK, t, { fov: 44 }); blit();
      const nodes = [['~2018', 'WORK BEGINS', Wd('began', 8)], ['2020', 'FULL PRODUCTION', Wd('began', 8) + 0.8], ['MAY 2026', 'DELAY 1', tw - 1.0], ['NOV 2026', 'DELAY 2', tw]];
      ctx.save(); ctx.fillStyle = 'rgba(8,14,34,0.84)'; ctx.globalAlpha = eob(seg(lt, 0.1, 0.4)); ctx.beginPath(); ctx.roundRect(60, 260, 960, 760, 36); ctx.fill(); ctx.restore();
      nodes.forEach(([y, s, tt], i) => { const a2 = eob(seg(lt, tt - st - 0.1, tt - st + 0.25)), yy = 340 + i * 170; if (a2 <= 0) return; ctx.save(); ctx.globalAlpha = a2; ctx.fillStyle = i > 1 ? '#FF5A4D' : '#38E070'; ctx.beginPath(); ctx.arc(130, yy + 30, 24, 0, 7); ctx.fill(); ctx.textAlign = 'left'; ctx.fillStyle = '#FFE14D'; ctx.font = '900 80px Inter'; ctx.fillText(y, 190, yy + 52); ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px Inter'; ctx.fillText(s, 190, yy + 108); ctx.restore(); });
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('began', 8), 'pop', { gain: 0.6 }); cue(tw - 1.0, 'slam', { gain: 0.5 }); cue(tw, 'slam', { gain: 0.7 }); }

  // ── 09 · "So next time you play a game city, remember how many people built it": sunset crowd ──
  { const st = cut(9), rm = Wd('remember', 9);
    add({ id: 'S09', at: st, note: 'sunset street: crowd waves, wide orbit, MADE BY PEOPLE banner', draw(lt, d, t, blit) {
      hideAll(); fin.forEach((a, i) => { a.group.visible = true; a.at(-5 + (i % 6) * 2, 0, -1 - Math.floor(i / 6) * 2.8).turn(180 + ((i * 29) % 24) - 12); a.set({ legs: 'stand', mood: 'happy', look: [0, 0], blink: 0, armL: [15, 20, 10], armR: [150 + 25 * Math.sin(t * 5 + i), 60, 20] }); }); const a = lerp(-0.5, 0.5, eio(clamp(lt / d)));
      shoot(STS, V3(Math.sin(a) * 18, 5.5, Math.cos(a) * 18 - 1), V3(Math.sin(a) * 18, 5.5, Math.cos(a) * 18 - 1), V3(0, 2.2, -4), V3(0, 2.2, -4), 0, { ...LOOK, exposure: 0.9 }, t, { fov: 44 }); blit();
      bannerPop('MADE BY PEOPLE', eob(seg(lt, rm - st - 0.1, rm - st + 0.35)), 330, '#FFE14D');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(rm, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
