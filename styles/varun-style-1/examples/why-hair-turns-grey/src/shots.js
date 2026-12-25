// WHY HAIR TURNS GREY (VarunStyle1): host + topic sign on the rooftop, and a giant glowing hair-follicle cut-away.
// Every shot keeps the camera FAR (host 3.6-4.3 m, follicle 8-13 m).
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as KIT from './core/intro.js';
import { follicle } from './core/follicle.js';
import { RealHost } from './core/realhost.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { LT = lt; dr(lt, d, t, blit); const f = Math.max(0, 1 - lt / 0.16); if (f > 0) { ctx.save(); ctx.globalAlpha = 0.55 * f; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); } if (lt < 0.45) { const a = 1 - lt / 0.45, y = lt / 0.45 * 1920; const gr = ctx.createLinearGradient(0, 0, 1080, 0); ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#B06BFF'].forEach((c, i) => gr.addColorStop(i / 5, c)); ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = gr; ctx.fillRect(0, y - 14, 1080, 28); ctx.restore(); } }; S.push(o); return o; }, cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40); let LT = 9;
  const LOOKS = {
    roof: { bloom: 0.3, bloomThreshold: 1.1, aperture: 0.0008, maxblur: 0.005, sat: 1.38, vignette: 0.25, exposure: 0.95 },
    fol: { bloom: 0.45, bloomThreshold: 1.1, aperture: 0.0004, maxblur: 0.003, sat: 1.4, vignette: 0.28, exposure: 0.95 },
  };
  const shoot = (sc, from, to, at, at2, k, look, t, { fov = 40, focus } = {}) => {
    const pf = fov * (1 - 0.09 * Math.max(0, 1 - LT / 0.3) ** 2); if (cam.fov !== pf) { cam.fov = pf; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); sc.scene.userData.camPos = cam.position;
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); sc.update(t);
    E.render(sc.scene, cam, { ...look, t, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  /** label pill pinned to a 3D point (clamped inside the Reels/Shorts safe zone) */
  const pill = (world, text, col = '#FFFFFF', dx = 0, dy = 0, a = 1) => {
    if (a <= 0) return; const p = world.clone().project(cam); let x = (p.x * 0.5 + 0.5) * 1080 + dx; let y = (-p.y * 0.5 + 0.5) * 1920 + dy;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 42px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.letterSpacing = '1px';
    const w = ctx.measureText(text).width + 74; x = Math.max(76, Math.min(960 - w, x)); y = Math.max(250, Math.min(1470, y));
    ctx.fillStyle = 'rgba(8,14,34,0.78)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 36, w, 72, 22); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 14, y, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, x + 38, y + 2); ctx.restore();
  };
  /** a bar meter (top of the frame, safe zone) */
  const meter = (label, v, col, a, y = 330) => {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,34,0.8)'; ctx.beginPath(); ctx.roundRect(120, y - 62, 840, 124, 30); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, 160, y - 24);
    ctx.textAlign = 'right'; ctx.fillStyle = col; ctx.fillText(Math.round(v * 100) + '%', 920, y - 24);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(160, y + 12, 760, 24, 12); ctx.fill(); const rg = ctx.createLinearGradient(160, 0, 920, 0); ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#B06BFF'].forEach((c, i) => rg.addColorStop(i / 5, c)); ctx.fillStyle = rg; ctx.beginPath(); ctx.roundRect(160, y + 12, Math.max(24, 760 * v), 24, 12); ctx.fill(); ctx.restore();
  };

  // ── worlds ───────────────────────────────────────────────────────────
  const R = KIT.roof(E), F = follicle(E);
  const host = new RealHost({ height: 1.68, outfit: { top: '#F3EFE7', bottom: '#1C2231' } });
  host.at(0.5, 0, 0); R.scene.add(host.group);
  const speak = (t) => 0.5 + 0.5 * Math.sin(t * 13), FACE = V3(0.3, 1.6, 4);
  const hostShot = (t, o = {}, look = FACE) => { host.group.visible = true; host.lookAt(look); host.set({ t, talk: speak(t), ...o }); };
  // topic sign texture (replaces the channel text on the roof sign)
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 1024, 640); gr.addColorStop(0, '#4A12C8'); gr.addColorStop(1, '#C21CD8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '900 150px Inter'; g.lineWidth = 16; g.strokeStyle = '#1A0850'; g.strokeText('THE YODA', 512, 210); g.fillStyle = '#FFFFFF'; g.fillText('THE YODA', 512, 210);
    g.font = '900 200px Inter'; g.strokeText('LABS', 512, 400); g.fillStyle = '#FFE14D'; g.fillText('LABS', 512, 400); g.strokeStyle = '#FFE14D'; g.lineWidth = 8; g.setLineDash([22, 14]); g.strokeRect(34, 34, 956, 572); g.setLineDash([]);
    g.fillStyle = '#FFFFFF'; g.font = '900 56px Inter'; g.fillText('WHY HAIR GOES GREY?', 512, 550); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; R.panel.material.map = tx; R.panel.material.needsUpdate = true; }
  R.globe.visible = false;
  const brown = () => 1, noneAbove = (a0) => (a) => (a < a0 ? 1 : 0);
  const setF = (o) => Object.assign(F, { pig: brown, mel: 1, stem: 1, ox: 0, gran: 1, scat: 0 }, o);

  // ── 00 · "Your hair isn't turning grey. It's losing its color.": crane down to the host and the topic sign ──
  { const st = 0;
    add({ id: 'S00', at: st, note: 'rooftop: crane down to the host in front of the WHY HAIR GOES GREY? sign', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.sign.position.set(-0.9, 0, -10); R.sign.scale.setScalar(1.3); R.sign.rotation.y = 0; host.at(0.5, 0, 0);
      R.rim.material.emissiveIntensity = lerp(0.6, 2.6, eo(seg(lt, 0.3, 1.2)));
      hostShot(t, { armR: [72, 12, 18] }, V3(1.35, 3.0, 0));
      shoot(R, V3(0.8, 5.2, 7.2), V3(0.3, 1.55, 2.9), V3(0, 2.4, -1), V3(0, 2.2, -2), k, LOOKS.roof, t, { fov: 42, focus: 4 }); blit();
    } });
    cue(0.04, 'whoosh', { gain: 0.7 }); cue(Wd('losing', 0), 'ding', { gain: 0.8 }); }

  // ── 01 · "Every hair grows from a tiny pocket in your skin, called a follicle": the whole cut-away ──
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'giant glowing follicle cut-away: hair above the skin, pocket below; slow push in, far', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setF({ gran: 0.15, stem: 1, mel: 1 });
      shoot(F, V3(0.8, 0.9, 14.5), V3(-0.4, 0.5, 11.8), V3(0, -1.20, 0), V3(0, -1.10, 0), k, LOOKS.fol, t, { fov: 42 }); blit();
      pill(V3(0, -1.0, 0.8), 'FOLLICLE', '#FF9FD0', 90, 120, seg(lt, Wd('follicle', 1) - st, Wd('follicle', 1) - st + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('follicle', 1), 'ding', { gain: 0.7 }); }

  // ── 02 · "pigment cells paint each new hair, like a printer loading ink": granules stream into a brown strand ──
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'orange pigment cells squirt brown granules into the growing strand', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setF({ gran: 1 });
      shoot(F, V3(-1.6, -0.9, 10.5), V3(1.0, -0.6, 9.0), V3(0, -2.00, 0), V3(0, -1.50, 0), k, LOOKS.fol, t, { fov: 42 }); blit();
      pill(V3(0.5, -1.0, 0.6), 'PIGMENT CELLS', '#FF8A1F', 60, -90, seg(lt, Wd('pigment', 2) - st, Wd('pigment', 2) - st + 0.3));
      pill(V3(0, 0.5, 0.2), 'PRINTER INK', '#FFFFFF', 100, 0, seg(lt, Wd('printer', 2) - st, Wd('printer', 2) - st + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('pigment', 2), 'pop', { gain: 0.7 }); cue(Wd('ink', 2), 'sparkle', { gain: 0.9 }); }

  // ── 03 · "Those cells are refilled by stem cells, a tiny color reserve": yellow stem cells glow and refill ──
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'yellow stem cells glow in the bulge and drip colour down to the pigment cells', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setF({ gran: 0.8 });
      shoot(F, V3(1.2, 0.6, 11.4), V3(-0.8, 0.2, 9.6), V3(0, -0.80, 0), V3(0, -1.30, 0), k, LOOKS.fol, t, { fov: 42 }); blit();
      pill(V3(0.5, 0.9, 0.5), 'STEM CELLS', '#FFE14D', 70, -80, seg(lt, Wd('stem', 3) - st, Wd('stem', 3) - st + 0.3));
      meter('COLOR RESERVE', 1, '#FFE14D', seg(lt, Wd('reserve', 3) - st - 0.1, Wd('reserve', 3) - st + 0.3));
    } });
    cue(st, 'slide', { gain: 0.5 }); cue(Wd('stem', 3), 'ding', { gain: 0.7 }); cue(Wd('reserve', 3), 'sparkle', { gain: 0.9 }); }

  // ── 04 · "with age, stress and genes, that reserve slowly runs out": stem cells dim and drift away ──
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'stem cells fade and drift off, the reserve meter drains, the strand colour thins', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), run = eio(seg(t, Wd('slowly', 4) - 0.9, Wd('out', 4) + 0.2)); const stem = lerp(1, 0.1, run);
      setF({ stem, mel: lerp(1, 0.6, run), gran: lerp(0.9, 0.35, run), pig: (a) => (a < 0.5 ? lerp(1, 0.45, run) : 1) });
      shoot(F, V3(-1.0, 0.8, 11.8), V3(0.8, 0.3, 10.2), V3(0, -1.00, 0), V3(0, -1.10, 0), k, LOOKS.fol, t, { fov: 42 }); blit();
      meter('COLOR RESERVE', stem, run > 0.6 ? '#FF4B6B' : '#FFE14D', 1);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('runs', 4), 'thud', { gain: 0.7 }); }

  // ── 05 · "Oxidative stress, like built-up peroxide, damages the pigment cells too": red sparks, cells go grey ──
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'red sparks swirl around the bulb; the orange pigment cells turn dull grey', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), ox = eio(seg(t, Wd('oxidative', 5) - 0.1, Wd('peroxide', 5) + 0.2)), dm = eio(seg(t, Wd('peroxide', 5), Wd('damages', 5) + 0.8));
      setF({ stem: 0.1, ox, mel: lerp(0.6, 0.0, dm), gran: lerp(0.35, 0.05, dm), pig: (a) => (a < 0.5 ? 0.45 : 1) });
      shoot(F, V3(1.4, -0.8, 10.4), V3(-0.6, -0.9, 9.0), V3(0, -2.10, 0), V3(0, -1.90, 0), k, LOOKS.fol, t, { fov: 42 }); blit();
      pill(V3(0, -1.0, 0.8), 'OXIDATIVE STRESS', '#FF4B5C', -40, -150, seg(lt, Wd('oxidative', 5) - st, Wd('oxidative', 5) - st + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('oxidative', 5), 'pop', { gain: 0.8 }); cue(Wd('damages', 5), 'thud', { gain: 0.8 }); }

  // ── 06 · "No pigment, and the new hair grows out clear": the strand turns clear from the bulb upward ──
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'no granules; new hair emerges pale and clear and the brown part is pushed up and out', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), cl = eio(seg(t, Wd('clear', 6) - 1.4, Wd('clear', 6) + 0.2));
      setF({ stem: 0.05, mel: 0, gran: 0, ox: 0.3, pig: (a) => { const shift = cl * 0.62; return a < shift ? 0 : 1; } });
      shoot(F, V3(0, 0.6, 13.0), V3(0, 1.4, 10.6), V3(0, -0.50, 0), V3(0, 0.10, 0), k, LOOKS.fol, t, { fov: 42 }); blit();
      pill(V3(0, 0.6, 0.4), 'NO PIGMENT = CLEAR', '#F3F5FB', 90, 40, seg(lt, Wd('clear', 6) - st - 0.5, Wd('clear', 6) - st - 0.1));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('clear', 6), 'sparkle', { gain: 0.9 }); }

  // ── 07 · "It looks grey or white because clear hair scatters light": light beams scatter inside the clear strand ──
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'above the skin: a clear strand; light beams enter and scatter into a white glow', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), sc = eo(seg(t, Wd('scatters', 7) - 0.8, Wd('scatters', 7) + 0.1));
      setF({ stem: 0.05, mel: 0, gran: 0, pig: noneAbove(-1), scat: sc });
      shoot(F, V3(0, 3.0, 12.6), V3(0, 3.0, 10.4), V3(0, 1.50, 0), V3(0, 1.50, 0), k, { ...LOOKS.fol, bloom: 0.6 }, t, { fov: 42 }); blit();
      pill(V3(0.3, 3.45, 0.4), 'SCATTERS LIGHT', '#FFF3B0', 80, -130, seg(lt, Wd('scatters', 7) - st, Wd('scatters', 7) - st + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('scatters', 7), 'sparkle', { gain: 1.0 }); }

  // ── 08 · "Genes decide when. Many people see their first grey in their thirties": host + age timeline ──
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'host on the roof; a timeline of ages fills to the thirties', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.sign.position.set(0, 0, -8); R.sign.scale.setScalar(1.0); R.sign.rotation.y = 0; host.at(0, 0, 0); R.rim.material.emissiveIntensity = 1.8;
      hostShot(t, { armR: [20, 24, 30] });
      shoot(R, V3(0.2, 1.62, 4.3), V3(0.05, 1.6, 3.7), V3(0, 1.55, 0), V3(0, 1.55, 0), k, LOOKS.roof, t, { fov: 42, focus: 4.0 }); blit();
      const a = eob(seg(t, Wd('genes', 8) - 0.05, Wd('genes', 8) + 0.3)), fill = eio(seg(t, Wd('thirties', 8) - 1.2, Wd('thirties', 8) + 0.1));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(100, 250, 880, 190, 36); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.roundRect(150, 350, 780, 26, 13); ctx.fill(); const g = ctx.createLinearGradient(150, 0, 930, 0); g.addColorStop(0, '#5A3418'); g.addColorStop(0.6, '#8C8C94'); g.addColorStop(1, '#F3F5FB'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(150, 350, Math.max(26, 780 * fill * 0.6), 26, 13); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ['20s', '30s', '40s', '50s'].forEach((s, i) => ctx.fillText(s, 150 + i * 260, 408));
        ctx.fillStyle = '#FFE14D'; ctx.font = '900 46px Inter'; ctx.fillText('FIRST GREYS: OFTEN THE 30s', 540, 298); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('thirties', 8), 'ding', { gain: 0.8 }); }

  // ── 09 · "Stress can speed it up, and some studies show it can even reverse": colour creeps back into the strand ──
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'follicle again: sparks fade, pigment cells relight and the strand regains colour from the bulb up', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), rv = eio(seg(t, Wd('reverse', 9) - 0.9, Wd('reverse', 9) + 0.7)), ox = 1 - eio(seg(t, Wd('reverse', 9) - 1.2, Wd('reverse', 9) - 0.2));
      setF({ stem: lerp(0.15, 0.7, rv), mel: lerp(0.1, 0.9, rv), gran: lerp(0, 0.9, rv), ox: ox * 0.9, pig: (a) => (a < 0.35 * rv ? 1 : (a < 0.62 ? 0 : 1)) });
      shoot(F, V3(-1.2, 0.5, 12.2), V3(0.9, 0.2, 10.2), V3(0, -0.90, 0), V3(0, -1.10, 0), k, LOOKS.fol, t, { fov: 42 }); blit();
      pill(V3(0.5, -1.2, 0.6), 'COLOR COMES BACK', '#7DFFB0', 40, -120, seg(lt, Wd('reverse', 9) - st, Wd('reverse', 9) - st + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('speed', 9), 'pop', { gain: 0.6 }); cue(Wd('reverse', 9), 'sparkle', { gain: 1.0 }); }

  // ── 10 · "So grey hair isn't dirty or old. It's just color that stopped loading.": host, final wide shot ──
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'host in front of the lit sign; a COLOR LOADING bar stalls', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.sign.position.set(0, 0, -8); R.sign.scale.setScalar(1.0); R.sign.rotation.y = 0; host.at(0, 0, 0); R.rim.material.emissiveIntensity = 1.8 + Math.sin(t * 4) * 0.8;
      hostShot(t, { armR: [lerp(-20, 28, eio(seg(lt, 0.2, 1.0))), 30, 40] });
      shoot(R, V3(-0.15, 1.62, 4.2), V3(0.05, 1.6, 3.6), V3(0, 1.55, 0), V3(0, 1.55, 0), k, LOOKS.roof, t, { fov: 42, focus: 3.9 }); blit();
      const a = eob(seg(t, Wd('loading', 10) - 0.3, Wd('loading', 10) + 0.2)); const p = 0.58 + 0.1 * Math.sin(t * 2) * (1 - a * 0.3);
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(120, 250, 840, 150, 34); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 46px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('COLOR LOADING…', 160, 295);
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.roundRect(160, 342, 760, 26, 13); ctx.fill(); ctx.fillStyle = '#FFE14D'; ctx.beginPath(); ctx.roundRect(160, 342, 760 * p, 26, 13); ctx.fill(); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('loading', 10), 'tock', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
