# VarunStyle1: vivid 3D explainers with real-looking people, 9:16

> **Music is automatic** (owner rule 2026-11-29): every video gets the track that fits its TYPE, chosen by `scripts/pick_music.py` (every `mix.py` runs it). Keep `"music": "auto"`, set `"video_type"` in script.json to the right one (`mystery horror survival space history tech money mind body nature travel gaming speed comedy inspiring science`; without it the type is guessed from the words), and on the plan screen name the type and the pick + 2 alternates (`scripts/py scripts/pick_music.py <project> --fresh`). A track id, a file, a built-in bed, `"score"` or `"none"` only when the owner asks. This replaces older music notes in this file.

> **Seamless loop (every new video): read `references/LOOPING.md` (skill root) BEFORE writing the script.** The last line is unfinished and line 0 completes it (no full stop, sign-off or request to like or follow; the one ending question comes just before it); the last shot returns to the opening image; the first shot has no flash or fade; `"loop": true` is the default. The plan screen shows the seam sentence (last line + first line).

> **BINDING STANDARDS (read first, every video, no exceptions).** This style follows `references/UNIVERSAL_STANDARDS.md` in full: Reels+Shorts platform file <= 45 s (sec. 11), FAR camera (sec. 7), small bottom-right watermark and 5 centred-hook 9:16 thumbnails (no 16:9 or 4:5) on every video (sec. 8, 9, 11, 12), music from the offline 30-track library via `"music": "auto"` (sec. 10, `references/MUSIC.md`), and the PUNCH + RAINBOW palette with the channel sign (sec. 13). `make_video.sh` applies the mechanical parts; the framing and QA rules are on you. Any new style must inherit all of it (playbook 3c, `scripts/lint_style.sh`).


A bright, saturated, cinematic 3D look: real-proportioned 3D humans (soft skin, cloth, hair, five-finger hands, acting faces)
in photographic-feeling worlds (glittering sea and sky, rippled sand with caustics, light shafts, warm shops), a camera that
never stops moving, first-person "POV hands" for hands-on moments, and heavy short-form captions.
Example: `example/` = **HOW A PEARL IS BORN** (30 s, 12 shots, voice `af_heart`, music `pulse`). Style sheet: `style-sheet.png`.
Reference feel: the screenshots in `SampleScreenshots/` (POV game-like 3D, strong colour, big simple shapes, small shot captions).
Everything is original code: no AI images, no copied shots or scripts.

> **Length and ending (every new video, owner rule 2026-12-01):** `references/ENGAGEMENT.md` wins over lengths and endings written below: 30-45 s and never above 45 s, told as a story with an example and shocking facts (`references/STORY.md`), first reveal by 8 s, one question to the viewer, then a bridge that flows into line 0 (no stock "Now ask yourself:").

> **Detail and punch (every new video, owner rule 2026-12-02):** `references/DETAIL.md` applies to this style: complete subjects (five-finger hands, eyes with lids, ears, feet), crisp contrasty frames with real blacks and distinct colours (no haze), a detailed hero, a dressed world, background life and one rewarding detail per shot; `qa.py` runs `scripts/detail_check.py`.

## 1. Rules
- **Everything is 3D, nothing is a cut-out.** People are `Actor`s, worlds are real scenes with real light and shadow.
- **Colour is loud but disciplined.** Water cyan/ultramarine, sun-warm highlights, one hot accent per shot (orange hoodie,
  magenta top, yellow crane). Grade is `sat 1.25-1.32`, bloom only on true highlights (`bloomThreshold >= 1.0`), vignette 0.2-0.3.
- **The camera always moves** (push-in, orbit, crane-down, glide). New shot every 1.5-3 s; hero object lit and centred.
- **One hero per shot.** A pearl, an oyster, a face, a pair of hands. Everything else is blurred depth (`aperture ~0.0012`).
- **People act.** Set `mood` on the beat (`wonder`, `shock`, `proud`, `happy`, `worried`, `smug`, `determined`), blink, talk on
  their line, `lookAt(cam.position)` when they address the viewer. Keep one outfit per character for the whole video.
