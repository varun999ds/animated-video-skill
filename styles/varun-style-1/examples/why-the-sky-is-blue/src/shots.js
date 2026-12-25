// WHY THE SKY IS BLUE (VarunStyle1): host + channel sign, a glowing atmosphere lab (prism, molecules, red and blue rays) and the harbor in day and sunset.
// Punch + rainbow pass (STYLE.md section 13). Camera FAR in every shot (host 3.6-4.3 m, lab 13-15 m).
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as SC from './core/scenes.js';
import * as KIT from './core/intro.js';
import { atmoLab } from './core/atmo.js';
import { RealHost } from './core/realhost.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const RAINBOW = ['#FF2D2D', '#FF8A1F', '#FFE14D', '#38E070', '#18B7E8', '#B06BFF'];

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  let LT = 9;
  // every cut gets the punch: white flash, rainbow sweep line, field-of-view pop (see shoot)
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { LT = lt; dr(lt, d, t, blit); const f = Math.max(0, 1 - lt / 0.16); if (f > 0) { ctx.save(); ctx.globalAlpha = 0.55 * f; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    if (lt < 0.45) { const a = 1 - lt / 0.45, y = lt / 0.45 * 1920, gr = ctx.createLinearGradient(0, 0, 1080, 0); RAINBOW.forEach((c, i) => gr.addColorStop(i / 5, c)); ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = gr; ctx.fillRect(0, y - 14, 1080, 28); ctx.restore(); } }; S.push(o); return o; };
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40);
  const LOOKS = {
    roof: { bloom: 0.3, bloomThreshold: 1.1, aperture: 0.0008, maxblur: 0.005, sat: 1.38, vignette: 0.25, exposure: 0.95 },
    lab: { bloom: 0.55, bloomThreshold: 0.95, aperture: 0.0004, maxblur: 0.003, sat: 1.4, vignette: 0.28, exposure: 0.95 },
    sky: { bloom: 0.3, bloomThreshold: 0.95, aperture: 0.0008, maxblur: 0.006, sat: 1.4, vignette: 0.22, exposure: 1.0 },
    dusk: { bloom: 0.45, bloomThreshold: 0.9, aperture: 0.0008, maxblur: 0.006, sat: 1.4, vignette: 0.25, exposure: 0.95 },
  };
  const shoot = (sc, from, to, at, at2, k, look, t, { fov = 40, focus } = {}) => {
    const pf = fov * (1 - 0.09 * Math.max(0, 1 - LT / 0.3) ** 2); if (cam.fov !== pf) { cam.fov = pf; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); sc.scene.userData.camPos = cam.position;
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); sc.update(t);
    E.render(sc.scene, cam, { ...look, t, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  const pill = (world, text, col = '#FFFFFF', dx = 0, dy = 0, a = 1) => {
    if (a <= 0) return; const p = world.clone().project(cam); let x = (p.x * 0.5 + 0.5) * 1080 + dx; let y = (-p.y * 0.5 + 0.5) * 1920 + dy;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 42px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.letterSpacing = '1px';
    const w = ctx.measureText(text).width + 74; x = Math.max(76, Math.min(960 - w, x)); y = Math.max(250, Math.min(1230, y));
    ctx.fillStyle = 'rgba(8,14,34,0.78)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 36, w, 72, 22); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 14, y, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, x + 38, y + 2); ctx.restore();
  };
  const plate = (y, h, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,34,0.82)'; ctx.beginPath(); ctx.roundRect(100, y, 880, h, 34); ctx.fill(); ctx.restore(); };
  const bar = (label, x, y, w, v, col, a, rainbow = false) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 40px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y - 28);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(x, y, w, 26, 13); ctx.fill(); let f = col; if (rainbow) { f = ctx.createLinearGradient(x, 0, x + w, 0); RAINBOW.forEach((c, i) => f.addColorStop(i / 5, c)); } ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(x, y, Math.max(26, w * v), 26, 13); ctx.fill(); ctx.restore(); };

  // ── worlds ───────────────────────────────────────────────────────────
  const R = KIT.roof(E), A = atmoLab(E), DAY = SC.harbor(E, {}), DUSK = SC.harbor(E, { sunset: true });
  const host = new RealHost({ height: 1.68, outfit: { top: '#F3EFE7', bottom: '#1C2231' } });
  host.at(0.5, 0, 0); R.scene.add(host.group);
  const speak = (t) => 0.5 + 0.5 * Math.sin(t * 13), FACE = V3(0.3, 1.6, 4);
  const hostShot = (t, o = {}, look = FACE) => { host.group.visible = true; host.lookAt(look); host.set({ t, talk: speak(t), ...o }); };
  // the channel sign (THE YODA / LABS) with the topic as a small line at the bottom
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 1024, 640); gr.addColorStop(0, '#4A12C8'); gr.addColorStop(1, '#C21CD8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '900 150px Inter'; g.lineWidth = 16; g.strokeStyle = '#1A0850'; g.strokeText('THE YODA', 512, 210); g.fillStyle = '#FFFFFF'; g.fillText('THE YODA', 512, 210);
    g.font = '900 200px Inter'; g.strokeText('LABS', 512, 400); g.fillStyle = '#FFE14D'; g.fillText('LABS', 512, 400); g.strokeStyle = '#FFE14D'; g.lineWidth = 8; g.setLineDash([22, 14]); g.strokeRect(34, 34, 956, 572); g.setLineDash([]);
    g.fillStyle = '#FFFFFF'; g.font = '900 56px Inter'; g.fillText('WHY THE SKY IS BLUE?', 512, 550); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; R.panel.material.map = tx; R.panel.material.needsUpdate = true; }
  R.globe.visible = false;
  const setA = (o) => Object.assign(A, { prism: 0, white: 0, fan: 0, red: 0, blue: 0 }, o);
  const LAB_AT = V3(0, -0.9, 0);

  // ── 00 · hook: host + sign, crane down ──
  { const st = 0;
    add({ id: 'S00', at: st, note: 'rooftop: crane down to the host in front of the channel sign', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.sign.position.set(-0.9, 0, -10); R.sign.scale.setScalar(1.3); R.sign.rotation.y = 0; host.at(0.5, 0, 0); R.rim.material.emissiveIntensity = lerp(0.6, 2.6, eo(seg(lt, 0.3, 1.2)));
      hostShot(t, { armR: [72, 12, 18] }, V3(1.35, 3.0, 0));
      shoot(R, V3(0.8, 5.2, 7.2), V3(0.3, 1.55, 2.9), V3(0, 2.4, -1), V3(0, 2.2, -2), k, LOOKS.roof, t, { fov: 42, focus: 4 }); blit();
    } });
    cue(0.04, 'whoosh', { gain: 0.7 }); cue(Wd('stranger', 0), 'ding', { gain: 0.8 }); }

  // ── 01 · "Sunlight looks white, but it's every color mixed together": white beam into a prism, rainbow fan ──
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'a white sunbeam hits a glass prism and fans into every colour', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setA({ prism: eo(seg(lt, 0, 0.5)), white: eio(seg(lt, 0.1, 0.9)), fan: eio(seg(t, Wd('every', 1) - 0.3, Wd('together', 1))) });
      shoot(A, V3(0.6, 0.4, 20.2), V3(-0.3, 0.2, 17.4), LAB_AT, V3(0, -0.8, 0), k, LOOKS.lab, t, { fov: 42 }); blit();
      pill(V3(0, 3.4, 0.4), 'WHITE SUNLIGHT', '#FFFFFF', 90, 0, seg(lt, 0.5, 0.8));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('white', 1), 'ding', { gain: 0.6 }); cue(Wd('every', 1), 'sparkle', { gain: 1.0 }); }

  // ── 02 · "it slams into billions of tiny air molecules" ──
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'the beam enters the air column and hits a sea of glowing molecules', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setA({ white: 1 });
      shoot(A, V3(-1.2, 1.0, 19.2), V3(1.0, 0.6, 16.6), LAB_AT, V3(0, -0.6, 0), k, LOOKS.lab, t, { fov: 42 }); blit();
      pill(V3(1.2, 0.4, 0.6), 'AIR MOLECULES', '#CFE9FF', 70, -40, seg(t, Wd('molecules', 2) - 0.5, Wd('molecules', 2)));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('slams', 2), 'thud', { gain: 0.8 }); }

  // ── 03 · "Red, with its long lazy waves, slips straight through" ──
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'a red ray glides straight down through the molecules; a long lazy wave is drawn', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setA({ white: 1, red: eio(seg(t, Wd('red', 3) - 0.1, Wd('through', 3))) });
      shoot(A, V3(1.2, 0.6, 18.5), V3(-0.8, 0.2, 16.4), LAB_AT, V3(0, -1.2, 0), k, LOOKS.lab, t, { fov: 42 }); blit();
      const a = eo(seg(t, Wd('long', 3) - 0.1, Wd('long', 3) + 0.3)); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#FF4B4B'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.shadowColor = '#FF2D2D'; ctx.shadowBlur = 26; ctx.beginPath(); for (let x = 130; x <= 950; x += 6) { const y = 330 + Math.sin(x / 330 * 6.283 - t * 5) * 38; x === 130 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
      pill(V3(0, -3.0, 0.4), 'RED = LONG WAVES', '#FF4B4B', 70, -40, seg(t, Wd('red', 3), Wd('red', 3) + 0.3));
    } });
    cue(st, 'slide', { gain: 0.5 }); cue(Wd('red', 3), 'ding', { gain: 0.7 }); }

  // ── 04 · "But blue, with short choppy waves, gets bounced everywhere" ──
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'blue rays ricochet off the molecules in every direction; a short choppy wave is drawn', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setA({ white: 1, red: 1, blue: eio(seg(t, Wd('blue', 4), Wd('bounced', 4) + 0.5)) });
      shoot(A, V3(-1.4, 0.8, 19.0), V3(0.9, 0.4, 16.6), LAB_AT, V3(0, -0.6, 0), k, LOOKS.lab, t, { fov: 42 }); blit();
      const a = eo(seg(t, Wd('short', 4) - 0.1, Wd('short', 4) + 0.3)); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#38B6FF'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.shadowColor = '#18B7E8'; ctx.shadowBlur = 26; ctx.beginPath(); for (let x = 130; x <= 950; x += 4) { const y = 330 + Math.sin(x / 110 * 6.283 - t * 8) * 38; x === 130 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
      pill(V3(1.0, 1.0, 0.6), 'BLUE = SHORT WAVES', '#38B6FF', 40, 40, seg(t, Wd('blue', 4), Wd('blue', 4) + 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('blue', 4), 'pop', { gain: 0.8 }); cue(Wd('bounced', 4), 'sparkle', { gain: 1.0 }); }

  // ── 05 · "It scatters about six times more than red": 1x versus 6x bars ──
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'blue rays keep bouncing; a RED 1x / BLUE 6x scatter meter fills', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setA({ white: 1, red: 1, blue: 1 });
      shoot(A, V3(1.0, 0.8, 19.0), V3(-1.0, 0.4, 16.9), LAB_AT, V3(0, -0.5, 0), k, LOOKS.lab, t, { fov: 42 }); blit();
      const a = eob(seg(t, Wd('six', 5) - 0.6, Wd('six', 5) - 0.2)), g = eio(seg(t, Wd('six', 5) - 0.4, Wd('red', 5)));
      if (a > 0) { plate(250, 250, a); bar('RED  1×', 150, 345, 780, 1 / 6, '#FF4B4B', a); bar('BLUE  6×', 150, 440, 780, g, '#18B7E8', a, true); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('six', 5), 'ding', { gain: 0.8 }); }

  // ── 06 · "wherever you look, scattered blue light is flying into your eyes": blue sky, light streaks converge ──
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'brilliant blue sky over the harbor; blue light streaks converge on the viewer', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      shoot(DAY, V3(0, 1.6, 4), V3(1, 2.4, 4), V3(-8, 14, -40), V3(-2, 24, -40), k, LOOKS.sky, t, { fov: 62, focus: 60 }); blit();
      const a = eo(seg(t, Wd('flying', 6) - 0.6, Wd('flying', 6) - 0.1)); if (a > 0) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 14; i++) { const sx = 90 + (i / 13) * 900, sy = 330 + (i % 3) * 90 + Math.sin(i * 3) * 40, p = ((t * 0.9 + i * 0.137) % 1), x = lerp(sx, 540, p), y = lerp(sy, 1180, p);
        ctx.globalAlpha = a * Math.sin(p * 3.14) * 0.95; ctx.strokeStyle = '#28D8FF'; ctx.shadowColor = '#18B7E8'; ctx.shadowBlur = 30; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(sx, 540, Math.max(0, p - 0.22)), lerp(sy, 1180, Math.max(0, p - 0.22))); ctx.stroke(); } ctx.restore(); }
      pill(V3(0, 3, -4), 'BLUE LIGHT → YOUR EYES', '#28D8FF', -200, 0, seg(t, Wd('eyes', 6) - 0.5, Wd('eyes', 6) - 0.1));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('eyes', 6), 'sparkle', { gain: 0.9 }); }

  // ── 07 · "Violet scatters even more, but the sun gives off less... eyes barely see it" ──
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'lab backdrop with a violet-vs-blue comparison: scatters more, less sunlight, barely seen', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); setA({ white: 1, red: 1, blue: 1 });
      shoot(A, V3(-1.0, 0.6, 19.8), V3(0.8, 0.2, 17.7), LAB_AT, V3(0, -0.5, 0), k, { ...LOOKS.lab, bloom: 0.4 }, t, { fov: 42 }); blit();
      const a = eob(seg(t, Wd('violet', 7) - 0.1, Wd('violet', 7) + 0.3)); if (a > 0) { plate(250, 470, a);
        const rows = [['SCATTERS', Wd('even', 7), 1.0, 0.63], ['SUN GIVES', Wd('less', 7), 0.55, 0.8], ['EYES SEE', Wd('barely', 7), 0.12, 0.7]];
        rows.forEach(([lab, tw, v, b], i) => { const r = eio(seg(t, tw - 0.3, tw + 0.3)); bar(lab + '  (violet)', 150, 350 + i * 120, 780, v * r, '#B06BFF', a); bar('', 150, 372 + i * 120, 780, b * r, '#18B7E8', a); }); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('violet', 7), 'pop', { gain: 0.7 }); cue(Wd('barely', 7), 'ding', { gain: 0.6 }); }

  // ── 08 · "At sunset, light crosses far more air, so the blue gets scattered away": sunset harbor + long path ──
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'sunset harbor: the sun is low; a long arrow shows the extra air the light crosses', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      shoot(DUSK, V3(3, 1.6, 3), V3(1, 2.2, 2), V3(-30, 4, -9), V3(-30, 6, -9), k, LOOKS.dusk, t, { fov: 56, focus: 40 }); blit();
      const a = eo(seg(t, Wd('crosses', 8) - 0.3, Wd('crosses', 8) + 0.3)), p = eio(seg(t, Wd('crosses', 8) - 0.2, Wd('away', 8)));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#FFE14D'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.shadowColor = '#FF8A1F'; ctx.shadowBlur = 26; ctx.setLineDash([34, 22]); ctx.beginPath(); ctx.moveTo(150, 320); ctx.lineTo(150 + 780 * p, 320 + 80 * p); ctx.stroke(); ctx.restore(); }
      pill(V3(-20, 4, -9), 'MORE AIR = BLUE LOST', '#FF8A1F', -40, 170, seg(t, Wd('crosses', 8) + 0.2, Wd('crosses', 8) + 0.6));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('sunset', 8), 'sparkle', { gain: 0.9 }); }

  // ── 09 · "Only the reds and oranges are left": glide across the glowing sky ──
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'camera glides along the horizon: red and orange sky', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      shoot(DUSK, V3(4, 1.6, 4), V3(-2, 2.0, 2), V3(-30, 5, -6), V3(-26, 7, -14), k, LOOKS.dusk, t, { fov: 58, focus: 40 }); blit();
      pill(V3(-26, 6, -10), 'REDS + ORANGES REMAIN', '#FF6A3A', -60, 120, seg(t, Wd('reds', 9), Wd('reds', 9) + 0.4));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('reds', 9), 'ding', { gain: 0.7 }); cue(Wd('oranges', 9), 'sparkle', { gain: 0.9 }); }

  // ── 10 · "Same trick, different distance. Blue sky, red sunset.": host + sign, split sky/sunset strip ──
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'host in front of the sign; BLUE SKY / RED SUNSET chips pop in', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); R.sign.position.set(0, 0, -8); R.sign.scale.setScalar(1.0); R.sign.rotation.y = 0; host.at(0, 0, 0); R.rim.material.emissiveIntensity = 1.8 + Math.sin(t * 4) * 0.8;
      hostShot(t, { armR: [lerp(-20, 28, eio(seg(lt, 0.2, 1.0))), 30, 40] });
      shoot(R, V3(-0.15, 1.62, 4.2), V3(0.05, 1.6, 3.6), V3(0, 1.55, 0), V3(0, 1.55, 0), k, LOOKS.roof, t, { fov: 42, focus: 3.9 }); blit();
      const a1 = eob(seg(t, Wd('blue', 10) - 0.1, Wd('blue', 10) + 0.3)), a2 = eob(seg(t, Wd('red', 10) - 0.1, Wd('red', 10) + 0.3));
      [[a1, 'BLUE SKY', '#18B7E8', 300], [a2, 'RED SUNSET', '#FF6A3A', 740]].forEach(([a, tx, col, x]) => { if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, 300); ctx.scale(0.85 + 0.15 * a, 0.85 + 0.15 * a); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-190, -50, 380, 100, 50); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 50px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, 0, 3); ctx.restore(); } });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('blue', 10), 'pop', { gain: 0.8 }); cue(Wd('red', 10), 'pop', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
