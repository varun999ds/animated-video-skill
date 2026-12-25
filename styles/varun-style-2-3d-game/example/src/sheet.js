// The VarunStyle1 style sheet: every picture is rendered by the style's own engine (3D worlds + 3D actors + the viral captions).
// sheet.html draws it; save with: node tools/capture.mjs sheet-board ../style-sheet.png  (or screenshot sheet.html at 1920x1080)
import * as THREE from 'three';
import { ctx } from './core/lib.js';
import { startBoard, panel, frame, small, swatches, rules } from './core/board.js';
import { makeEngine, camera } from './core/engine.js';
import * as SC from './core/scenes.js';
import { Actor, PovHands } from './core/actor.js';
import { captionText } from './core/captions.js';

await document.fonts.load('900 40px Inter'); await document.fonts.load('800 40px Inter');
const GL = document.getElementById('gl'); GL.width = 648; GL.height = 1152;
const E = makeEngine(GL, { w: 648, h: 1152, samples: 0 }), cam = camera(34);
const B = startBoard(document.getElementById('cv'), { title: 'VARUNSTYLE1: VIDEO STYLE SHEET', bg: '#0C1424', line: '#2C3E63', head: '#F4FAFF', accent: '#FFE14D', author: 'VIVID 3D · REAL PEOPLE · VIRAL CAPTIONS' });
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const LOOK = { bloom: 0.28, bloomThreshold: 1.0, aperture: 0.0012, maxblur: 0.008, sat: 1.3, vignette: 0.25 };
const shot = (x, y, w, fn, over) => frame(x, y, w, () => { fn(); ctx.drawImage(GL, 0, 0, 1080, 1920); if (over) over(); });
const look = (sc, from, at, t = 2, fov = 34, focus) => { cam.removeFromParent(); cam.fov = fov; cam.updateProjectionMatrix(); sc.update(t); cam.position.copy(from); cam.lookAt(at); E.render(sc.scene, cam, { ...LOOK, t, focus: focus ?? from.distanceTo(at) }); };

const H = SC.harbor(E), Bd = SC.seabed(E), Sh = SC.shop(E);
const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 64, 48), SC.pearlMat()); pearl.position.set(0.05, 1.5, 0.6); H.scene.add(pearl);
const hero = Bd.oyster; hero.userData.open(1); hero.userData.pearl(0.85);
const jewel = new Actor({ top: '#E91E7A', bottom: '#1C2433', skin: '#F0C09E', hair: '#2B1A14', hairStyle: 'long', sleeve: 'long', build: 0.9, eyes: '#4A7A3A' }); jewel.at(0, 0, -0.4).turn(6); Sh.scene.add(jewel.group);
const held = SC.necklace(34, 0.3); held.scale.setScalar(0.8); held.position.set(0, 1.04, 0.52); jewel.group.add(held);
jewel.set({ mood: 'happy', armL: [45, 70, 10], armR: [45, 70, 10], handL: 0.5, handR: 0.5 }); jewel.lookAt(V3(0.6, 1.6, 3.2));
// the cast, lined up on the dock
const cast = [
  ['DIVER', { outfit: 'diver', top: '#12A4F5', bottom: '#0A2E6E', skin: '#C98E66', hairStyle: 'buzz', sleeve: 'long' }, { mood: 'wonder', armR: [150, 20, 15], handR: 0.9, armL: [20, 15, 10] }],
  ['SKIPPER', { top: '#FF7A1A', bottom: '#233A6B', shoes: '#2B2F3A', skin: '#8F5E40', hairStyle: 'short', beard: true, hat: 'captain', hatCol: '#F4F7FB', sleeve: 'long', build: 1.08 }, { mood: 'proud', armL: [20, 20, 10], armR: [150, 25, 25] }],
  ['JEWELLER', { top: '#E91E7A', bottom: '#1C2433', skin: '#F0C09E', hair: '#2B1A14', hairStyle: 'long', sleeve: 'long', build: 0.9 }, { mood: 'happy', armL: [20, 40, 20], armR: [20, 40, 20] }],
  ['EXPLORER', { top: '#7B2FF7', bottom: '#2C3E50', skin: '#E8B08A', hairStyle: 'curly', hair: '#4A2C1A', hat: 'beanie', hatCol: '#FFD60A', sleeve: 'short', glasses: true }, { mood: 'shock', armL: [100, 30, 40], armR: [100, 30, 40] }],
].map(([n, lk, st], i) => { const a = new Actor(lk); a.at(-1.5 + i * 1.0, 0.67, -1.0).turn(0); a.set({ ...st, blink: 0 }); H.scene.add(a.group); return [n, a]; });
const mood = new Actor({ top: '#12A4F5', skin: '#E8B08A', hairStyle: 'short', hair: '#2B1A14' }); H.scene.add(mood.group); mood.group.visible = false;

// 1 · hero frames
cast.forEach(([, a]) => (a.group.visible = false));
let b = panel(20, 80, 760, 500, 1, 'HERO FRAMES');
shot(b.x + 2, b.y, 224, () => look(H, V3(-0.5, 1.3, 3.3), V3(0.05, 1.5, 0.6), 2, 30, 2.6));
shot(b.x + 250, b.y, 224, () => { hero.userData.open(0.9); look(Bd, V3(0.6, 0.95, 2.7), V3(0, 0.4, 0.05), 3, 32); });
shot(b.x + 498, b.y, 224, () => { look(Sh, V3(0.6, 1.62, 3.2), V3(0, 1.38, 0.2), 1, 32); });