- **POV hands** (`PovHands`, big blue gloves + orange sleeves) for any "someone does this" step. Hands always do the thing.
- **Captions** (viral recipe): 1-3 words, ALL CAPS, Inter Black 96 px, tight tracking, white with the spoken word in electric
  yellow `#FFE14D` popping 0.82 → 1.1, thick ink outline + soft drop shadow, no box, lower third (y 1340). No emojis.
- **Voice** (viral recipe): warm, quick, confident: `af_heart` at speed 1.08 (alternates: `am_puck` playful, `am_fenrir` deep
  authority, `bm_fable` storyteller). Hook in the first 2 s, short punchy clauses, a last line that loops back to the first.
- **Music** default `"pulse"` (also `hype` trap, `lofi` chill, `synthwave` retro, `dance` feel-good house; see `../../references/MUSIC.md`): modern soft kick + sub + glassy pad + plucked arpeggio, ducked under the voice. Sound cues on key words:
  `whoosh` on cuts, `sparkle` on reveals, `ding`/`pop`/`plop` on small hits, `thud` on impacts, `tock` for time-lapse.
- Facts true and sourced in `script.json` "sources". Original script only.

## 2. Format
9:16, 1080×1920, 30 fps, 25-45 s. Safe zone: captions y 1250-1500; nothing important in the top 200 px or bottom 400 px.

## 3. Engine map (`example/src/`)
| file | gives you |
|---|---|
| `core/engine.js` | `makeEngine` (neutral tone map, soft shadows, bloom, depth of field, saturation grade), `lightRig`, `camera(fov)` |
| `core/actor.js` | `Actor` (3D person), `makeHand`, `PovHands` |
| `core/scenes.js` | `harbor(E, {sunset})`, `seabed(E, {depth})`, `shop(E)` + props `oyster`, `pearlMat`, `necklace`, `buoy`, `crate`, `boat`, `pineTree`, `rock`, `coral`, `kelp`, `fishSchool`, `bubbles`, `godRays`, `sky`, `sea`, textures `TX.planks/sand/shell/velvet` |
| `core/captions.js` | the viral captions (`captionText`, chunking from `script.json` lines, optional `"caps": "A PEARL \| IS WHAT HAPPENS"`) |
| `core/timing.js`, `lib.js`, `board.js` | `L(i)`, `Wd('word', line)`, math helpers, style-sheet board |

Every scene returns `{ scene, sun, update(t) }`; call `update(t)` each frame (the `shoot()` helper in `shots.js` does).

**Actor look** (realism upgrade: pore skin, lashes, tapered limbs, sneakers; `hoodie: true` adds hood, pocket, drawstrings, cuffs): `{ skin, hair, hairStyle: short│long│bun│curly│ponytail│buzz│bald, top, bottom, shoes, sleeve: short│long│none, outfit: casual│diver, hat: cap│beanie│hardhat│captain, hatCol, glasses, beard, hoodie, eyes, build, height }`.
**Actor state** (`actor.set({...})`): `mood`, `talk` (0-1), `blink` (0-1), `look: [dx, dy]`, `armL/armR: [forward°, elbow°, out°]`, `handL/handR` (0 open … 1 fist), `legs: stand│walk│run│sit│jump│swim`, `phase`, `lean`, `tilt`, `twist`, `bob`. Also `actor.at(x,y,z)`, `.turn(deg)`, `.lookAt(vec3)`, `.hold('R', mesh)`.
**Hands on the camera**: `pov.set({ l: { x, y, z, rx, curl }, r: {...} })`, then pass `{ hands: true }` to `shoot()`.

**Science kit** (also in `scenes.js`): `rainbow({ r, w })` (uReveal sweeps it on, uBelow shows the hidden lower half), `rain()`, `dropLab(E)` (glass raindrop with real refraction ray paths, `.reveal(0..4)`, `.tip(i)`), `harbor(E, { storm, sun })`.
Worked examples to copy: `examples/how-a-pearl-is-born`, `examples/how-rainbows-form`. Context + pitfalls: `../../references/CONTEXT.md`.

