// WHY WE GET GOOSEBUMPS (VarunStyle2-3DGame): dusk resort, a giant skin cutaway (hair, follicle, muscle, nerve), a fluffy ancestor, a downtown street.
// Punch on every cut. Camera FAR (people 6-9 m, skin cutaway 11-13 m, fluffy 11-14 m). Overlays stay above y 1230 except captions.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as G from './core/game.js';
import { skinCut, fluffy } from './core/skin.js';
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
  const cam = camera(44);
  const LOOK = { bloom: 0.3, bloomThreshold: 1.0, aperture: 0.0006, maxblur: 0.004, sat: 1.42, vignette: 0.2, exposure: 1.0, contrast: 0.3 };
  const DUSK = { ...LOOK, exposure: 0.55, sat: 1.55, bloom: 0.3, bloomThreshold: 1.05 }, SKIN = { ...LOOK, exposure: 0.72, bloom: 0.3, bloomThreshold: 1.1, aperture: 0.0003 }, STR = { ...LOOK, exposure: 0.8 };
  const shoot = (sc, from, to, at, at2, k, look, t, { fov = 44, focus, shake = 0 } = {}) => {
    const pf = fov * (1 - 0.09 * Math.max(0, 1 - LT / 0.3) ** 2); if (cam.fov !== pf) { cam.fov = pf; cam.updateProjectionMatrix(); }
    cam.removeFromParent(); cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    if (shake) cam.position.add(V3(Math.sin(t * 61) * shake, Math.cos(t * 53) * shake, 0)); cam.lookAt(tgt); sc.update(t);
    E.render(sc.scene, cam, { ...look, t, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  const pill = (world, text, col = '#FFFFFF', dx = 0, dy = 0, a = 1) => {
    if (a <= 0) return; const p = world.clone().project(cam); let x = (p.x * 0.5 + 0.5) * 1080 + dx; let y = (-p.y * 0.5 + 0.5) * 1920 + dy;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 44px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.letterSpacing = '1px';
    const w = ctx.measureText(text).width + 74; x = Math.max(76, Math.min(960 - w, x)); y = Math.max(250, Math.min(1230, y));
    ctx.fillStyle = 'rgba(8,14,34,0.8)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 38, w, 76, 24); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 14, y, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, x + 38, y + 2); ctx.restore();
  };
  const bannerPop = (text, a, y = 330, col = '#FFE14D') => { if (a <= 0) return; ctx.save(); ctx.translate(540, y); const s = 0.8 + 0.2 * Math.min(1, a); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 112px Inter'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#0B1030'; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore(); };
  /** magnifier bubble: skin with hairs; c 0..1 bumps rise and hairs stand */
  const lens = (c, a = 1, cx = 540, cy = 560, r = 230, label = 'ZOOM: YOUR SKIN') => {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(0, 0, r + 16, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); const gr = ctx.createRadialGradient(-60, -60, 20, 0, 0, r); gr.addColorStop(0, '#FFC9A3'); gr.addColorStop(1, '#E88F6A'); ctx.fillStyle = gr; ctx.fillRect(-r, -r, 2 * r, 2 * r);
    for (let i = 0; i < 46; i++) { const x = (G.rnd(i) * 2 - 1) * r * 0.9, y = (G.rnd(i + 50) * 2 - 1) * r * 0.9, b = 13 * c * (0.7 + 0.5 * G.rnd(i + 9)); if (b > 0.5) { ctx.fillStyle = 'rgba(120,50,20,0.28)'; ctx.beginPath(); ctx.arc(x + 3, y + 5, b + 1, 0, 7); ctx.fill(); ctx.fillStyle = '#F7B48D'; ctx.beginPath(); ctx.arc(x, y, b, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(x - b * 0.3, y - b * 0.35, b * 0.38, 0, 7); ctx.fill(); }
      if (i % 3 === 0) { ctx.strokeStyle = '#2A1A14'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); const ang = lerp(2.5, 4.7, c); ctx.lineTo(x + Math.cos(ang) * 30, y + Math.sin(ang) * 30 * lerp(0.35, 1, c)); ctx.stroke(); } }
    ctx.restore(); ctx.fillStyle = 'rgba(8,14,34,0.85)'; ctx.beginPath(); ctx.roundRect(-250, r + 40, 500, 70, 22); ctx.fill(); ctx.fillStyle = '#FFE14D'; ctx.font = '900 38px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, r + 76); ctx.restore();
  };
  const notes = (a, t) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '900 90px Inter'; ctx.textAlign = 'center'; for (let i = 0; i < 7; i++) { const x = 120 + i * 140 + Math.sin(t * 2 + i) * 24, y = 1180 - ((t * 140 + i * 160) % 760); ctx.fillStyle = RAINBOW[i % 6]; ctx.lineWidth = 8; ctx.strokeStyle = '#0B1030'; const ch = i % 2 ? '♪' : '♫'; ctx.strokeText(ch, x, y); ctx.fillText(ch, x, y); } ctx.restore(); };

  // ── worlds ───────────────────────────────────────────────────────────
  const RS = G.resort(E, { sunset: true }), ST = G.street(E), SK = skinCut(E), FL = fluffy(1);
  RS.scene.add(FL.group); FL.group.position.set(1.5, 0, 1.5); FL.group.rotation.y = -0.6;
  const tourist = new Actor({ top: '#FF4DA6', bottom: '#2D6BFF', skin: '#E0A982', hair: '#2B1A14', hairStyle: 'short', glasses: true, sleeve: 'short' }); RS.scene.add(tourist.group);
  const walker = new Actor({ top: '#FFE14D', bottom: '#1B1F3A', shoes: '#FF3D3D', skin: '#C98E66', hair: '#14100E', hairStyle: 'short', sleeve: 'none' }); ST.scene.add(walker.group);
  const hug = { armL: [75, 135, -15], armR: [75, 135, -15] };
  const shiver = (a, x, z, t, ry) => { a.at(x + Math.sin(t * 47) * 0.012, 0, z).turn(ry); a.set({ legs: 'stand', mood: 'worried', look: [0, 0], blink: 0, ...hug }); };

  // ── 00 · "Goosebumps are your body's leftover survival trick.": a chilly tourist at dusk, zoom bubble ──
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'dusk resort: tourist shivers; magnifier shows the bumps rise', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); FL.group.visible = false; tourist.group.visible = true; shiver(tourist, -1.2, 5.8, t, 170);
      shoot(RS, V3(2.5, 2.2, 14), V3(0.5, 2.0, 11), V3(-1.2, 1.4, 5.8), V3(-1.2, 1.4, 5.8), k, DUSK, t, { fov: 44 }); blit();
      lens(eo(seg(lt, 0.5, 2.6)), eob(seg(lt, 0.2, 0.7)), 540, 540, 230, 'ZOOM: YOUR SKIN');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('goosebumps', 0), 'pop', { gain: 0.6 }); }

  const skinCam = (k) => [V3(0.4, -0.4, 16), V3(0.6, -0.7, 13.5), V3(0, -1.5, 0), V3(0.2, -1.5, 0), k];

  // ── 01 · "Every hair grows from a tiny pocket...": the skin cutaway, labels pop ──
  { const st = cut(1), sp = Wd('muscle', 1) - 0.1;
    add({ id: 'S01', at: st, note: 'skin cutaway: HAIR and FOLLICLE labels', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / (sp - st + 0.01))); SK.c = 0; SK.nerve = -1; SK.glow = 0;
      shoot(SK, ...skinCam(k), SKIN, t, { fov: 44 }); blit();
      pill(SK.pts.hair, 'HAIR', '#FFFFFF', 60, -40, eob(seg(t, Wd('hair', 1) - 0.1, Wd('hair', 1) + 0.3)));
      pill(SK.pts.follicle, 'FOLLICLE POCKET', '#FFE14D', 80, 0, eob(seg(t, Wd('pocket', 1) - 0.1, Wd('pocket', 1) + 0.3)));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('pocket', 1), 'pop', { gain: 0.6 }); }

  // ── 02 · "...with a tiny muscle attached.": muscle lights up ──
  { const st = Wd('muscle', 1) - 0.1;
    add({ id: 'S02', at: st, note: 'muscle highlights red; MUSCLE label', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); SK.c = 0; SK.nerve = -1; SK.glow = eob(seg(lt, 0.1, 0.5)) * 0.7;
      shoot(SK, V3(1.2, -0.8, 13.5), V3(1.4, -1.0, 11.5), V3(0.2, -1.2, 0), V3(0.9, -0.8, 0), k, SKIN, t, { fov: 44 }); blit();
      pill(SK.pts.muscle, 'ARRECTOR PILI MUSCLE', '#FF5A6E', -300, -150, eob(seg(lt, 0.2, 0.6)));
    } });
    cue(st, 'zip', { gain: 0.6 }); cue(Wd('muscle', 1), 'ding', { gain: 0.7 }); }

  // ── 03 · "When you're cold or scared, nerves tell that muscle...": the nerve pulse ──
  { const st = cut(2), sp = Wd('squeeze', 2) - 0.1;
    add({ id: 'S03', at: st, note: 'nerve signal travels up to the muscle', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / (sp - st + 0.01))); SK.c = 0; SK.glow = 0.3; SK.nerve = (lt * 0.55) % 1.2;
      shoot(SK, V3(2.2, -2, 14), V3(1.6, -1.4, 12), V3(1.0, -1.6, 0), V3(1.0, -1.0, 0), k, SKIN, t, { fov: 44 }); blit();
      pill(V3(2.3, -3.0, 0.1), 'NERVE SIGNAL', '#FFE14D', -120, -60, eob(seg(lt, 0.2, 0.6)));
      pill(V3(0, 0.6, 0.1), 'COLD OR SCARED', '#18B7E8', 0, -240, eob(seg(t, Wd('cold', 2) - 0.1, Wd('cold', 2) + 0.3)));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('nerves', 2), 'sparkle', { gain: 0.7 }); }

  // ── 04 · "...to squeeze.": the muscle tightens ──
  { const st = Wd('squeeze', 2) - 0.1;
    add({ id: 'S04', at: st, note: 'muscle squeezes, hairs begin to lift', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); SK.c = 0.55 * eo(seg(lt, 0.1, d)); SK.glow = 1; SK.nerve = -1;
      shoot(SK, V3(1.6, -1.4, 12), V3(0.8, -1.1, 14), V3(1.0, -1.0, 0), V3(0.2, -1.0, 0), k, SKIN, t, { fov: 44, shake: 0.03 * Math.sin(t * 30) }); blit();
      bannerPop('SQUEEZE!', eob(seg(lt, 0.05, 0.4)), 330, '#FF5A6E');
    } });
    cue(st, 'slam', { gain: 0.8 }); }

  // ── 05 · "It pulls the hair upright and pushes the skin up into a bump.": hairs stand, bumps rise ──
  { const st = cut(3), bp = Wd('bump', 3);
    add({ id: 'S05', at: st, note: 'hairs stand upright, the skin bumps up', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); SK.c = lerp(0.55, 1, eio(seg(lt, 0.1, d * 0.8))); SK.glow = 0.9; SK.nerve = -1;
      shoot(SK, V3(0.4, -0.4, 16), V3(0.2, -0.2, 13.5), V3(0, -1.3, 0), V3(0, -0.8, 0), k, SKIN, t, { fov: 44 }); blit();
      pill(SK.pts.hair, 'HAIR STANDS UP', '#FFFFFF', 60, -20, eob(seg(lt, 0.4, 0.8)));
      bannerPop('BUMP!', eob(seg(t, bp - 0.1, bp + 0.25)), 330, '#FFE14D');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(bp, 'pop', { gain: 0.9 }); }

  // ── 06 · "For furry ancestors, fluffed-up fur trapped warm air or looked bigger.": a fluffy ancestor puffs up ──
  { const st = cut(4), wa = Wd('warm', 4), bg = Wd('bigger', 4);
    add({ id: 'S06', at: st, note: 'dusk resort: furry ancestor puffs its fur', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); tourist.group.visible = false; FL.group.visible = true; FL.group.position.set(1.0, 0, 3.0); FL.group.rotation.y = -0.5; FL.set({ puff: eio(seg(t, st + 0.5, wa + 0.2)), t });
      shoot(RS, V3(-6, 3.2, 20), V3(3, 3.2, 17), V3(1.0, 1.5, 3), V3(1.0, 1.6, 3), k, DUSK, t, { fov: 44 }); blit();
      pill(V3(1.0, 3.4, 3), 'TRAPS WARM AIR', '#FF8A1F', -60, -130, eob(seg(t, wa - 0.1, wa + 0.3)));
      pill(V3(1.0, 2.6, 3), 'LOOKS BIGGER', '#B06BFF', 60, -20, eob(seg(t, bg - 0.1, bg + 0.3)));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('fluffed', 4), 'boing', { gain: 0.7 }); cue(wa, 'pop', { gain: 0.6 }); }

  // ── 07 · "We barely have fur now, so only the bumps are left.": a shivering walker on a bright street ──
  { const st = cut(5);
    add({ id: 'S07', at: st, note: 'street: walker shivers; zoom bubble shows only bumps', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); shiver(walker, -3.75, 2.5 - lt * 0.8, t, 180); walker.set({ legs: 'walk', phase: t * 5, armL: [70, 130, -15], armR: [70, 130, -15] });
      shoot(ST, V3(4.5, 1.9, 8.5), V3(3.2, 1.8, 6.5), V3(-3.75, 1.3, 2.2), V3(-3.75, 1.3, 1.6), k, STR, t, { fov: 44 }); blit();
      lens(1, eob(seg(lt, 0.2, 0.6)), 540, 540, 230, 'BUMPS: STILL THERE');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(Wd('barely', 5), 'pop', { gain: 0.5 }); }

  // ── 08 · "Strong emotions, like a thrilling song, can trigger it too.": party crowd, music notes, pulsing zoom bubble ──
  { const st = cut(6), sg = Wd('song', 6);
    add({ id: 'S08', at: st, note: 'dusk resort party: tourist cheers, notes float, bubble pulses', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); FL.group.visible = false; tourist.group.visible = true; tourist.at(-1.2 + Math.sin(t * 6) * 0.05, 0.03 * Math.abs(Math.sin(t * 6)), 5.8).turn(160); tourist.set({ legs: 'stand', mood: 'happy', look: [0, 0], blink: 0, armL: [160, 40, 20], armR: [150 + Math.sin(t * 6) * 15, 40, 20] });
      shoot(RS, V3(-5, 2.6, 14), V3(-2, 2.4, 11), V3(-1.2, 1.5, 5.8), V3(-1.2, 1.5, 5.8), k, DUSK, t, { fov: 44 }); blit(); notes(eob(seg(lt, 0.2, 0.7)), t);
      lens(0.5 + 0.5 * Math.sin(t * 6), eob(seg(t, sg - 0.2, sg + 0.3)), 540, 540, 230, 'CHILLS FROM MUSIC');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(sg, 'sparkle', { gain: 0.8 }); }

  // ── 09 · "So it's a tiny muscle doing an ancient job.": back to the cutaway, chips pop ──
  { const st = cut(7), an = Wd('ancient', 7);
    add({ id: 'S09', at: st, note: 'skin cutaway finale: COLD / FEAR / MUSIC chips, the muscle works', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); SK.c = 0.8 + 0.2 * Math.sin(t * 3); SK.glow = 0.5 + 0.5 * Math.sin(t * 6); SK.nerve = (lt * 0.5) % 1.2;
      shoot(SK, V3(0.4, -0.5, 16), V3(0.3, -0.5, 13.5), V3(0, -1.4, 0), V3(0, -1.1, 0), k, SKIN, t, { fov: 44 }); blit();
      [['COLD', '#18B7E8', 330], ['FEAR', '#FF5A6E', 450], ['MUSIC', '#B06BFF', 570]].forEach(([tx, col, y], i) => { const a = eob(seg(lt, 0.2 + i * 0.35, 0.6 + i * 0.35)); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(300 + i * 240, y - i * 20); ctx.scale(0.85 + 0.15 * a, 0.85 + 0.15 * a); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-120, -44, 240, 88, 30); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 52px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, 0, 4); ctx.restore(); } });
      bannerPop('ANCIENT JOB', eob(seg(t, an - 0.1, an + 0.3)), 760, '#FFE14D');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(an, 'ding', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
