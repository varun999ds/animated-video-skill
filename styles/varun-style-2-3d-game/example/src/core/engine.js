// Renderer + cartoon-film look: neutral tone curve (keeps colours saturated), soft shadows, environment light, bloom, depth of field, vignette + grain.
//   const E = makeEngine(canvas)   ·   E.render(scene, camera, { bloom, focus, aperture, maxblur, grade })
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const W = 1080, H = 1920;
/** render quality from the URL: the default 1.4 supersamples for fine detail; ?res=0.6 renders 3D at 60% size (upscaled), ?aa=0 turns MSAA off, ?shadow=1024 */
const Q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const RES = +(Q.get('res') || 1.4), AA = +(Q.get('aa') ?? 4), SHADOW = +(Q.get('shadow') || 2048);
// "Punch" grade (owner request 2026-12-01: no haze, strong contrast, distinct colours, crisp detail): sharpen + local
// contrast, a black point, an S curve, vibrance (dull colours gain most), cool shadows against warm highlights.
const GRADE = {
  uniforms: { tDiffuse: { value: null }, uVig: { value: 0.28 }, uGrain: { value: 0 }, uTime: { value: 0 }, uWarm: { value: 0.02 }, uSat: { value: 1.34 }, uCon: { value: 0.38 }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig, uGrain, uTime, uWarm, uSat, uCon; uniform vec2 uPx; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 7.13) * 43758.5453); }
    vec3 tap(float x, float y){ return texture2D(tDiffuse, vUv + vec2(x, y) * uPx).rgb; }
    float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
    void main(){ vec3 c = tap(0.0, 0.0);
      vec3 near = (tap(1.2, 0.0) + tap(-1.2, 0.0) + tap(0.0, 1.2) + tap(0.0, -1.2)) * 0.25;
      vec3 wide = (tap(16.0, 0.0) + tap(-16.0, 0.0) + tap(0.0, 16.0) + tap(0.0, -16.0) + tap(11.0, 11.0) + tap(-11.0, 11.0) + tap(11.0, -11.0) + tap(-11.0, -11.0)) * 0.125;
      c += clamp((c - near) * 0.5, -0.12, 0.12) + clamp((lum(c) - lum(wide)) * 0.22, -0.07, 0.07);
      c = clamp((c - 0.014) / 0.986, 0.0, 1.0);
      c = mix(c, c * c * (3.0 - 2.0 * c), uCon);
      float l = lum(c), s = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
      c = mix(vec3(l), c, 1.0 + (uSat - 1.0) * (1.25 - s));
      c += vec3(-0.012, -0.002, 0.026) * (1.0 - smoothstep(0.0, 0.55, l)) + vec3(0.018, 0.004, -0.018) * smoothstep(0.5, 1.0, l);
      c.r += uWarm * 0.5; c.b -= uWarm * 0.5;
      vec2 d = vUv - 0.5; d.x *= 0.5625; c *= 1.0 - uVig * smoothstep(0.25, 0.75, length(d) * 1.4);
      c += (h(vUv * 1000.0) - 0.5) * uGrain; gl_FragColor = vec4(c, 1.0); }`,
};

/** once per scene: less flat fill (environment, sky light), crisper shadows, haze pushed far back. scene.userData.noPunch skips it */
function punch(scene) {
  if (scene.userData.punched || scene.userData.noPunch) return;
  scene.userData.punched = true;
  scene.environmentIntensity *= 0.55;
  scene.traverse((o) => { if (o.isHemisphereLight) o.intensity *= 0.78; else if (o.isDirectionalLight && o.castShadow) { o.shadow.radius = 2.5; o.intensity *= 0.95; } });
  if (scene.fog?.isFog) { scene.fog.near *= 2; scene.fog.far *= 1.8; } else if (scene.fog?.isFogExp2) scene.fog.density *= 0.65;
}

export function makeEngine(canvas, { w = W, h = H, samples = 4, shadowSize = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false); renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer), envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples });
  renderer.userData = { shadowSize };
  const composer = new EffectComposer(renderer, rt); composer.setSize(w, h);
  const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); composer.addPass(rp);
  const bokeh = new BokehPass(rp.scene, rp.camera, { focus: 3, aperture: 0.002, maxblur: 0.008 }); composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.35, 0.6, 0.85); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GRADE); composer.addPass(grade);
  return {
    renderer, envMap, composer,
    /** look = { bloom, bloomThreshold, focus (m), aperture (0 = all sharp), maxblur, exposure, vignette, grain, warm, t } */
    render(scene, camera, look = {}) {
      punch(scene); rp.scene = scene; rp.camera = camera; bokeh.scene = scene; bokeh.camera = camera;
      bokeh.enabled = (look.aperture ?? 0.0015) > 0;
      bokeh.uniforms.focus.value = look.focus ?? 3; bokeh.uniforms.aperture.value = (look.aperture ?? 0.0015) * 0.35; bokeh.uniforms.maxblur.value = (look.maxblur ?? 0.006) * 0.6;
      bloom.strength = (look.bloom ?? 0.3) * 0.5; bloom.threshold = Math.max(look.bloomThreshold ?? 0.85, 1.1); bloom.radius = 0.35;
      renderer.toneMappingExposure = (look.exposure ?? 1.0) * (look.exposureTrim ?? 0.92);
      grade.uniforms.uVig.value = Math.max(look.vignette ?? 0.28, 0.26); grade.uniforms.uGrain.value = look.grain ?? 0; grade.uniforms.uSat.value = Math.min(look.sat ?? 1.34, 1.38); grade.uniforms.uCon.value = Math.max(look.contrast ?? 0.38, 0.36); grade.uniforms.uPx.value.set(1 / w, 1 / h); grade.uniforms.uWarm.value = look.warm ?? 0.02; grade.uniforms.uTime.value = look.t ?? 0;
      composer.render();
    },
  };
}
/** the default light rig: warm key with soft shadow, cool fill, rim, sky/ground bounce. Returns { key, rim, group } */
export function lightRig(scene, { key = '#FFE2C2', keyI = 3.2, keyPos = [2.5, 4, 3], rimCol = '#BFD8FF', rimI = 2.2, sky = '#FFF4E6', ground = '#8C6E55', hemiI = 0.9, shadowBox = 3, target = [0, 1, 0] } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const k = new THREE.DirectionalLight(key, keyI); k.position.set(...keyPos); k.target.position.set(...target); k.castShadow = true;
  k.shadow.mapSize.set(SHADOW, SHADOW); k.shadow.bias = -0.0004; k.shadow.normalBias = 0.02; k.shadow.radius = 6;
  Object.assign(k.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 0.1, far: 20 }); k.shadow.camera.updateProjectionMatrix();
  g.add(k, k.target);
  const r = new THREE.DirectionalLight(rimCol, rimI); r.position.set(-3, 3, -3); g.add(r);
  g.add(new THREE.HemisphereLight(sky, ground, hemiI));
  return { key: k, rim: r, group: g };
}
export function camera(fov = 30) { return new THREE.PerspectiveCamera(fov, W / H, 0.05, 800); }