## 4. Shot anatomy (see `example/src/shots.js`)
Build every world once at the top; per shot: `shoot(scene, from, to, lookAt, lookAt2, k, LOOK, t, { fov, focus, hands })` moves the
camera, updates the scene clock and renders with depth of field; `blit()` copies the 3D frame under the captions. A reset
hook hides every actor/prop before each shot, so each shot only switches on what it uses. Cues go on the word
(`cue(Wd('glowing', 7), 'sparkle')`).

## 5. QA pitfalls
- Macro shots: keep the camera >= 1.2× the hero's width away; the camera clipping into shells/mantles shows as a flat pink/white wash.
- Camera in kelp/coral = a green wall: keep a clear zone (radius ~7 around the hero) when scattering set dressing.
- Bloom threshold < 1 washes the whole underwater frame to pale cyan. Keep `bloomThreshold >= 1.0`.
- Face reads best at 1.2-2.5 m; hair caps must stop above the brows or the eyes are hidden.
- Actors left visible from a previous shot stand at the origin: the `resets` hook handles it, add new actors to it.
- Rendering speed without a GPU: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24 node tools/capture.mjs video ...` (≈2-3 s/frame).
  The scenes here are heavier than Tall Tale (physical materials, 50+ meshes of set dressing): expect ~3-5 s/frame in software.

## 6. Host: RealHost (real rigged human) and framing
Preferred host = `RealHost` in `src/core/realhost.js` (default: realistic MPFB woman from `../assets-extra/host-mpfb.glb` copied to the project as `assets/host.glb`; fallback Michelle.glb; or your own avatar); the procedural `Actor` remains for cartoon-real crowds.
Framing:
Show a talking host waist-up (camera 3-4 m, fov 40, look at y about 1.55) so the face, lashes, glasses and hoodie detail read; keep a full-body shot
only for the opening. Put a lit sign or hero prop behind at z -4, y +0.5. Music choice per topic: `references/MUSIC.md`.

## 7. FINAL FRAMING STANDARD (mandatory for every VarunStyle1 video; set by the owner on 2026-11-17 from the finished "The Yoda Labs" intro)
**Keep the camera FAR.** The whole subject, and every title, sign or logo, must be completely visible with air around it. If anything is clipped, pull back.
- **Host shots** (presenter on a set): camera 3.6-4.3 m from the host, fov 42, look-at y about 1.55, host's whole upper body and the full sign behind them in frame. Never closer than 3.4 m.
- **Opening/crane shot**: start high and far (camera about y 5, z 7), then glide down; sign x -0.9, z -10, scale 1.3 so nothing overlaps; floating props (globe) sit to the side (x 1.35), never over the sign text.
- **Sign/title board**: scale 1.0 at z -8 behind the host (1.3 at z -10 in the opening); text two lines max (e.g. THE YODA / LABS), never touching the frame edge.
- **Hero-object shots** (studio kit: neural net, brain, cube, icon ring, bulb): camera 5.4-11.6 m away, fov 40-46, the whole object plus margin visible. Close-ups only for a deliberate 0.5 s detail beat, never as the default.
- **Never** crop a person at the head or hands, and never let a prop cover a sign. Hands for POV shots are the only thing allowed near the camera.
- **QA gate before rendering the full video**: run `bash scripts/make_video.sh <project> --sheet-only`, then check `review/all.jpg` for every shot against the rules above. After rendering, pull frames from the MP4 itself (`ffmpeg -ss T -i renders/x.mp4 -frames:v 1`) at the opening, mid and last shots and look at them. Report what was and was not verified.
- Reference implementation: `examples/curious-by-design/src/shots.js` (S00, S04, S09 are the host framing to copy).

## 8. Channel branding kit (do this whenever the video is a channel intro, or when asked)
- Logo wide 1200x480 and square 1080x1080, transparent PNG, made from `examples/curious-by-design/brand/logo.html` / `logo_square.html` (flask icon + stacked name, yellow `#FFE14D` second word, ink outline `#1A0850`). Render with headless Chrome: `chrome --headless=new --default-background-color=00000000 --window-size=W,H --screenshot=out.png file:///...` (use `--allow-file-access-from-files` when the page loads images).
- Thumbnail 1080x1920 from `brand/thumb.html`: grab a clean frame of the finished MP4 as `bg.png`, big hook headline (white + yellow, max 3 lines, must not overlap the sign), a "NEW CHANNEL" band that covers the baked-in caption, and the square logo at the bottom. Check the PNG for clipping before showing it.
- Never leave the old name anywhere: when renaming, grep `script.json`, `src/shots.js`, `src/core/intro.js` for the old words, and retime any shot that keys on a removed spoken word (`Wd('word', line)` throws "word not found").

