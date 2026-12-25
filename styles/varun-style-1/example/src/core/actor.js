// VarunStyle1 actors: real 3D people (not cut-outs). Proportioned humans built from soft capsules and spheres with
// physically-based skin, cloth and hair, a face that acts (brows, eyes, mouth), five-finger hands, and a first-person
// "POV hands" rig (gloved hands + sleeves that live on the camera).
//   const a = new Actor({ skin, hair, hairStyle, top, bottom, shoes, sleeve, outfit, height })
//   scene.add(a.group); a.at(x, y, z); a.turn(deg);
//   a.set({ mood, look: [dx, dy], blink, talk, armL: [forward°, elbow°, out°], armR, legs: 'stand|walk|run|sit', phase, lean, bob, handL, handR })
//   a.lookAt(vec3)  head + eyes follow a point · a.handL / a.handR = attach points for props (a.hold('R', mesh))
//   const pov = new PovHands({ glove, sleeve }); pov.attach(scene, camera); pov.set({ l: {x,y,z,rx,ry,curl}, r: {...} })
import * as THREE from 'three';

const D = Math.PI / 180;
const skinMat = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, metalness: 0, sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#FFB59A'), 0.5), emissive: new THREE.Color(c).multiplyScalar(0.07), clearcoat: 0.08, clearcoatRoughness: 0.5, map: skinTexture(), bumpMap: skinTexture(), bumpScale: 0.35 });
const clothMat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.78, metalness: 0, sheen: 0.8, sheenRoughness: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#FFFFFF'), 0.4), ...o });
const hairMat = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#FFFFFF'), 0.35), clearcoat: 0.25, clearcoatRoughness: 0.35 });
const shadowed = (m) => { m.castShadow = m.receiveShadow = true; return m; };
const mesh = (g, m, x = 0, y = 0, z = 0, parent) => { const o = shadowed(new THREE.Mesh(g, m)); o.position.set(x, y, z); if (parent) parent.add(o); return o; };
/** a capsule hanging down from its joint, total length L */
const limb = (r, L, m, parent) => mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, L - 2 * r), 6, 14), m, 0, -L / 2, 0, parent);
/** a tapered limb (radius r0 at the joint, r1 at the far end) with rounded ends: natural thigh/shin and upper arm/forearm */
const tlimb = (r0, r1, L, m, parent) => {
  const g = new THREE.Group(); parent.add(g); const h = Math.max(0.001, L - r0 - r1);
  mesh(new THREE.SphereGeometry(r0, 20, 14), m, 0, -r0, 0, g); mesh(new THREE.SphereGeometry(r1, 20, 14), m, 0, -(L - r1), 0, g); mesh(new THREE.CylinderGeometry(r0, r1, h, 24, 1, true), m, 0, -(r0 + h / 2), 0, g);
  return g;
};
/** soft noise skin texture (pores + faint freckles) so skin is not a flat plastic colour */
let _skinTex = null;
const skinTexture = () => {
  if (_skinTex) return _skinTex; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#F4F4F4'; x.fillRect(0, 0, 256, 256);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() > 0.5 ? '120,70,50' : '255,255,255'},${0.025 + r() * 0.05})`; x.beginPath(); x.arc(r() * 256, r() * 256, 0.8 + r() * 2.2, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; return (_skinTex = t);
};
/** an iris texture: bright centre, dark limbal ring, fine radial fibres */
const irisTexture = (col) => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const base = new THREE.Color(col), hi = base.clone().lerp(new THREE.Color('#FFFFFF'), 0.35), lo = base.clone().multiplyScalar(0.35);
  const g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, '#' + hi.getHexString()); g.addColorStop(0.55, '#' + base.getHexString()); g.addColorStop(0.92, '#' + lo.getHexString()); g.addColorStop(1, '#0B0B10'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; x.strokeStyle = `rgba(255,255,255,${0.05 + (i % 3) * 0.03})`; x.beginPath(); x.moveTo(64 + Math.cos(a) * 14, 64 + Math.sin(a) * 14); x.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/** five-finger hand hanging down from the wrist, palm facing +z; hand.curl(0 open … 1 fist) */
export function makeHand(m, s = 1, side = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  mesh(new THREE.SphereGeometry(0.036, 14, 12), m, 0, -0.045, 0, g).scale.set(1.05, 1.15, 0.62);
  const fingers = [];
  [[-0.026, 0.05, 0.09], [-0.009, 0.056, 0.1], [0.009, 0.054, 0.095], [0.026, 0.046, 0.08]].forEach(([x, l1, l2], i) => {
    const f = new THREE.Group(); f.position.set(x, -0.08, 0); g.add(f);
    limb(0.0095, l1, m, f); const k = new THREE.Group(); k.position.y = -l1; f.add(k); limb(0.0088, l2 * 0.62, m, k);
    fingers.push([f, k, i]);
  });
  const th = new THREE.Group(); th.position.set(0.036 * side, -0.05, 0.004); th.rotation.z = 0.5 * side; g.add(th); limb(0.0115, 0.04, m, th);
  const tk = new THREE.Group(); tk.position.y = -0.04; th.add(tk); limb(0.01, 0.04, m, tk);
  g.userData.curl = (v) => {
    fingers.forEach(([f, k, i]) => { f.rotation.x = -(0.12 + v * (1.25 - i * 0.06)); k.rotation.x = -(0.1 + v * 1.45); });
    th.rotation.x = -v * 0.55; th.rotation.z = (0.5 - v * 0.35) * side; tk.rotation.x = -v * 0.7;
  };
  g.userData.curl(0.15); g.curl = g.userData.curl;
  return g;
}

const MOODS = {          // brow rise, brow tilt (inner end up = worried), smile, mouth open, eye open
  neutral: [0, 0, 0.1, 0, 1], happy: [0.2, 0, 0.8, 0.15, 0.85], laugh: [0.35, 0, 1, 0.8, 0.6], shock: [1, 0, -0.1, 0.9, 1.35], worried: [0.4, 0.55, -0.5, 0.15, 1.05],
  smug: [0.1, -0.25, 0.55, 0, 0.78], sad: [0.2, 0.7, -0.7, 0, 0.8], angry: [-0.4, -0.8, -0.4, 0.2, 0.9], proud: [0.35, 0, 0.5, 0, 0.95], determined: [-0.15, -0.35, 0.05, 0, 0.95], wonder: [0.8, 0.1, 0.35, 0.35, 1.25],
};

export class Actor {
  constructor({ skin = '#E8B08A', hair = '#3B2A20', hairStyle = 'short', top = '#E8503A', bottom = '#25324D', shoes = '#F2F2F2', sleeve = 'short', outfit = 'casual', height = 1.0, eyes = '#3B6EA5', beard = false, hoodie = false, hat = null, hatCol = '#E8503A', glasses = false, build = 1 } = {}) {
    this.look = { skin, hair, hairStyle, top, bottom, shoes, sleeve, outfit, hat, hatCol, glasses, beard }; this.height = height;
    this.group = new THREE.Group(); const R = (this.root = new THREE.Group()); this.group.add(R); this.group.scale.setScalar(height);
    const SK = skinMat(skin), TOP = clothMat(top), BOT = clothMat(bottom), SH = clothMat(shoes, { roughness: 0.55 }), HAIR = hairMat(hair), dive = outfit === 'diver';
    const bodyCol = dive ? clothMat(top, { roughness: 0.45, sheen: 0.2 }) : TOP, legCol = dive ? clothMat(bottom, { roughness: 0.45, sheen: 0.2 }) : BOT;

    // pelvis + torso
    this.hips = new THREE.Group(); this.hips.position.y = 0.93; R.add(this.hips);
    mesh(new THREE.SphereGeometry(0.17, 20, 14), legCol, 0, 0.0, 0, this.hips).scale.set(0.95 * build, 0.75, 0.5);
    this.spine = new THREE.Group(); this.spine.position.y = 0.06; this.hips.add(this.spine);
    const prof = [[0.001, -0.17], [0.13, -0.16], [0.134, -0.02], [0.126, 0.08], [0.118, 0.21], [0.14, 0.33], [0.156, 0.43], [0.146, 0.51], [0.075, 0.575], [0.001, 0.6]];       // waist-to-shoulder silhouette
    mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40), bodyCol, 0, 0, 0, this.spine).scale.set(1.3 * build, 1, 0.74);
    mesh(new THREE.SphereGeometry(0.17, 24, 16), bodyCol, 0, 0.5, 0, this.spine).scale.set(1.28 * build, 0.42, 0.7);       // shoulders line
    if (hoodie) {
      const dk = clothMat(new THREE.Color(top).multiplyScalar(0.82), { roughness: 0.85 });
      mesh(new THREE.SphereGeometry(0.1, 20, 14), dk, 0, 0.56, -0.075, this.spine).scale.set(1.35, 0.8, 0.85);                                      // hood bunched behind the neck
      mesh(new THREE.TorusGeometry(0.075, 0.022, 10, 28), dk, 0, 0.585, 0.0, this.spine).rotation.x = Math.PI / 2;                                  // collar
      const pk = mesh(new THREE.CapsuleGeometry(0.035, 0.17, 6, 12), dk, 0, 0.13, 0.1, this.spine); pk.rotation.z = Math.PI / 2; pk.scale.set(1, 1, 0.5);   // kangaroo pocket
      const hem = mesh(new THREE.TorusGeometry(0.134, 0.017, 8, 36), dk, 0, -0.15, 0, this.spine); hem.rotation.x = Math.PI / 2; hem.scale.set(1.3 * build, 0.74, 1);
      [-1, 1].forEach((s) => mesh(new THREE.CapsuleGeometry(0.006, 0.12, 4, 8), clothMat('#F4F4F4'), 0.035 * s, 0.47, 0.115, this.spine));                  // drawstrings
    }
    if (dive) {                                                                                                           // air tank
      const tk = clothMat('#F2C230', { roughness: 0.35, metalness: 0.3 }); mesh(new THREE.CapsuleGeometry(0.075, 0.42, 6, 16), tk, 0, 0.3, -0.19, this.spine);
      mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 10), clothMat('#9AA3AD', { metalness: 0.8, roughness: 0.3 }), 0, 0.64, -0.19, this.spine);
    }
    this.neck = new THREE.Group(); this.neck.position.y = 0.55; this.spine.add(this.neck);
    mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.14, 18), SK, 0, 0.04, 0, this.neck);

    // head
    this.head = new THREE.Group(); this.head.position.y = 0.17; this.neck.add(this.head);
    const skull = mesh(new THREE.SphereGeometry(0.108, 32, 24), SK, 0, 0.02, 0, this.head); skull.scale.set(0.93, 1.1, 1.02);
    const jaw = mesh(new THREE.SphereGeometry(0.085, 24, 16), SK, 0, -0.045, 0.018, this.head); jaw.scale.set(0.98, 0.82, 0.95);
    mesh(new THREE.SphereGeometry(0.02, 14, 12), SK, 0, -0.012, 0.108, this.head).scale.set(0.9, 1.15, 1.2);                // nose tip
    mesh(new THREE.CapsuleGeometry(0.011, 0.04, 4, 10), SK, 0, 0.022, 0.1, this.head).rotation.x = -0.25;                          // nose bridge
    [-1, 1].forEach((s) => { mesh(new THREE.SphereGeometry(0.0095, 10, 8), SK, 0.0145 * s, -0.019, 0.1, this.head); mesh(new THREE.SphereGeometry(0.0045, 8, 6), new THREE.MeshBasicMaterial({ color: '#3A1F1A' }), 0.012 * s, -0.026, 0.113, this.head);   // nostrils
      mesh(new THREE.SphereGeometry(0.034, 18, 14), SK, 0.062 * s, -0.012, 0.062, this.head).scale.set(1, 0.9, 0.7);                                                      // cheekbone
      mesh(new THREE.SphereGeometry(0.03, 14, 12), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(skin).lerp(new THREE.Color('#F0606E'), 0.32), roughness: 0.6, transparent: true, opacity: 0.32, depthWrite: false }), 0.066 * s, -0.026, 0.083, this.head).scale.set(1, 0.7, 0.35);   // blush
    });
    mesh(new THREE.SphereGeometry(0.036, 16, 12), SK, 0, -0.092, 0.062, this.head).scale.set(1.1, 0.8, 0.85);                      // chin
    [-1, 1].forEach((s) => mesh(new THREE.SphereGeometry(0.022, 12, 10), SK, 0.1 * s, 0.0, -0.005, this.head).scale.set(0.45, 1.2, 0.8));   // ears
    this.eyes = [-1, 1].map((s) => {
      const e = new THREE.Group(); e.position.set(0.04 * s, 0.025, 0.088); this.head.add(e);
      mesh(new THREE.SphereGeometry(0.0205, 20, 16), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.15, clearcoat: 1 }), 0, 0, 0, e).scale.set(1, 1, 0.62);
      const ball = new THREE.Group(); ball.position.z = 0.0105; e.add(ball);
      mesh(new THREE.CircleGeometry(0.0125, 28), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', map: irisTexture(eyes), roughness: 0.18, clearcoat: 1 }), 0, 0, 0.001, ball);
      mesh(new THREE.CircleGeometry(0.0062, 16), new THREE.MeshBasicMaterial({ color: '#06080C' }), 0, 0, 0.0016, ball);
      mesh(new THREE.CircleGeometry(0.0028, 10), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), 0.004, 0.0045, 0.002, ball);
      const lid = mesh(new THREE.SphereGeometry(0.0222, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), SK, 0, 0, 0, e); lid.scale.set(1, 1, 0.66); lid.rotation.x = Math.PI * 0.5 + 0.2; lid.visible = false;
      const lash = mesh(new THREE.TorusGeometry(0.0222, 0.0017, 6, 18, Math.PI * 1.05), new THREE.MeshBasicMaterial({ color: '#0A0708' }), 0, 0.001, 0.003, e); lash.rotation.z = -0.03; lash.scale.set(1, 0.9, 0.6);
      return { e, ball, lid, s };
    });
    this.brows = [-1, 1].map((s) => mesh(new THREE.CapsuleGeometry(0.0068, 0.034, 4, 8), hairMat(hair), 0.04 * s, 0.062, 0.095, this.head));
    this.brows.forEach((b) => { b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.8); });
    this.mouthMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(skin).lerp(new THREE.Color('#A8423F'), 0.55), roughness: 0.38, clearcoat: 0.5 });
    this.mouthIn = mesh(new THREE.CircleGeometry(0.02, 20), new THREE.MeshBasicMaterial({ color: '#3A0F14' }), 0, -0.052, 0.0985, this.head);
    this.lip = mesh(new THREE.BufferGeometry(), this.mouthMat, 0, 0, 0, this.head); this._mk = '';
    if (beard) { const b = mesh(new THREE.SphereGeometry(0.09, 20, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), HAIR, 0, -0.03, 0.012, this.head); b.scale.set(1.0, 1.1, 1.0); }
    this._hair(HAIR, hairStyle, hair); if (glasses) this._glasses(); if (dive) this._mask(); if (hat && !dive) this._hat(hat, hatCol);

    // arms + legs
    this.arms = {}; this.legs = {};
    [['R', -1], ['L', 1]].forEach(([n, s]) => {
      const sh = new THREE.Group(); sh.position.set(0.225 * s * build, 0.46, 0); this.spine.add(sh);
      const upper = tlimb(0.05, 0.041, 0.31, sleeve === 'none' ? SK : bodyCol, sh); const el = new THREE.Group(); el.position.y = -0.31; sh.add(el);
      tlimb(0.041, 0.031, 0.27, sleeve === 'long' || dive ? bodyCol : SK, el); const wr = new THREE.Group(); wr.position.y = -0.285; el.add(wr);
      if (hoodie) { const cf = mesh(new THREE.TorusGeometry(0.033, 0.011, 8, 20), clothMat(new THREE.Color(top).multiplyScalar(0.8), { roughness: 0.9 }), 0, -0.258, 0, el); cf.rotation.x = Math.PI / 2; }
      const hand = makeHand(dive ? clothMat('#1A1D26', { roughness: 0.5 }) : SK, 1, s); hand.rotation.y = -Math.PI / 2 * s; wr.add(hand);
      this.arms[n] = { sh, el, wr, hand, s }; this['hand' + n] = wr; void upper;
      const hp = new THREE.Group(); hp.position.set(0.095 * s * build, -0.02, 0); this.hips.add(hp);
      tlimb(0.086, 0.062, 0.46, legCol, hp); const kn = new THREE.Group(); kn.position.y = -0.46; hp.add(kn); tlimb(0.062, 0.045, 0.44, legCol, kn);
      const ft = new THREE.Group(); ft.position.y = -0.46; kn.add(ft);
      if (dive) { const f = mesh(new THREE.BoxGeometry(0.12, 0.02, 0.34), clothMat('#F2C230', { roughness: 0.5 }), 0, -0.01, 0.1, ft); void f; }
      else {
        const sole = clothMat('#F7F7F7', { roughness: 0.45 });
        mesh(new THREE.SphereGeometry(0.055, 20, 14), SH, 0, -0.028, 0.055, ft).scale.set(1.0, 0.68, 2.25);                                   // sneaker upper
        const ms = mesh(new THREE.CapsuleGeometry(0.052, 0.2, 6, 14), sole, 0, -0.066, 0.058, ft); ms.rotation.x = Math.PI / 2; ms.scale.set(1, 1, 0.34);   // midsole
        mesh(new THREE.SphereGeometry(0.04, 14, 10), sole, 0, -0.03, 0.15, ft).scale.set(1.05, 0.7, 1.0);                                       // toe cap
        mesh(new THREE.BoxGeometry(0.05, 0.012, 0.08), clothMat('#FFFFFF', { roughness: 0.6 }), 0, 0.006, 0.05, ft).rotation.x = -0.35;         // laces
      }
      this.legs[n] = { hp, kn, ft, s };
    });
    this.set({});
  }

  _hair(HAIR, style, col) {
    const H = this.head, cap = (r = 0.114, th = 0.5, y = 0.02, z = -0.012, sc = [0.95, 1.12, 1.05]) => { const m = mesh(new THREE.SphereGeometry(r, 28, 20, 0, Math.PI * 2, 0, Math.PI * th), HAIR, 0, y, z, H); m.scale.set(...sc); m.rotation.x = -0.3; return m; };
    if (style === 'bald') return;
    if (style === 'buzz') { cap(0.111, 0.5, 0.02, -0.006); return; }
    if (style === 'short') { cap(0.114, 0.52); mesh(new THREE.SphereGeometry(0.052, 14, 10), HAIR, 0.0, 0.1, 0.07, H).scale.set(1.6, 0.65, 0.9); return; }
    if (style === 'long') { cap(0.116, 0.54); mesh(new THREE.CapsuleGeometry(0.09, 0.26, 8, 16), HAIR, 0, -0.1, -0.05, H).scale.set(1.15, 1, 0.55); [-1, 1].forEach((s) => mesh(new THREE.CapsuleGeometry(0.02, 0.18, 6, 10), HAIR, 0.095 * s, -0.04, 0.03, H)); return; }
    if (style === 'bun') { cap(0.114, 0.52); mesh(new THREE.SphereGeometry(0.05, 16, 12), HAIR, 0, 0.14, -0.05, H); return; }
    if (style === 'curly') {
      cap(0.108, 0.5, 0.015, -0.015);
      for (let i = 0; i < 90; i++) {
        const ph = Math.acos(1 - (i / 90) * 0.92), th = i * 2.399963, r = 0.1 + (i % 4) * 0.008, sx = Math.sin(ph) * Math.cos(th), sz = Math.sin(ph) * Math.sin(th), cy = Math.cos(ph);
        if (sz > 0.45 && cy < 0.62) continue;                                              // keep the forehead clear
        mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.006, 10, 8), HAIR, sx * r, 0.02 + cy * r * 1.12, sz * r - 0.012, H);
      } return; }
    if (style === 'ponytail') { cap(0.114, 0.52); mesh(new THREE.CapsuleGeometry(0.03, 0.2, 6, 12), HAIR, 0, -0.04, -0.13, H).rotation.x = -0.35; return; }
    void col;
  }
  _glasses() { const m = clothMat('#1B1D22', { roughness: 0.3 }); [-1, 1].forEach((s) => { const t = mesh(new THREE.TorusGeometry(0.03, 0.0035, 8, 24), m, 0.04 * s, 0.025, 0.104, this.head); t.scale.set(1, 0.85, 1); }); mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), m, 0, 0.03, 0.105, this.head); }
  _mask() {
    const h = this.head, rub = clothMat('#101419', { roughness: 0.55 });
    const fr = mesh(new THREE.TorusGeometry(0.075, 0.011, 10, 32), rub, 0, 0.03, 0.098, h); fr.scale.set(1.28, 0.7, 1);
    const gl = mesh(new THREE.CircleGeometry(0.073, 28), new THREE.MeshPhysicalMaterial({ color: '#9FE8FF', transparent: true, opacity: 0.22, roughness: 0.02, metalness: 0, clearcoat: 1 }), 0, 0.03, 0.1, h); gl.scale.set(1.28, 0.7, 1);
    const st = mesh(new THREE.TorusGeometry(0.112, 0.01, 8, 28, Math.PI * 1.5), clothMat('#FF6A1A'), 0, 0.03, -0.0, h); st.rotation.set(Math.PI / 2, 0, Math.PI * 0.25);
    mesh(new THREE.CapsuleGeometry(0.012, 0.3, 6, 10), clothMat('#FF6A1A', { roughness: 0.4 }), 0.115, 0.15, -0.03, h);                  // snorkel
  }
  _hat(kind, col) {
    const h = this.head, M = clothMat(col, { roughness: 0.6 });
    if (kind === 'cap') { const c = mesh(new THREE.SphereGeometry(0.118, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M, 0, 0.045, -0.004, h); c.scale.set(0.97, 1, 1.05); const b = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.008, 24, 1, false, -Math.PI / 2, Math.PI), M, 0, 0.055, 0.1, h); b.scale.set(1, 1, 0.9); b.rotation.x = 0.12; }
    if (kind === 'beanie') { mesh(new THREE.SphereGeometry(0.118, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), M, 0, 0.03, -0.005, h).scale.set(0.97, 1.15, 1.04); mesh(new THREE.SphereGeometry(0.03, 12, 10), M, 0, 0.17, -0.005, h); }
    if (kind === 'hardhat') { mesh(new THREE.SphereGeometry(0.122, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M, 0, 0.05, 0, h).scale.set(1, 1, 1.05); mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 24), M, 0, 0.052, 0.01, h); }
    if (kind === 'captain') { mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.07, 24), M, 0, 0.12, 0.0, h); mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.012, 24), clothMat('#141821'), 0, 0.087, 0.03, h); mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 14), clothMat('#F2C230', { metalness: 0.7, roughness: 0.3 }), 0, 0.11, 0.124, h); }
  }
  _mouth(smile, open) {
    const key = smile.toFixed(2) + open.toFixed(2); if (key === this._mk) return; this._mk = key;
    const w = 0.026 + 0.012 * Math.max(0, smile), curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, 0.012 * smile, 0), new THREE.Vector3(0, -0.02 * smile - open * 0.018, 0.004), new THREE.Vector3(w, 0.012 * smile, 0));
    this.lip.geometry.dispose(); this.lip.geometry = new THREE.TubeGeometry(curve, 16, 0.0058 + open * 0.001, 8); this.lip.position.set(0, -0.052, 0.1);
    this.mouthIn.scale.set(Math.max(0.01, w / 0.02 * (open > 0.05 ? 1 : 0)), Math.max(0.01, open * 1.6 + 0.01), 1); this.mouthIn.visible = open > 0.05; this.mouthIn.position.y = -0.052 - open * 0.012 - 0.004 * Math.max(0, smile);
  }

  at(x, y, z) { this.group.position.set(x, y, z); return this; }
  turn(deg) { this.group.rotation.y = deg * D; return this; }
  /** hold a mesh/group in a hand ('R' or 'L'); it is parented at the palm */
  hold(side, obj, pos = [0, -0.075, 0.02]) { const w = this['hand' + side]; obj.position.set(...pos); w.add(obj); return obj; }
  lookAt(v) {
    const p = new THREE.Vector3(); this.head.getWorldPosition(p); const d = v.clone().sub(p), yaw = Math.atan2(d.x, d.z) - this.group.rotation.y, pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    const wrap = Math.atan2(Math.sin(yaw), Math.cos(yaw)); this._look = [THREE.MathUtils.clamp(wrap, -1.1, 1.1), THREE.MathUtils.clamp(-pitch, -0.6, 0.6)]; return this;
  }
  set(st = {}) {
    const mo = MOODS[st.mood || 'neutral'] || MOODS.neutral, [rise, tilt, smile0, open0, eyeOpen] = mo, talk = st.talk || 0, blink = st.blink || 0;
    const smile = smile0, open = Math.min(1, open0 + talk * 0.55);
    this._mouth(Math.round(smile * 10) / 10, Math.round(open * 8) / 8);
    this.brows.forEach((b, i) => { const s = i === 0 ? -1 : 1; b.position.y = 0.062 + rise * 0.016; b.rotation.z = Math.PI / 2 - s * tilt * 0.35 * -1 + (s * tilt * 0.0); b.rotation.z = Math.PI / 2 + s * tilt * 0.38; });
    const lk = st.look || (this._look ? [this._look[0] * 0.0, 0] : [0, 0]);
    this.eyes.forEach((e) => { const o = Math.max(0.05, eyeOpen * (1 - 0.92 * blink)); e.e.scale.set(1, o, 1); e.ball.position.x = lk[0] * 0.007; e.ball.position.y = lk[1] * 0.006; });
    if (this._look && !st.noHead) { this.head.rotation.y = this._look[0] * 0.6; this.head.rotation.x = this._look[1] * 0.6; this.eyes.forEach((e) => { e.ball.position.x = this._look[0] * 0.003; }); } else { this.head.rotation.y = st.headYaw ? st.headYaw * D : 0; this.head.rotation.x = st.headPitch ? st.headPitch * D : 0; }
    const arm = (n, a = [0, 0, 0]) => { const r = this.arms[n]; r.sh.rotation.set(-a[0] * D, 0, a[2] * D * r.s); r.el.rotation.x = -(a[1] || 0) * D; };
    arm("R", st.armR || [4, 14, 5]); arm("L", st.armL || [4, 14, 5]); this.arms.R.hand.curl(st.handR ?? 0.15); this.arms.L.hand.curl(st.handL ?? 0.15);
    const lg = st.legs || 'stand', ph = st.phase || 0, run = lg === 'run' ? 1.5 : 1, walking = lg === 'walk' || lg === 'run';
    ['R', 'L'].forEach((n, i) => {
      const L = this.legs[n], sw = Math.sin(ph + i * Math.PI);
      if (lg === 'sit') { L.hp.rotation.set(-90 * D, 0, 0); L.kn.rotation.x = 90 * D; L.ft.rotation.x = 0; }
      else if (lg === 'jump') { L.hp.rotation.x = -0.5; L.kn.rotation.x = 1.0; L.ft.rotation.x = 0.3; }
      else if (lg === 'swim') { const k = Math.sin(ph * 1.4 + i * Math.PI) * 0.35; L.hp.rotation.x = k - 0.1; L.kn.rotation.x = 0.2 + Math.abs(k) * 0.4; L.ft.rotation.x = 0.4; }
      else { L.hp.rotation.x = walking ? sw * 0.55 * run : 0; L.kn.rotation.x = walking ? Math.max(0, -sw) * 0.9 * run + 0.05 : 0.02; L.ft.rotation.x = walking ? -Math.max(0, sw) * 0.3 : 0; }
      L.hp.rotation.z = 0.02 * L.s;
    });
    if (walking && !st.armR) this.arms.R.sh.rotation.x = Math.sin(ph) * 0.5 * run, this.arms.L.sh.rotation.x = -Math.sin(ph) * 0.5 * run;
    this.hips.position.y = (lg === 'sit' ? 0.5 : lg === 'swim' ? 0.93 : 0.93) + (st.bob ?? (walking ? Math.abs(Math.sin(ph)) * 0.025 : 0));
    this.spine.rotation.x = (st.lean || 0) * D; this.spine.rotation.z = (st.tilt || 0) * D; this.hips.rotation.x = lg === 'swim' ? 80 * D : 0; this.hips.rotation.y = (st.twist || 0) * D;
    return this;
  }
}