// 2 · the cast
b = panel(790, 80, 560, 500, 2, 'REAL 3D PEOPLE');
{
  H.update(2); cast.forEach(([, a]) => (a.group.visible = true)); const w = b.w, h = 330;
  const gl2 = document.createElement('canvas'); gl2.width = 1120; gl2.height = 660; const E2 = makeEngine(gl2, { w: 1120, h: 660, samples: 0 });
  pearl.visible = false; cam.removeFromParent(); cam.fov = 28; cam.aspect = 1120 / 660; cam.updateProjectionMatrix(); cam.position.set(0.6, 1.55, 5.4); cam.lookAt(0.2, 1.05, -1.0);
  E2.render(H.scene, cam, { ...LOOK, focus: 6.4, aperture: 0.0006 }); cam.aspect = 9 / 16; cam.updateProjectionMatrix(); pearl.visible = true;
  B.save(); B.beginPath(); B.roundRect(b.x, b.y, w, h, 10); B.clip(); B.drawImage(gl2, b.x, b.y, w, h); B.restore();
  cast.forEach(([n], i) => small(n, b.x + 62 + i * 134, b.y + h + 24, 'center', 14, '#F4FAFF'));
  small('SOFT SKIN · CLOTH · HAIR · 5-FINGER HANDS · ACTING FACES', b.x + b.w / 2, b.y + h + 62, 'center', 13, '#9DB3D9');
  small('casual or diver · hats · beards · glasses · 7 hair styles', b.x + b.w / 2, b.y + h + 86, 'center', 13, '#9DB3D9');
  small('MOODS: happy laugh shock worried smug proud wonder +4', b.x + b.w / 2, b.y + h + 110, 'center', 13, '#9DB3D9');
}

// 3 · POV hands + worlds
b = panel(1360, 80, 540, 500, 3, 'WORLDS + POV HANDS');
{
  const pov = new PovHands(); const oy = SC.oyster(0.9); oy.position.set(0, 0.74, -1.5); oy.userData.open(1); H.scene.add(oy); pearl.visible = false; cast.forEach(([, a]) => (a.group.visible = false));
  shot(b.x + 2, b.y, 224, () => { cam.removeFromParent(); pov.attach(H.scene, cam); pov.set({ l: { x: -0.2, y: -0.3, z: -0.6, rx: 70, curl: 0.35 }, r: { x: 0.04, y: -0.2, z: -0.75, rx: 92, curl: 0.8 } }); H.update(2); cam.fov = 46; cam.updateProjectionMatrix(); cam.position.set(0.05, 1.5, -0.2); cam.lookAt(0, 0.76, -1.5); E.render(H.scene, cam, { ...LOOK, aperture: 0.0025, focus: 1.9 }); pov.hide(); });
  const bg = Bd; shot(b.x + 256, b.y, 224, () => { cam.removeFromParent(); look(bg, V3(-4.4, 1.0, 5.6), V3(0, 0.6, 1.4), 4, 44); });
  small('VIVID SEA · WARM SUN · ONE HOT ACCENT', b.x, b.y + 440, 'left', 13, '#9DB3D9');
}

// 4 · captions
b = panel(20, 600, 760, 440, 4, 'VIRAL CAPTIONS');
{
  B.fillStyle = '#12306A'; B.beginPath(); B.roundRect(b.x, b.y, b.w, b.h, 10); B.fill();
  const g = B.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h); g.addColorStop(0, '#12A4F5'); g.addColorStop(1, '#0A2E6E'); B.fillStyle = g; B.beginPath(); B.roundRect(b.x, b.y, b.w, b.h, 10); B.fill();
  const rows = [[['A', 'PEARL'], 1, 0.5], [['IS', 'WHAT', 'HAPPENS'], 2, 0.5], [['WHEN', 'AN', 'OYSTER'], 2, 0.5]];
  rows.forEach(([ws, a], i) => { B.save(); B.translate(b.x + b.w / 2, b.y + 64 + i * 98); B.scale(0.6, 0.6); const prev = ctx; void prev; captionText(ws, a, 0, 0, 1); B.restore(); });
  small('ALL CAPS · INTER BLACK · 1-3 WORDS · SPOKEN WORD LIT YELLOW', b.x + b.w / 2, b.y + b.h - 12, "center", 13, '#EAF4FF');
}

// 5 · palette + rules
b = panel(790, 600, 560, 440, 5, 'PALETTE');
{
  const y = swatches(b, [['SEA', '#0845B5'], ['LAGOON', '#12C0DE'], ['SAND', '#F2D58A'], ['HOT', '#FF7A1A'], ['CAPTION', '#FFE14D']]);
  small('GRADE: saturation 1.3 · bloom on highlights only', b.x, y + 14, 'left', 13, '#9DB3D9');
  small('LIGHT: low sun, warm key, cool rim, caustics', b.x, y + 38, 'left', 13, '#9DB3D9');
  small('VOICE af_heart ×1.08 · MUSIC pulse', b.x, y + 62, 'left', 13, '#9DB3D9');
}
b = panel(1360, 600, 540, 440, 6, 'RULES');
rules(b, ['Everything 3D: people and worlds', 'Camera always moving', 'One hero per shot, soft depth of field', 'People act: mood, blink, talk, look', 'POV hands for hands-on steps', 'Hook in 2 s, loop the last line'], b.y + 26, 16, 54);