## 9. DELIVERABLES: 5 thumbnails + watermark on EVERY generated video (owner rule, updated 2026-11-28: five, all different)
**Current thumbnail rule (2026-11-28): `references/THUMBNAILS.md` is the default and replaces the older thumbnail notes and kits in this file; use those only if the owner asks for them.**
- `scripts/make_video.sh` now does both automatically after the render: `scripts/make_thumbs.mjs` (offline, headless Chrome + ffmpeg) writes `renders/thumbnail_1..5.png` (1080x1920 only), then `scripts/watermark.sh` stamps a small logo (130 px, 70% opacity) at the bottom-RIGHT of the MP4 inside the Reels/Shorts safe zone (150 px from the right, 360 px from the bottom).
- Per video, add to `script.json`: `"thumb": { "hooks": ["HOOK LINE ONE|LINE TWO|LINE THREE", "SECOND HOOK|IN 2-3 LINES"], "badge": "NEW CHANNEL ▶", "frames": [t1, t2] }`: two DIFFERENT catchy hooks (max 3 lines, ALL CAPS, <= 3 short words per line) and two clean frame times where the hero is visible (the hook text must not cover it; avoid frames where a baked-in caption collides with the hook).
- Logo: put `brand/logo_square.png` (and optionally `brand/watermark.png`) in the project. Without any logo the watermark falls back to a text badge of the title. Make the logo from `examples/curious-by-design/brand/logo_square.html`.
- Thumbnails are taken from the CLEAN render (before the watermark), the watermark is applied last. `watermark.sh` is not idempotent: run it once per render (re-render first if you need to change it).
- After building, LOOK at all 5 thumbnails and a frame of the watermarked MP4 (`ffmpeg -ss 20 -i renders/x.mp4 -frames:v 1`) before reporting; report the PNG paths.
- Standalone re-run: `node scripts/make_thumbs.mjs <project>` and `bash scripts/watermark.sh <project>` (watermark only on a clean render).

## 10. Music = the offline 30-track library (owner rule, 2026-11-17)
Default `"music": "auto"`; every pick comes from `styles/varun-style-1/music/catalog.json` (see `references/MUSIC.md`, section "VarunStyle1 offline track LIBRARY"). Choose by topic and energy, never reuse the same track for consecutive videos of one channel, and offer 2 alternates on the plan screen. Tracks are pre-rendered files: video generation costs no tokens and no synthesis.

## 11. PLATFORM COMPATIBILITY: one file that works on Instagram Reels AND YouTube Shorts (owner rule, 2026-11-18)
- **Format (enforced by `tools/capture.mjs` video mode and `scripts/watermark.sh`)**: 1080x1920, 9:16, 30 fps, H.264 High L4.2, `yuv420p`, BT.709 tagged (never `yuvj420p`/full range), AAC-LC 48 kHz stereo 192 kbps, `+faststart`. Length **<= 45 s** (Shorts and Reels both accept it; QA fails a video above 45 s unless `target_seconds` allows it). Upload the same MP4 to both.
- **Safe zones** (Reels and Shorts overlay their own UI): keep every caption, label, pill and logo inside x 60-960 and y 220-1500. Their bottom caption/title block starts about y 1560 and the right button column sits at x > 940, y 1100-1750. Captions stay at y 1340; never put anything important in the top 220 px, below y 1500 or in the right 120 px.
- **Watermark**: bottom-RIGHT but inside that safe zone: 130 px wide, 70% opacity, 150 px from the right edge and 360 px from the bottom (just under the captions).
- **Thumbnails (SAFE-CENTRE rule)**: the hook text MUST sit in the vertical middle of the 1080x1920 art (y 740-1180), so it stays readable on the 9:16 cover and in profile grids. Thumbnails are 9:16 only (no 16:9 or 4:5). Rules: <= 3 lines, <= 3 short words per line, big (110-170 px), white + yellow, no important text above y 660 or below y 1260; logo/badge only as secondary elements just above/below the hook. Always LOOK at the thumbnails before reporting.
- Checklist before reporting: `ffprobe` shows `yuv420p`, 1080x1920, 30 fps, aac 48000 and duration <= 45 s; thumbnails opened.