/** First-person hands that live on the camera: big gloved hands + coloured sleeves, as in a game POV. */
export class PovHands {
  constructor({ glove = '#1F5BFF', sleeve = '#FF6A1A' } = {}) {
    this.group = new THREE.Group(); const G = clothMat(glove, { roughness: 0.4, sheen: 0.4 }), S = clothMat(sleeve, { roughness: 0.55 });
    const mk = (s) => { const g = new THREE.Group(); const arm = mesh(new THREE.CapsuleGeometry(0.055, 0.7, 8, 18), S, 0, 0, 0, g); arm.position.y = -0.38; const h = makeHand(G, 1.55, s); h.rotation.y = -Math.PI / 2 * s; g.add(h); g.userData.hand = h; this.group.add(g); return g; };
    this.l = mk(1); this.r = mk(-1); this.set({});
  }
  attach(scene, cam) { if (cam.parent !== scene) scene.add(cam); cam.add(this.group); this.cam = cam; return this; }
  hide() { this.group.visible = false; } show() { this.group.visible = true; }
  /** each hand: x, y, z in camera space (z negative = in front), rx/ry/rz rotation°, curl 0..1 */
  set({ l = {}, r = {} } = {}) {
    const P = (g, o, dx) => { g.position.set(o.x ?? dx, o.y ?? -0.28, o.z ?? -0.55); g.rotation.set((o.rx ?? 62) * D, (o.ry ?? 0) * D, (o.rz ?? 0) * D); g.userData.hand.curl(o.curl ?? 0.25); };
    P(this.l, l, -0.22); P(this.r, r, 0.22); return this;
  }
}
