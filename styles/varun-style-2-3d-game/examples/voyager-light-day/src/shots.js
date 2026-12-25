// VOYAGER 1 IS ONE LIGHT-DAY AWAY (VarunStyle2-3DGame): deep-space worlds + space kit, game HUD overlays.
// Punch on every cut (flash + rainbow sweep + fov pop). Camera FAR. Overlays stay above y 1230 except captions.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as G from './core/game.js';
import * as S2 from './core/space.js';
import { Actor } from './core/actor.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const RAINBOW = ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#B06BFF'];

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  let LT = 9;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { LT = lt; dr(lt, d, t, blit); const f = Math.max(0, 1 - lt / 0.1); if (f > 0 && o.at > 0) { ctx.save(); ctx.globalAlpha = 0.5 * f; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    if (lt < 0.45 && o.at > 0) { const a = 1 - lt / 0.45, y = lt / 0.45 * 1920, gr = ctx.createLinearGradient(0, 0, 1080, 0); RAINBOW.forEach((c, i) => gr.addColorStop(i / 5, c)); ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = gr; ctx.fillRect(0, y - 14, 1080, 28); ctx.restore(); } }; S.push(o); return o; };
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(44);
  const LOOK = { bloom: 0.55, bloomThreshold: 1.0, aperture: 0, sat: 1.4, vignette: 0.24, exposure: 1.0, contrast: 0.25 };
  const shoot = (w, from, to, at, at2, k, t, { fov = 44, look = LOOK, shake = 0 } = {}) => {
    const pf = fov * (1 - 0.09 * Math.max(0, 1 - LT / 0.3) ** 2); if (cam.fov !== pf) { cam.fov = pf; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); cam.position.copy(mix(from, to, k)); if (shake) cam.position.add(V3(Math.sin(t * 61) * shake, Math.cos(t * 53) * shake, 0)); cam.lookAt(at2 ? mix(at, at2, k) : at); cam.updateMatrixWorld();
    w.update(t); E.render(w.scene, cam, { ...look, t });
  };
  // ── HUD ──
  const pill = (world, text, col = '#FFFFFF', dx = 0, dy = 0, a = 1) => {
    if (a <= 0) return; const p = world.clone().project(cam); let x = (p.x * 0.5 + 0.5) * 1080 + dx, y = (-p.y * 0.5 + 0.5) * 1920 + dy;
    ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.font = '800 44px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const w = ctx.measureText(text).width + 74; x = Math.max(76, Math.min(960 - w, x - w / 2)); y = Math.max(250, Math.min(1230, y));
    ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 38, w, 76, 24); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 14, y, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, x + 38, y + 2); ctx.restore();
  };
  const bannerPop = (text, a, y = 330, col = '#FFE14D', size = 112) => { if (a <= 0) return; ctx.save(); ctx.translate(540, y); const s = 0.8 + 0.2 * Math.min(1, a); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${size}px Inter`; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#0B1030'; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore(); };
  const panel = (title, sub, a, y = 330, col = '#FFE14D', size = 96) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(70, y - 75, 940, sub ? 235 : 150, 36); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.font = `900 ${size}px Inter`; ctx.fillText(title, 540, y + 34); if (sub) { ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px Inter'; ctx.letterSpacing = '2px'; ctx.fillText(sub, 540, y + 118); } ctx.restore(); };
  /** rainbow dial: fraction k, big text, small label */
  const dial = (k, big, label, a, cy = 500, r = 175) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.translate(540, cy);
    ctx.fillStyle = 'rgba(8,14,34,0.8)'; ctx.beginPath(); ctx.roundRect(-r - 190, -r - 45, 2 * r + 380, 2 * r + 150, 44); ctx.fill();
    const gr = ctx.createLinearGradient(-r, 0, r, 0); RAINBOW.forEach((c, i) => gr.addColorStop(i / 5, c)); ctx.lineWidth = 32; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
    ctx.strokeStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * clamp(k, 0.001, 1))); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFE14D'; ctx.font = '900 130px Inter'; ctx.fillText(big, 0, 8); ctx.fillStyle = '#FFFFFF'; ctx.font = '800 38px Inter'; ctx.fillText(label, 0, r + 55); ctx.restore(); };
  const speedLines = (a, t) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = 0.4 * a; ctx.strokeStyle = '#BFEFFF'; ctx.lineWidth = 4; for (let i = 0; i < 16; i++) { const y = 880 + G.rnd(i) * 400, x = ((G.rnd(i + 3) * 1400 + t * 2400) % 1600 + 1600) % 1600 - 300, l = 130 + G.rnd(i + 9) * 240; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke(); } ctx.restore(); };
  const tint = (col, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };
  const T0 = (w, line, st, o = 0) => Wd(w, line) - st + o;
  const pop = (lt, at) => eob(seg(lt, at, at + 0.32));

  // ── worlds ──
  const mkW = (seed, key) => S2.space(E, { seed, key });
  const A = mkW(1), va = S2.voyager(); A.scene.add(va); const ea = S2.earth(0.28); ea.position.set(-9, 7, -40); A.scene.add(ea);
  const B = mkW(2), eb = S2.earth(1.35), vb = S2.voyager(); eb.position.set(-1.7, -0.3, 0); vb.position.set(1.6, 3.15, 0); vb.scale.setScalar(0.52); vb.rotation.set(0, 0.35, 0.75); B.scene.add(eb, vb);
  const bA = V3(-1.15, 0.75, 0.4), bB = V3(1.15, 2.8, 0.2), bOut = S2.beam(bA, bB, '#8FF4FF', 0.07), bBack = S2.beam(bB, bA, '#FFD23F', 0.07); B.scene.add(bOut, bBack);
  const C = mkW(3, [0, 8, 5]), sc = S2.sun(1.55), ec = S2.earth(0.85); sc.position.set(-1.3, 3.3, -1); ec.position.set(1.6, -0.4, 0); C.scene.add(sc, ec); const cb = S2.beam(V3(-0.65, 2.35, -0.6), V3(1.35, 0.2, 0.2), '#FFE27A', 0.08); C.scene.add(cb);
  const D = mkW(4, [0, 10, 4]), map = S2.solarMap(); D.scene.add(map); const vd = S2.voyager(); vd.scale.setScalar(0.62); vd.position.set(0, 1.2, -17); vd.rotation.set(0.5, 1.2, 0); D.scene.add(vd); const trail = S2.beam(V3(0, 0, -2.6), V3(0, 1.1, -16), '#FF4D8D', 0.09); D.scene.add(trail);
  const F = mkW(5), ve = S2.voyager(); F.scene.add(ve); const streak = []; { const geo = new THREE.BoxGeometry(1, 0.035, 0.035); for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ['#8FF4FF', '#FFFFFF', '#C79BFF'][i % 3], transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.x = 1.5 + G.rnd(i) * 4; m.userData = { y: -9 + G.rnd(i + 1) * 20, z: -14 + G.rnd(i + 2) * 18, o: G.rnd(i + 3) * 60 }; F.scene.add(m); streak.push(m); } }
  const H = mkW(6, [0, -8, 6]), hs = S2.shell(17, '#2FD8FF'), hs2 = S2.shell(16.2, '#B04DFF'), hsun = S2.sun(0.6), vh = S2.voyager(); hs.position.set(0, -17.5, -6); hs2.position.copy(hs.position); hsun.position.set(-1.8, -6.0, -2); vh.scale.setScalar(0.62); H.scene.add(hs, hs2, hsun, vh); const burst = S2.glow('#FFFFFF', 7, 0); H.scene.add(burst);
  const R = mkW(7, [-4, 5, 10]), rec = S2.record(2.15), vr = S2.voyager(); vr.position.set(3.2, 0.6, -12); vr.rotation.set(0.2, -0.5, 0.3); R.scene.add(rec, vr);
  const I = mkW(8), vi = S2.voyager(); vi.position.set(1.2, 0.9, -1); vi.scale.setScalar(0.8); vi.rotation.set(0, 0.5, 0.65); I.scene.add(vi);
  const packets = []; for (let i = 0; i < 46; i++) { const c = ['#38E070', '#18E0FF', '#FFE14D'][i % 3], m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.85 })); I.scene.add(m); packets.push(m); }
  const waves = []; for (let i = 0; i < 5; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.016, 8, 96), new THREE.MeshBasicMaterial({ color: '#FF9A4D', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); I.scene.add(w); waves.push(w); }
  const J = mkW(9, [-6, 8, 8]), ant = S2.antenna(); J.scene.add(ant); const warm = new THREE.PointLight('#FFB066', 16, 22, 1.8); warm.position.set(3, 3, 5); J.scene.add(warm);
  const crew = [new Actor({ top: '#FF4DA6', bottom: '#2D6BFF', shoes: '#FFFFFF', skin: '#9A6A4A', hair: '#14100E', hairStyle: 'short', sleeve: 'short', glasses: true }), new Actor({ top: '#18B7E8', bottom: '#1B1F3A', shoes: '#FFFFFF', skin: '#F2C9A0', hair: '#6B3A1E', hairStyle: 'buzz', sleeve: 'short' })]; crew.forEach((a) => J.scene.add(a.group));
  const K = mkW(10), vk = S2.voyager(); K.scene.add(vk); const kg = S2.glow('#8FF4FF', 3, 0); K.scene.add(kg);

  // ── 00 · hook: the probe drifts past, 1 LIGHT-DAY slams in ──
  { const st = cut(0), ld = Wd('light', 0);
    add({ id: 'S00', at: st, note: 'deep space: Voyager drifts and turns, title, 1 LIGHT-DAY slam', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); va.position.set(lerp(-0.6, 0.4, k), lerp(0.2, -0.1, k), 0); va.rotation.set(0.12 + 0.1 * Math.sin(t * 0.6), lerp(-0.5, 0.55, k), 0.28); ea.userData.spin(t);
      shoot(A, V3(-7, 2.5, 17), V3(1.5, 0.5, 15), V3(0, 0.5, 0), V3(0.3, 0.4, 0), k, t, { shake: lt > ld - st && lt < ld - st + 0.35 ? 0.09 : 0 }); blit();
      bannerPop('VOYAGER 1', lt < ld - st ? eob(clamp(0.55 + lt * 2)) : 0, 360, '#FFFFFF', 128);
      pill(V3(0, 3.6, 0), 'LAUNCHED 1977', '#FF8A1F', 0, -20, lt < ld - st ? pop(lt, T0('nineteen', 0, st)) : 0);
      panel('1 LIGHT-DAY', 'FROM EARTH', pop(lt, ld - st - 0.05), 360, '#FFE14D', 128);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('nineteen', 0), 'pop', { gain: 0.6 }); cue(ld, 'slam', { gain: 0.8 }); }

  // ── 01 · light needs a full day ──
  { const st = cut(1), full = Wd('full', 1);
    add({ id: 'S01', at: st, note: 'Earth to probe: cyan light beam crawls up, 0 to 24 h dial', draw(lt, d, t, blit) {
      eb.userData.spin(t); const k = clamp((lt - 0.25) / (d - 0.45)); bBack.visible = false; bOut.userData.set(0, Math.max(0.001, k)); vb.rotation.y = 0.35 + 0.15 * Math.sin(t);
      shoot(B, V3(-1.2, 0.9, 23), V3(0.8, 1.2, 21), V3(0, 1.8, 0), null, eo(clamp(lt / d)), t); blit();
      dial(k, `${Math.round(24 * k)}h`, 'LIGHT TRAVEL TIME', pop(lt, 0.1), 405, 112);
      pill(V3(-1.7, -1.75, 0), 'EARTH', '#18B7E8', 0, 0, pop(lt, 0.2)); pill(V3(2.3, 1.5, 0), 'VOYAGER 1', '#FFE14D', 0, 0, pop(lt, full - st - 0.2));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('light', 1), 'zip', { gain: 0.5 }); cue(full, 'ding', { gain: 0.7 }); }

  // ── 02 · sunlight: 8 minutes ──
  { const st = cut(2), em = Wd('eight', 2);
    add({ id: 'S02', at: st, note: 'Sun to Earth: gold beam lands, 8 MINUTES', draw(lt, d, t, blit) {
      sc.userData.spin(t); ec.userData.spin(t); const k = clamp(lt / Math.max(0.5, em - st + 0.1)); cb.userData.set(0, Math.max(0.001, eio(k)));
      shoot(C, V3(2, 0.5, 22), V3(0, 1.0, 19), V3(0, 1.5, 0), null, eo(clamp(lt / d)), t, { look: { ...LOOK, bloom: 0.45 } }); blit();
      panel(`${Math.round(8 * eio(k))} MIN`, 'SUN TO EARTH', pop(lt, 0.08), 340, '#FFE14D', 120);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(em, 'ding', { gain: 0.8 }); }

  // ── 03 · 26 billion km: pull back across the planets ──
  { const st = cut(3), bil = Wd('billion', 3);
    add({ id: 'S03', at: st, note: 'solar-system map pull-back, pink trail out to the probe, distance counter', draw(lt, d, t, blit) {
      map.userData.spin(t + 3); const k = eio(clamp(lt / (d * 0.8))), tr = eo(clamp((lt - 0.15) / Math.max(0.6, bil - st))); trail.userData.set(0, Math.max(0.001, tr)); vd.visible = tr > 0.85; vd.rotation.y = 1.2 + t * 0.25;
      shoot(D, V3(0, 12, 12), V3(0, 34, 24), V3(0, 0, -1), V3(0, 0, -6.5), k, t); blit();
      panel(`${Math.round(26 * tr)} BILLION`, 'KILOMETERS FROM EARTH', pop(lt, 0.08), 340, '#FF7AB0', 108);
      pill(V3(0, 0, 3.4), 'THE PLANETS', '#5B8CFF', 0, 40, pop(lt, 0.5)); pill(V3(0, 1.2, -17), 'VOYAGER 1', '#FFE14D', 220, 20, pop(lt, bil - st));
    } });
    cue(st, 'whoosh', { gain: 0.7 }); cue(bil, 'slam', { gain: 0.7 }); }

  // ── 04 · 17 km/s ──
  { const st = cut(4), sv = Wd('seventeen', 4);
    add({ id: 'S04', at: st, note: 'side chase: star streaks, speed dial 17 km/s', draw(lt, d, t, blit) {
      streak.forEach((m) => { const u = m.userData; m.position.set(((u.o + t * 34) % 60) - 30, u.y, u.z); }); ve.position.set(0.15 * Math.sin(t * 9), -1.6 + 0.08 * Math.sin(t * 13), 0); ve.rotation.set(0.15 * Math.sin(t * 1.4), 0.25, 0.1);
      shoot(F, V3(-4, 1.5, 20), V3(2, 0.8, 18), V3(0, 0.9, 0), null, eo(clamp(lt / d)), t, { shake: 0.025 }); blit();
      speedLines(eob(seg(lt, 0.1, 0.5)), t); const v = 17 * eo(seg(lt, Math.max(0.05, sv - st - 0.25), sv - st + 0.5));
      dial(v / 20, String(Math.round(v)), 'KILOMETERS PER SECOND', pop(lt, 0.08), 450, 155);
    } });
    cue(st, 'zip', { gain: 0.8 }); cue(sv, 'ding', { gain: 0.7 }); }

  // ── 05 · 2012: interstellar space ──
  { const st = cut(5), is = Wd('interstellar', 5), yr = Wd('twenty', 5);
    add({ id: 'S05', at: st, note: 'heliopause shell: probe climbs through it, flash, INTERSTELLAR SPACE', draw(lt, d, t, blit) {
      hs.userData.tick(t); hs2.userData.tick(t + 2); hsun.userData.spin(t); const crossAt = Math.max(1, is - st - 0.1), k = clamp(lt / (crossAt * 1.7)); vh.position.set(lerp(-1.2, 1.0, k), lerp(-3.6, 2.6, k), -1); vh.rotation.set(0.2, 0.5, 0.9 + 0.1 * Math.sin(t));
      burst.position.set(vh.position.x, -0.5, -0.8); burst.material.opacity = Math.max(0, 1 - Math.abs(lt - crossAt * 0.85) * 3);
      shoot(H, V3(-2, 0.5, 21), V3(1, 0.2, 19), V3(0, 0, -2), null, eo(clamp(lt / d)), t); blit();
      panel('2012', 'FIRST SPACECRAFT THERE', pop(lt, yr - st - 0.05), 340, '#FFE14D', 128);
      pill(V3(0, 2.0, -1), 'INTERSTELLAR SPACE', '#18E0FF', 0, -170, pop(lt, is - st)); pill(V3(0, -3.6, -1), "THE SUN'S BUBBLE", '#B06BFF', 120, 0, pop(lt, 0.4));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(yr, 'pop', { gain: 0.6 }); cue(is, 'sparkle', { gain: 0.8, dur: 1.0 }); cue(is, 'slam', { gain: 0.5 }); }

  // ── 06 · the golden record ──
  { const st = cut(6), gr = Wd('greetings', 6), ff = Wd('fifty', 6);
    add({ id: 'S06', at: st, note: 'golden record turns toward camera, greetings pop, 55 LANGUAGES', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); rec.position.set(0, -0.1, 0); rec.rotation.set(-0.12 + 0.08 * Math.sin(t * 0.8), lerp(-0.85, 0.3, k), t * 0.12); vr.rotation.y = -0.5 + t * 0.05;
      shoot(R, V3(0, 0, 19), V3(0, 0.3, 16), V3(0, 0.2, 0), null, k, t, { look: { ...LOOK, bloom: 0.12, exposure: 0.82 } }); blit();
      if (lt < ff - st - 0.05) panel('GOLDEN RECORD', null, pop(lt, T0('golden', 6, st, -0.05)), 320, '#FFD23F', 92); else panel('55 LANGUAGES', 'GREETINGS ON THE RECORD', pop(lt, ff - st - 0.05), 340, '#FFD23F', 104);
      const g = [['HELLO', -270, 570], ['HOLA', 270, 550], ['BONJOUR', -280, 900], ['नमस्ते', 290, 960], ['你好', 250, 440]]; g[4] = ['你好', 30, 650];
      g.forEach(([w, dx, y], i) => pill(V3(0, 0, 0), w, RAINBOW[i + 1], dx, 0 + y - 960 + 8 * Math.sin(t * 4 + i), pop(lt, gr - st + i * 0.22)));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('golden', 6), 'sparkle', { gain: 0.7, dur: 0.9 }); for (let i = 0; i < 5; i++) cue(gr + i * 0.22, 'pop', { gain: 0.4 }); cue(ff, 'ding', { gain: 0.7 }); }

  // ── 07 · command out, answer back: 2 days ──
  { const st = cut(7), an = Wd('answer', 7), two = Wd('two', 7);
    add({ id: 'S07', at: st, note: 'Earth to probe and back: DAY 1 out, DAY 2 return', draw(lt, d, t, blit) {
      eb.userData.spin(t); const k1 = clamp((lt - 0.15) / Math.max(0.5, an - st - 0.15)), k2 = clamp((lt - (an - st)) / Math.max(0.5, two - an + 0.35));
      bBack.visible = k2 > 0; bOut.userData.set(Math.max(0, k1 - 0.35 - k2), Math.max(0.001, k1), k1 < 1 ? k1 : 0); bBack.userData.set(Math.max(0, k2 - 0.35), Math.max(0.001, k2));
      shoot(B, V3(1.4, 1.0, 22), V3(-0.8, 1.3, 21), V3(0, 1.8, 0), null, eo(clamp(lt / d)), t); blit();
      panel(k2 >= 0.98 ? '2 DAYS' : k2 > 0 ? 'DAY 2' : 'DAY 1', k2 > 0 ? 'ANSWER COMING BACK' : 'COMMAND GOING OUT', pop(lt, 0.08), 340, k2 > 0 ? '#FFD23F' : '#8FF4FF', 120);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('command', 7), 'zip', { gain: 0.5 }); cue(an, 'zip', { gain: 0.5 }); cue(two, 'ding', { gain: 0.8 }); }

  // ── 08 · the data went silent, a faint signal remains ──
  { const st = cut(8), si = Wd('silent', 8), fa = Wd('faint', 8);
    add({ id: 'S08', at: st, note: 'data cubes stream from the dish, stop at SILENT (red); faint orange rings remain', draw(lt, d, t, blit) {
      const src = V3(0.0, 0.1, -0.6), dst = V3(-3.4, -3.6, 4), stop = si - st - 0.25; vi.rotation.y = 0.5 + 0.1 * Math.sin(t * 0.7);
      packets.forEach((m, i) => { const born = i * 0.07 - 1.4, f = ((((lt - born) / 1.7) % 1) + 1) % 1, left = lt - f * 1.7; m.visible = lt > born && left < stop; m.position.copy(src).lerp(dst, f).add(V3(Math.sin(i * 7) * 0.35, Math.cos(i * 5) * 0.35, 0)); m.rotation.set(t * 3 + i, t * 2, 0); m.scale.setScalar(0.7 + f * 0.5); });
      const dir = dst.clone().sub(src).normalize(); waves.forEach((w, i) => { const f = ((lt * 0.55 + i / 5) % 1); w.visible = lt > fa - st - 0.15; w.position.copy(src).addScaledVector(dir, f * 7); w.quaternion.setFromUnitVectors(V3(0, 0, 1), dir); w.scale.setScalar(0.3 + f * 1.7); w.material.opacity = 0.75 * (1 - f); });
      shoot(I, V3(-2, 0.5, 21), V3(2, 0.8, 19), V3(0, 0.4, 0), null, eo(clamp(lt / d)), t, { shake: lt > si - st && lt < si - st + 0.4 ? 0.12 : 0 }); blit();
      tint('#FF1A2E', lt > si - st && lt < fa - st ? 0.14 + 0.07 * Math.sin(t * 14) : 0);
      if (lt < si - st) panel('DATA', '14 NOVEMBER 2026', pop(lt, 0.1), 340, '#38E070', 120); else if (lt < fa - st) panel('DATA: SILENT', 'NO SCIENCE DATA', pop(lt, si - st), 340, '#FF5A4D', 104); else panel('SIGNAL: FAINT', 'CARRIER SIGNAL STILL THERE', pop(lt, fa - st), 340, '#FF9A4D', 104);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(si, 'alarm', { gain: 0.4, dur: 1.0 }); cue(si, 'slam', { gain: 0.6 }); cue(fa, 'pop', { gain: 0.6 }); cue(fa + 0.5, 'pop', { gain: 0.4 }); }

  // ── 09 · NASA is hunting the fault ──
  const fromW = Wd('one', 9);
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'night hill: big antenna, two engineers, FINDING THE FAULT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); ant.userData.aim(lerp(0.75, 1.0, k), -0.5); ant.userData.lamp.visible = Math.sin(t * 9) > -0.3;
      crew.forEach((a, i) => { a.at(i ? 2.4 : -2.2, 0, 4.2).turn(i ? 165 : 195); a.set({ legs: 'stand', mood: 'determined', look: [0, 0], blink: 0, armL: [15, 20, 10], armR: i ? [140 + 8 * Math.sin(t * 4), 40, 15] : [20, 30, 10] }); });
      shoot(J, V3(7, 2.4, 21), V3(1, 2.8, 18.5), V3(0, 3.8, 0), V3(0, 4.2, 0), k, t, { look: { ...LOOK, exposure: 0.72, bloom: 0.25 } }); blit();
      panel('FINDING THE FAULT', 'NASA IS INVESTIGATING', pop(lt, T0('hunting', 9, st, -0.1)), 340, '#18E0FF', 80);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('fault', 9), 'pop', { gain: 0.6 }); }

  // ── 10 · ...from one light-day away: pull back to a tiny dot ──
  { const st = fromW - 0.08;
    add({ id: 'S10', at: st, note: 'long pull-back from the probe to a tiny glowing dot', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.max(0.5, d - 0.35))); vk.rotation.set(0.15, 0.4 + t * 0.15, 0.4); kg.material.opacity = seg(k, 0.4, 0.9) * (0.75 + 0.25 * Math.sin(t * 6));
      shoot(K, V3(-3.5, 1.8, 19), V3(-8, 6, 95), V3(0, 0, 0), null, k, t, { look: { ...LOOK, bloom: 0.3, exposure: 0.85 } }); blit();
      panel('1 LIGHT-DAY', 'AWAY', pop(lt, 0.15), 360, '#FFE14D', 128);
    } });
    cue(st, 'whoosh', { gain: 0.7 }); cue(Wd('away', 9), 'sparkle', { gain: 0.6, dur: 1.0 }); }

  return { shots: S, cues: CUES };
}