## 12. Premium thumbnail pattern (owner asked for "better thumbnails", 2026-11-18)
The generic `make_thumbs.mjs` layouts are the automatic baseline. For a hero video, hand-build two stronger thumbnails from `examples/how-rainbows-form/brand/` (`a.html`, `b.html`, `common.css`, plus the two example PNGs):
- **Clean frames, no baked captions**: `QS='&nocap=1' node tools/capture.mjs frames review/nc "t1,t2"` (the page flag `?nocap=1` hides captions; `make_thumbs.mjs` now does this automatically and falls back to MP4 frames). Pick the most striking, simplest frames (full-circle rainbow, glowing prism), not the opening shot.
- **Hook = curiosity gap in 3 stacked lines** centred in y 740-1180 (SAFE-CENTRE rule): small white line, a HUGE hero word with a rainbow/brand gradient fill (outline layer + gradient layer stacked), a yellow payoff word. Examples: "YOU'VE SEEN / RAINBOWS / WRONG", "LIGHT GETS / TRICKED / BY A RAINDROP". Never a claim that is false ("rainbows aren't real").
- Extras (all outside the hook): one "?!" or sparkle sticker beside a short line, a pill badge below ("THEY'RE FULL CIRCLES ▶", "RAINDROP SCIENCE ▶"), gold frame on variant 2, logo above the hook. Light dark-radial shade only behind the text so the scene stays vivid. The two thumbnails must use different frames, hooks and layouts.
- Render with headless Chrome (`--allow-file-access-from-files`), then open the 9:16 image to confirm nothing is clipped (sticker must not overlap a letter).

## 13. PUNCH + RAINBOW PALETTE (owner rule, 2026-11-18, from "Why Hair Turns Grey" feedback; applies to every VarunStyle1 video)
- **Colour = the rainbow video**: grade `sat 1.38-1.4`; backgrounds are electric blue to violet to hot magenta with soft spectrum light-streaks (never flat pink or grey); where a sky is visible it is bright blue with a full 7-band rainbow arc (red, orange, yellow, green, cyan, blue, violet); one hot accent per shot (orange pigment cells, yellow stem cells, red sparks); meters and bars fill with the 6-stop rainbow gradient. Reference: `examples/why-hair-turns-grey/src/core/follicle.js` (`tissueTex`) and the `meter()` in its `shots.js`.
- **Punch on every cut (automatic via the `add` wrapper in `examples/why-hair-turns-grey/src/shots.js`, copy it)**: a 0.16 s white flash (55%), a rainbow sweep line travelling down the frame in 0.45 s, and a 0.3 s field-of-view pop (9% tighter, easing out). Still keep the camera FAR (section 7): the pop is only a beat. Every cut also gets a `whoosh` cue, key words get `ding`/`pop`/`sparkle`/`thud`.
- **Topic videos use the CHANNEL SIGN**: on the rooftop the sign is the intro's sign (THE YODA / LABS, dashed yellow frame) with the topic as a small white line at the bottom ("WHY HAIR GOES GREY?"); never invent a different sign design. Host framing from section 7.
- **Rhythm**: one idea per line, 2.5-4 s per shot, a label pill on the key word, a progress/meter overlay where a quantity changes.
- Thumbnails stay safe-centre (section 11/12); for a hero video use the rainbow hero-word pattern.
