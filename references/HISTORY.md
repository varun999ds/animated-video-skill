# History log (read only when debugging something it names)

## Verified outputs
- `how-a-pearl-is-born` (30 s, 12 shots) and `how-rainbows-form` (40 s, 11 shots): both rendered, voice and music audible (mean ≈ -17.5 dB).
  Their `script.json` + `src/shots.js` are kept in `styles/varun-style-1/examples/`.
- Not yet re-run after VarunStyle1 was added: `bash scripts/selftest.sh` for the other six styles.

## Added 2026-11-17: curious-by-design (channel intro, 34 s)
- Worked example `styles/varun-style-1/examples/curious-by-design/` (needs `src/core/intro.js`, also copied into `example/src/core/`): rooftop host + sign, glowing "studio" (neural net, brain, exploding cube, icon ring, blueprint bulb), Roman ruins. Use it for abstract/explainer intros.
- Pitfalls: studio scenes need `bloomThreshold >= 1.1` and low env intensity or icons blow out; keep icon ring camera >= 10 m back; put captions-safe subjects above y=1250px; sign/host layout: camera z~6, fov 44, host x=-0.5, sign behind at y+0.45.
- Per-shot actor/sign moves must be set inside each shot's draw (state persists between frames).

## Added 2026-11-17 (later): realistic host + more music
- Music beds: see `references/MUSIC.md` (pulse, dance, hype, synthwave, lofi, bounce, bed, tension). `tools/mix.py` takes the project dir: `python tools/mix.py .`.
- `Actor` upgrade (VarunStyle1 `actor.js`): skin pore texture + bump, cheekbones, chin, nose bridge + nostrils, blush, iris texture, lashes, tapered limbs
  (`tlimb`), lathe torso with a waist, sneakers with sole and toe cap, 90-curl hair, and `hoodie: true` (hood, collar, pocket, drawstrings, cuffs, hem).
  It is a stylised-realistic 3D person, not photoreal. Realism is mostly framing: show the host from the waist up at 3-4 m (fov 40), not full-body at 6 m.
- Do not let the pelvis sphere poke through a hoodie: pelvis scale z 0.5, torso lathe runs down to y -0.17.
- Default arms now hang slightly bent ([4, 14, 5]); pass armL/armR to override.
- Bash tool quirk: heredocs that contain many apostrophes/quotes can fail with "unexpected EOF". Write such files with the Write tool, then run them.

## Added 2026-11-17 (later still): real rigged host (RealHost) + louder music
- Owner disliked the procedural capsule people and asked for something more realistic. Approved download from the official three.js r170 repo (MIT):
  `assets/Michelle.glb` (3.3 MB, Mixamo rig, textured stylised game-style woman), `vendor/addons/loaders/GLTFLoader.js`, `vendor/addons/utils/{SkeletonUtils,BufferGeometryUtils}.js`.
- Use `src/core/realhost.js`: `await loadAssets()` (main.js does it) then `new RealHost({ height: 1.68 })`, `host.set({ t, talk, armL: [elev, az, bend], armR, head, lean })`, `host.lookAt(v)`, `.at()`, `.turn()`.
  Arm angles: elev = deg above horizontal (hang -75, point forward 0..20, raise +72), az = deg swung forward, bend = elbow deg. Call `lookAt` BEFORE `set` and look at a fixed point (not the camera) so frames stay deterministic.
- Pitfalls: GLTFLoader strips ":" from bone names (`mixamorigHead`), RealHost handles it. `Box3.setFromObject` on a skinned model is wrong (scale 434): use the skinned geometry bounding box (metres).
  No mouth/blink morphs in Michelle, so talking = head nods + gestures only. Michelle wears sunglasses and headphones: it is stylised, not photoreal.
- For true realism the owner can export a free Ready Player Me or Mixamo avatar (.glb, T-pose, with the standard Hips/Spine/LeftArm... bones) to `assets/host.glb`; loadAssets prefers it. RPM avatars have visemes/blink morph targets: a lip-sync step could be added.
- Old procedural `Actor` is kept (other examples use it).
- Screenshot of the Browser pane can time out; use `node tools/capture.mjs frames review/x "t1,t2"` for QA instead.
- 2026-11-17: owner asked for a "sophisticated looking host" and chose to export a Ready Player Me avatar themselves (T-pose .glb -> `assets/host.glb` in the project). `RealHost` now drives RPM morph targets (jawOpen, eyeBlink, mouthSmile) automatically. Default music for the channel intro is now `cinematic`.
  RPM checklist: check bone names (Hips, Spine, LeftArm...), finger curl direction (`curl` param, may need a sign flip), scale (union of skinned-mesh bboxes), then re-render with `make_video.sh`.
- 2026-11-17 (final host): owner said "do it yourself" so the host is now the CC0 MPFB avatar `styles/varun-style-1/assets-extra/host-mpfb.glb` (see its README; copy to project `assets/host.glb`).
  It is clearly more realistic than Michelle or the procedural Actor (real face, skin, hair, blinking, lip movement via ARKit morphs). `RealHost` now retargets arms from ANY bind pose (A or T) using the bind arm direction, and `outfit: {top, bottom, waist}` recolours the clothing texture (shirt ivory, trousers charcoal).
  Framing that works: camera 3.6-4.3 m from the host, fov 42, look y 1.55; sign scale 1.0 at z -8 so the whole sign fits behind (opening shot: sign x -0.9 z -10 scale 1.3, globe at x 1.35 so it does not cover the text); globe only in the opening shot. Fingers: leave curl 0 (MPFB hand axes differ from Mixamo).
  Not photoreal; no full-body walking cycle (no animation clips; poses are by code).
