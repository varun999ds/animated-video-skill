// RealHost: a real rigged, textured human (Michelle.glb from the three.js examples, Mixamo skeleton, MIT licence) posed by code.
//   await loadAssets();                       // once, before buildShots (main.js does it)
//   const h = new RealHost({ height: 1.68 }); scene.add(h.group); h.at(x, 0, z).turn(deg);
//   h.set({ t, talk: 0..1, armL: [elev, az, bend], armR: [...], head: [yawDeg, pitchDeg], lean })
//     arm: elev = degrees above horizontal (T-pose = 0, hanging = -75, raised = +80); az = degrees swung forward (toward +z);
//     bend = elbow flexion in degrees (hand comes forward).   h.lookAt(vec3) turns the head toward a point.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

let GLB = null;
export async function loadAssets(base = "assets/") {
  if (GLB) return GLB; const ld = new GLTFLoader();
  try { GLB = await ld.loadAsync(base + "host.glb"); } catch (e) { GLB = await ld.loadAsync(base + "Michelle.glb"); }   // drop your own Mixamo / Ready Player Me rig in assets/host.glb
  return GLB;
}

const D = Math.PI / 180, AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const qa = (axis, deg) => new THREE.Quaternion().setFromAxisAngle(axis, deg * D);

export class RealHost {
  constructor({ height = 1.68, outfit = null } = {}) {
    if (!GLB) throw new Error('RealHost: call await loadAssets() first');
    this.group = new THREE.Group(); const model = (this.model = clone(GLB.scene)); this.group.add(model);
    model.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material; if (m) { m.envMapIntensity = 0.9; if (m.roughness !== undefined) m.roughness = Math.min(0.75, m.roughness ?? 0.7); } } });
    if (outfit) model.traverse((o) => { if (o.isSkinnedMesh && /suit|cloth|outfit/i.test(o.name) && o.material.map) this._restyle(o, outfit); });
    const gb = new THREE.Box3(); model.traverse((o) => { if (o.isSkinnedMesh) { o.geometry.computeBoundingBox(); gb.union(o.geometry.boundingBox); } });   // the skinned mesh is authored in metres
    const h = gb.max.y - gb.min.y; model.scale.setScalar(height / h); model.position.y = -gb.min.y * (height / h);
    this.group.updateMatrixWorld(true);
    this.B = {}; this.bind = {}; this.bindW = {};
    model.traverse((o) => { if (o.isBone) { const n = o.name.replace(/^mixamorig:?/, ''); this.B[n] = o; this.bind[n] = o.quaternion.clone(); } });
    Object.entries(this.B).forEach(([n, b]) => { this.bindW[n] = b.getWorldQuaternion(new THREE.Quaternion()); });
    this.morphMeshes = []; model.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) this.morphMeshes.push(o); });   // Ready Player Me avatars: jawOpen, eyeBlinkLeft/Right, mouthSmile, visemes
    this.dirBind = {}; [["L", "LeftArm", "LeftForeArm"], ["R", "RightArm", "RightForeArm"]].forEach(([k, a, f]) => { const pa = new THREE.Vector3(), pf = new THREE.Vector3(); this.B[a].getWorldPosition(pa); this.B[f].getWorldPosition(pf); this.dirBind[k] = pf.sub(pa).normalize(); });
    this.height = height; this._look = [0, 0]; if (typeof window !== "undefined") window.__host = this;
  }
  /** recolour an outfit texture: the UV islands of triangles above the waist get `top`, the rest `bottom` (keeps cloth shading, softens logos) */
  _restyle(mesh, { top = '#F2EEE6', bottom = '#1C2231', waist = 0.68 } = {}) {
    const img = mesh.material.map.image, W = img.width, H = img.height, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const g = mesh.geometry, pos = g.attributes.position, uv = g.attributes.uv; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y, cut = y0 + (y1 - y0) * waist;
    const mc = mk(W, H), mx = mc.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H); mx.fillStyle = '#F00'; mx.strokeStyle = '#F00'; mx.lineWidth = 3;
    const ix = g.index ? g.index.array : null, n = ix ? ix.length : pos.count;
    for (let i = 0; i < n; i += 3) {
      const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2;
      if ((pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3 < cut) continue;
      mx.beginPath(); mx.moveTo(uv.getX(a) * W, uv.getY(a) * H); mx.lineTo(uv.getX(b) * W, uv.getY(b) * H); mx.lineTo(uv.getX(c) * W, uv.getY(c) * H); mx.closePath(); mx.fill(); mx.stroke();
    }
    const oc = mk(W, H), ox = oc.getContext('2d'); ox.drawImage(img, 0, 0); const bc = mk(W, H), bx = bc.getContext('2d'); bx.filter = 'blur(5px)'; bx.drawImage(img, 0, 0);
    const O = ox.getImageData(0, 0, W, H), B = bx.getImageData(0, 0, W, H), M = mx.getImageData(0, 0, W, H), T = new THREE.Color(top), K = new THREE.Color(bottom);
    for (let p = 0; p < O.data.length; p += 4) {
      const isTop = M.data[p] > 128;
      if (isTop) { const l = (0.3 * B.data[p] + 0.59 * B.data[p + 1] + 0.11 * B.data[p + 2]) / 255; const k = 0.62 + 0.55 * l; O.data[p] = Math.min(255, T.r * 255 * k); O.data[p + 1] = Math.min(255, T.g * 255 * k); O.data[p + 2] = Math.min(255, T.b * 255 * k); }
      else if (M.data[p] <= 128 && (O.data[p + 2] > O.data[p] + 12)) { const l = (0.3 * O.data[p] + 0.59 * O.data[p + 1] + 0.11 * O.data[p + 2]) / 255; const k = 0.35 + 1.1 * l; O.data[p] = Math.min(255, K.r * 255 * k); O.data[p + 1] = Math.min(255, K.g * 255 * k); O.data[p + 2] = Math.min(255, K.b * 255 * k); }
    }
    ox.putImageData(O, 0, 0); const tex = new THREE.CanvasTexture(oc); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 8; tex.needsUpdate = true; mesh.material.map = tex; mesh.material.needsUpdate = true;
  }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
  turn(deg) { this.group.rotation.y = deg * D; return this; }
  lookAt(v) {
    const p = new THREE.Vector3(); this.B.Head.getWorldPosition(p); const d = v.clone().sub(p), yaw = Math.atan2(d.x, d.z) - this.group.rotation.y, pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    this._look = [THREE.MathUtils.clamp(Math.atan2(Math.sin(yaw), Math.cos(yaw)) / D, -50, 50), THREE.MathUtils.clamp(-pitch / D, -25, 25)]; return this;
  }
  /** local = Pb^-1 * (Ut^-1 * D * Ut) * Pb * bindLocal : apply a world-space delta D to a bone whose ancestors already moved by Ut */
  _apply(name, parent, Dw, Ut = new THREE.Quaternion()) {
    const Pb = this.bindW[parent], conj = Ut.clone().invert().multiply(Dw).multiply(Ut);
    this.B[name].quaternion.copy(Pb.clone().invert().multiply(conj).multiply(Pb).multiply(this.bind[name])); return Dw.clone().multiply(Ut);
  }
  _arm(side, [elev = -75, az = 10, bend = 15]) {
    const L = side === 'L', s = L ? 1 : -1, up = L ? 'LeftArm' : 'RightArm', fa = L ? 'LeftForeArm' : 'RightForeArm', hd = L ? 'LeftHand' : 'RightHand', sh = L ? 'LeftShoulder' : 'RightShoulder';
    const dT = new THREE.Vector3(s, 0, 0).applyQuaternion(qa(AX.y, -az * s).multiply(qa(AX.z, elev * s))), dB = this.dirBind[side];   // target arm direction vs bind direction (works for T-pose and A-pose rigs)
    const U = new THREE.Quaternion().setFromUnitVectors(dB, dT);
    this._apply(up, sh, U);
    const d = dT.clone(), axis = new THREE.Vector3().crossVectors(d, AX.z).normalize();
    const F = new THREE.Quaternion().setFromAxisAngle(axis, bend * D);
    const Ut = this._apply(fa, up, F, U);
    this._apply(hd, fa, new THREE.Quaternion().setFromAxisAngle(axis, bend * 0.12 * D), Ut);
    // relaxed fingers: slight curl (local z)
    if (!this.curl) return;
    const side2 = L ? 'Left' : 'Right';
    ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].forEach((f) => [1, 2, 3].forEach((i) => { const b = this.B[`${side2}Hand${f}${i}`]; if (b) b.quaternion.copy(this.bind[`${side2}Hand${f}${i}`]).multiply(new THREE.Quaternion().setFromAxisAngle(AX.z, -s * this.curl * (f === 'Thumb' ? 0.3 : 1) * (0.5 + 0.25 * i))); }));
  }
  _morph(name, v) { this.morphMeshes.forEach((m) => { const i = m.morphTargetDictionary[name]; if (i !== undefined) m.morphTargetInfluences[i] = v; }); }
  set({ t = 0, talk = 0, blink = null, smile = 0.25, armL = [-75, 10, 15], armR = [-75, 10, 15], head = null, lean = 0, curl = 0, sway = 1 } = {}) {
    this.curl = curl; const B = this.B, b = this.bind;
    this._arm('L', armL); this._arm('R', armR);
    const breathe = Math.sin(t * 1.9) * 0.012 * sway, nod = Math.sin(t * 9) * 0.03 * talk;
    B.Spine.quaternion.copy(b.Spine).multiply(qa(AX.x, lean + breathe / D)); B.Spine1.quaternion.copy(b.Spine1).multiply(qa(AX.y, Math.sin(t * 0.7) * 1.5 * sway));
    const yaw = head ? head[0] : this._look[0] * 0.7, pit = head ? head[1] : this._look[1] * 0.7;
    B.Neck.quaternion.copy(b.Neck).multiply(qa(AX.y, yaw * 0.4)).multiply(qa(AX.x, pit * 0.4 + nod / D * 0.4));
    B.Head.quaternion.copy(b.Head).multiply(qa(AX.y, yaw * 0.6 + Math.sin(t * 5.3) * talk * 2)).multiply(qa(AX.x, pit * 0.6 + nod / D * 0.6));
    B.Hips.quaternion.copy(b.Hips).multiply(qa(AX.y, Math.sin(t * 0.6) * 2 * sway));
    if (this.morphMeshes.length) {
      const bl = blink ?? (((t + 0.7) % 3.4) < 0.12 ? 1 : 0), jaw = talk * (0.06 + 0.17 * Math.abs(Math.sin(t * 11)));
      this._morph("jawOpen", jaw); this._morph("mouthOpen", jaw * 0.5); this._morph("eyeBlinkLeft", bl); this._morph("eyeBlinkRight", bl); this._morph("mouthSmileLeft", smile); this._morph("mouthSmileRight", smile);
    }
    this.group.updateMatrixWorld(true); return this;
  }
}