- 2026-11-17 FINALISED: the "The Yoda Labs" intro (formerly "Curious By Design") is the reference VarunStyle1 video. Owner rule: keep the camera FAR in every video. The binding checklist is `styles/varun-style-1/STYLE.md` sections 7 (framing standard + QA gate) and 8 (logo/thumbnail kit); final files are in `styles/varun-style-1/examples/curious-by-design/` (script, shots, intro kit, `brand/`). Render gotchas: two make_video runs stalled in the frame-capture step (restart just `node tools/capture.mjs video renders/x.mp4` with `source scripts/winpath.sh`; don't kill all node/chrome); renaming a channel needs retiming shots keyed on removed words.
- 2026-11-17 RULE: every generated video (any style) gets 2 offline thumbnails (renders/thumbnail_1/2.png) and a small bottom-right logo watermark, both done by make_video.sh via scripts/make_thumbs.mjs + scripts/watermark.sh; details in styles/varun-style-1/STYLE.md section 9. Needs brand/logo_square.png (else text-badge fallback) and script.json "thumb" hooks.
- 2026-11-17 MUSIC LIBRARY: VarunStyle1 has 30 offline pre-rendered tracks (styles/varun-style-1/music/, catalog.json); default "music": "auto" picks by topic keywords; new styles must build their own set (NEW_STYLE_PLAYBOOK.md 3b). Details: references/MUSIC.md. Tracks not auditioned by ear.
- 2026-11-18 PLATFORMS: videos must work on Instagram Reels + YouTube Shorts (<=59 s, 1080x1920 30fps H.264 yuv420p BT.709, AAC 48k, safe zones); thumbnails centre the hook text and export 4:5 + 16:9 crops; watermark moved to x-150/y-360 from the corner. See STYLE.md section 11. Old watermark.sh output was yuvj420p (fixed).
- 2026-11-18 STANDARDS CONSOLIDATED: references/UNIVERSAL_STANDARDS.md is the single binding rule list for every style and video (platform file, safe zones, far camera, watermark, 2 centred thumbnails + crops, offline music library, honest QA). New styles inherit it via NEW_STYLE_PLAYBOOK 3b/3c and must pass scripts/lint_style.sh; new_video.sh writes .style so mix.py uses the style's own music/ folder. VarunStyle1 passes lint; the 6 older styles pass --legacy.
- 2026-11-18 PUNCH + RAINBOW (VarunStyle1 STYLE.md section 13): rainbow-video colours (sat 1.4, blue/violet/magenta backdrops, rainbow arc and meters), flash + rainbow sweep + fov pop on every cut, and topic videos use the INTRO channel sign (THE YODA / LABS) with the topic as a small line. Worked example: styles/varun-style-1/examples/why-hair-turns-grey (follicle kit in src/core/follicle.js).
- 2026-11-18 SECOND PUNCH+RAINBOW VIDEO: `why-the-sky-is-blue` (examples/why-the-sky-is-blue, kit src/core/atmo.js). Lab shots need the camera 18-20 m back so the whole 9.6 m air column shows; keep non-caption pills above y 1230.
- 2026-11-18 VARUNSTYLE2-3DGAME (`styles/varun-style-2-3d-game/`, owner asked for "hyper realistic 3D animated style from SampleScreenshots, bright and vibrant colours"): game-cinematic worlds in `example/src/core/game.js` (`resort`, `street`, `lab`, `rex`, `sweep`, `palm`, `crowd`, `carBody`), engine grade has `look.sat` 1.4 + `look.contrast`, own 30-track game music library (`music/`, ids differ from VarunStyle1), worked example `examples/rex-vs-you` (Could you outrun a T. rex, 32 s). Pitfalls: `vertexColors: true` materials need a colour attribute (cylinders/spheres render black: use a plain clone); sunny resort/tile washes out unless exposure ~0.62 and roughness 0.7; people placed at pool z<4 stand in the water; new styles are only found by `mix.py` music lookup after `install_skill.sh` or with `SKILL_DIR` set to the source folder.
- 2026-11-18 SECOND VARUNSTYLE2-3DGAME VIDEO: `why-goosebumps` (examples/why-goosebumps, kit `src/core/skin.js`). Skin cutaway needs the camera 13-16 m back (block 5 m wide); all hairs must lean the same way; use exposure ~0.72 on the purple skin backdrop and ~0.55 on the sunset resort or both wash out; fluffy ancestor needs camera 17-20 m to show the whole body.
- 2026-11-28 RULE (owner): no 4:5 thumbnail crops any more. Thumbnails are the 1080x1920 art plus the 16:9 crop; this overrides older entries that mention 4:5.
- 2026-11-28 RULE (owner): thumbnails are 1080x1920 (9:16) only; no 16:9 versions. This overrides older entries that mention 16:9 or crops.
- 2026-11-29 RULE (owner): the skill never saves or deletes anything in ~/animated-video-skill. Working projects live in %LOCALAPPDATA%/Temp/animated-video-skill (scripts/projects.sh). This overrides older entries.
- 2026-11-29 RULE (owner): background music is selected and applied automatically by video type (scripts/pick_music.py). This overrides older per-style music defaults.
