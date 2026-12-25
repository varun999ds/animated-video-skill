# VarunStyle2-3DGame: hyper-real 3D game-look explainers, 9:16

> **Music is automatic** (owner rule 2026-11-29): every video gets the track that fits its TYPE, chosen by `scripts/pick_music.py` (every `mix.py` runs it). Keep `"music": "auto"`, set `"video_type"` in script.json to the right one (`mystery horror survival space history tech money mind body nature travel gaming speed comedy inspiring science`; without it the type is guessed from the words), and on the plan screen name the type and the pick + 2 alternates (`scripts/py scripts/pick_music.py <project> --fresh`). A track id, a file, a built-in bed, `"score"` or `"none"` only when the owner asks. This replaces older music notes in this file.

> **Seamless loop (every new video): read `references/LOOPING.md` (skill root) BEFORE writing the script.** The last line is unfinished and line 0 completes it (no full stop, sign-off or request to like or follow; the one ending question comes just before it); the last shot returns to the opening image; the first shot has no flash or fade; `"loop": true` is the default. The plan screen shows the seam sentence (last line + first line).

> **BINDING STANDARDS (read first, every video, no exceptions).** This style follows `references/UNIVERSAL_STANDARDS.md` section A (and B for the style itself) in full: Reels+Shorts platform file <= 45 s, FAR camera, small bottom-right watermark and 5 centred-hook 9:16 thumbnails (no 16:9 or 4:5) on every video (sec. 4, 6), music from this style's own offline 30-track library via `"music": "auto"` or a track id (sec. 5, `references/MUSIC.md`), and honest QA. `make_video.sh` applies the mechanical parts (platform encode, thumbnails, watermark); the framing and QA rules are on you.

The look of a modern 3D game cinematic shot for a phone: bright, saturated, sunlit worlds (resort pool deck, glass-tower downtown street, test-lab warehouse),
big believable creatures and 3D people acting in them, a camera that always moves, game-HUD overlays (speed dial, strain bar, range bar) and heavy short-form captions.
Reference feel: the screenshots in `SampleScreenshots/` (third-person game-like 3D, strong colour, big readable shapes, real material texture). Everything is original code, no AI images,
no copied shots, scripts or logos.
Example: `example/` = **COULD YOU OUTRUN A T. REX?** (32 s, 12 shots, voice `af_heart` x1.08, music `chase-sequence`).

> **Length and ending (every new video, owner rule 2026-12-01):** `references/ENGAGEMENT.md` wins over lengths and endings written below: 30-45 s and never above 45 s, told as a story with an example and shocking facts (`references/STORY.md`), first reveal by 8 s, one question to the viewer, then a bridge that flows into line 0 (no stock "Now ask yourself:").

> **Detail and punch (every new video, owner rule 2026-12-02):** `references/DETAIL.md` applies to this style: complete subjects (five-finger hands, eyes with lids, ears, feet), crisp contrasty frames with real blacks and distinct colours (no haze), a detailed hero, a dressed world, background life and one rewarding detail per shot; `qa.py` runs `scripts/detail_check.py`.

## 1. Rules
- **Hyper-real as far as code goes:** physically-based materials (clearcoat paint and water, sheen cloth, bump-mapped hide, marble tile with grout and veins, asphalt grain, concrete stains),
  swept organic meshes (`sweep()` for body, neck, tail, trunks, fronds), real-scale props, soft shadows from one sun, an S-curve contrast grade. It is stylised-realistic, not photoreal.
- **Punchy, never cloudy (owner rule 2026-12-01).** Deep skies, dark roads and walls against saturated heroes and yellow / red accents; real blacks, bright whites, no veil. The engine does it by default: contrast + vibrance + sharpening grade, less flat fill light, haze pushed far back, tight bloom, light depth of field, 1.4x supersampling. In `shots.js` do not raise `bloom` above 0.35, `contrast` or `sat` above the defaults, or add white overlays (the cut flash is 0.22 for 0.1 s). `scene.userData.noPunch = true` only for a look the owner asks to be soft.
- **Separate the hero from the background** by colour AND brightness: a light, saturated hero on a darker or opposite-coloured backdrop (green on navy, yellow on violet, white on deep blue). Give every hero material `rimLight(mat, colour)` (`game.js`) and a `contactShadow()` (`details.js`; the rex has both). Never green on green or white on pale.
- **The camera always moves** (push-in, orbit, side track, high chase). New shot every 2-4 s. One hero per shot (the creature, the sprinter, the dial).
- **Camera FAR:** creature scaled 0.7 (hip 1.7 m), cameras 9-16 m from the hero (street chase 14 m, lab 12-17 m, resort 10-16 m), people 3.6-6 m only for close-ups. The whole hero is always in frame; nothing important sits under the caption zone.
- **Punch on every cut:** white flash 0.16 s, rainbow sweep line, fov pop 9% (the `add()` + `shoot()` wrappers in the example `shots.js`).
- **Game HUD overlays:** speed `dial()` (rainbow arc, needle, big yellow number), `range()` bar, strain bar, `bannerPop()` words, speed lines, red alert tint. Non-caption overlays stay above y 1230 (pills clamp to 1230).
- **Captions:** the VarunStyle1 recipe (ALL CAPS Inter Black 96 px, spoken word `#FFE14D`, thick outline) at y 1340.
- **Voice** `af_heart` x1.08; sound cues whoosh / slam / zip / ding / alarm on every beat.

## 1b. Attention to detail (owner rule 2026-12-01: details keep the viewer looking)
Every shot has all five, planned in the shot list:
1. **A detailed hero:** secondary parts, a texture, edge light, and a reaction or expression that matches the line.
2. **A dressed world:** at least 3 kinds of small props near the hero and behind it. Stock worlds do this (`details.js`: crosswalks, manholes, kerb blocks, shopfronts, hydrants, benches, planters; pool floats, towels, drinks, flowers; hazard tape, cones, screens, tool chests). A new world gets its own detail function; never a bare floor or blank wall.
3. **Life in the background:** at least 2 things moving on their own (people, vehicles, water, lights, screens, particles).
4. **One detail that rewards a second look**, tied to the narration (a gauge that reacts, a sign, a crack that appears), never extra captions or duplicate text.
5. **Grounding:** contact shadows, real scale next to people, nothing floating or clipping.
Keep it readable: detail sits around the hero, never over it or in the caption zone, and one thing leads each shot. Check full-size frames, not only the contact sheet.

## 2. Engine map (`example/src/core/`)
| file | what |
|---|---|
| `engine.js` | renderer + punch grade: Neutral tone map, sharpening, S curve (`look.contrast`, default 0.38), vibrance (`look.sat`, 1.34), split tone, tight bloom, light depth of field, vignette; `punch(scene)` trims flat light and haze |
| `props.js` | `windowYard(E, opts)` (garden, house wall, breakable window, ball + trail; `breakGlass(u)` 0 whole … 1 burst), `ship(opts)` (`thrust(t, k)`), `spaceDeck(E, seed)` (planet, asteroids, satellite; `update(t, flow)`), `gauge(v, opts)` (2D speed gauge with a limit mark, drawn after `blit()`) |
| `nature.js` | `town(E)` leafy street (`wave(z)` fells every tree beyond z, `heat(k)` turns sky and light harsh; `cars`), `tree(seed, opts)` (`userData.set(fall, side)`: tips over, leaves a stump, bursts leaves), `stump()`, `bird(color)` (`userData.flap(t, k)`), `jungle(E)` rainforest from above with vapour and a sky river (`flow(k)`), `farm(E)` (`dry(k)` wilts crops, cracks soil, turns sky orange; `clouds(k)`), `logyard(E)` (log stacks, smoke; `src`), `planet(E)` (`brown(k)` green to dry, `air(k)` glowing shell) |
| `details.js` | `contactShadow()`, `streetDetails()`, `resortDetails()`, `labDetails()` |
| `skin.js` | body kit: `skinCut(E)` giant skin cutaway (hair, follicle, arrector pili muscle, nerve pulse, goosebump bumps; drive with `c`, `nerve`, `glow`), `fluffy(scale)` furry ancestor whose fur puffs (`set({puff})`) |
| `game.js` | the style kit: `resort(E)`, `street(E)`, `lab(E)`, `rex({scale, skin, singlet, bib})`, `sweep()`, `palm()`, `crowd()`, `carBody()`/`copCar()`, `GX` textures |
| `actor.js` | procedural 3D people (`Actor`): outfit colours, hats, glasses, `legs: 'run'`, moods |
| `scenes.js` | VarunStyle1 worlds + sky shader (still used by `game.js` for the sky) |
| `captions.js`, `lib.js`, `timing.js`, `board.js` | captions, drawing helpers, voice timing (`L(i)`, `Wd('word', i)`) |

Use the props kit like this: `import { windowYard, ship, spaceDeck, gauge } from './core/props.js';` · `const Y = windowYard(E); Y.breakGlass(u)` · `const sh = ship(); scene.add(sh.group); sh.thrust(t, 1)` · `const W = spaceDeck(E, 4); shoot(W, …)` · `blit(); gauge(v, { cy: 520 })`. The gauge fills y 236-880 at the default position; keep heroes below it.

Nature kit (first used for "What if we cut down every tree on Earth today?"): `import * as N from './core/nature.js';` · `const TW = N.town(E); TW.wave(z)` (z from -26 standing to 17 all down; 999 = all cleared) · `shoot(TW, …)` like any world · `const P = N.planet(E); P.brown(k); P.air(k)` · `const F = N.farm(E); F.dry(k)`. Tips from that build: tree foliage uses smooth normals plus a leaf texture (faceted blobs looked cheap); wrap planet continents across the texture seam; keep a 2D card above y 650 clear of the main subject (lower the look-at point to move a hero up the frame, away from captions near y 1330); a camera 16-22 m from a 5 m tree keeps it fully in frame.

`rex.set({ phase, amp, jaw, pitch, yaw, roar, stress, bob })`: `phase = t * 5..11`, `amp` 0 (stand) to 1.4 (all-out run), `stress` 0..1 flushes the skin red. The rex faces +x; `rotation.y = PI/2` faces -z (down the street).
Worlds are separate scenes: build one rex per scene (an object has one parent). Street runs along -z (road width 15, lanes at x = -3.75 / +3.75). Resort pool is x +-7, z +-4: stand people on the deck at z >= 5.8. Lab treadmill is at z = 2, belt y 0.55.

## 3. Shot anatomy
`add({ id, at, note, draw(lt, d, t, blit) {...} })`: set poses, `shoot(world, from, to, at, at2, k, LOOK, t, { fov: 44 })`, `blit()`, then 2D overlays. Times come from the voice: `cut(i)` = just before line i, `Wd('word', i)` = when that word is said.
Pitfalls found: a mesh with `vertexColors: true` needs a colour attribute (swept parts have one; cylinders and spheres do not: use the plain clone `plain`); people standing inside the pool water; transparent water plus env reflections washes deck whites (keep roughness 0.7); a dial covering the hero (target the camera 1.5 m above the hero so the hero sits low in frame).

## 4. Standards (inherited)
- **Platform file** (Reels + Shorts): 1080x1920, 30 fps, H.264 High yuv420p BT.709, AAC 48 kHz, +faststart, <= 45 s, safe zone x 60-960, y 220-1500. `capture.mjs` encodes it.
**Current thumbnail rule (2026-11-28): `references/THUMBNAILS.md` is the default and replaces the older thumbnail notes and kits in this file; use those only if the owner asks for them.**
- **Thumbnails:** 1080x1920 only (no 16:9 or 4:5) with the hook text in the safe centre; choose frames WITHOUT 2D overlays (`thumb.frames`). Look at them before reporting.
- **Watermark:** small, bottom-right (`brand/logo_square.png`, applied by `watermark.sh`).
- **Music:** `styles/varun-style-2-3d-game/music/` (30 game-flavoured tracks, `catalog.json`; table in `references/MUSIC.md`). `"music": "auto"` picks by topic keywords; a track id forces one. Tracks are not auditioned by ear.
- **Thumbnails (owner rule 2026-11-28):** 5, all different (`references/UNIVERSAL_STANDARDS.md` A5); The older `thumb.hot` templates and their extra fields are no longer drawn (only `frame`, `hook` and `focus` are read).
- **QA:** `--sheet-only`, read `review/all.jpg` and 3-4 full frames (`node tools/capture.mjs frames review/f "t1,t2"`), fix, render, ffprobe + volumedetect, look at the thumbnails and a watermarked frame.

## 5. Making a video in this style
```bash
bash $SKILL/scripts/new_video.sh VarunStyle2-3DGame my-topic         # copies example/ (engine, kit, script, brand)
# write script.json (+ "thumb" block) and src/shots.js (copy examples/rex-vs-you), then
bash $SKILL/scripts/make_video.sh $PROJECTS/my-topic --sheet-only   # read review/all.jpg, fix
bash $SKILL/scripts/make_video.sh $PROJECTS/my-topic                 # full render (run it in the background)
```
Topics that fit: big creatures and "what if" scale comparisons, speed and chase science, city / resort / lab settings, sports and physics, anything where a game-cinematic look sells the idea.

## 6. Clickbait ("hot") thumbnails
`script.json` `"thumb": { "hot": [ { "frame", "hook": "LINE ONE|LINE TWO", "focus": [x, y, zoom], "target": [x, y], "ring": [x, y, r], "arrow": [x, y, rotDeg, scale], "emoji": "😱", "emojiPos": [x, y] }, {...} ] }` makes `make_thumbs.mjs` render zoomed, saturated frames with starburst rays, a red ring and arrow on the hero, a big emoji, a giant tilted two-colour hook in the safe centre, the badge band and the logo. Pick frames WITHOUT 2D overlays or rainbow sweeps (lt > 0.5 of a shot, before its pills). Zoom must be >= 1.3 when the target is far from the focus, or the clamped background shifts the hero under the text. Hook lines must stay true to the video. Example: `examples/why-goosebumps/script.json`.
(Not drawn any more, see Thumbnails above.) Extra fields: `"html": "<div class=ring ...></div><div class=tag ...>T. REX 12</div>"` is appended on top of the frame (classes `.ring`, `.tag`), which makes a **duel template** (two hero rings with coloured name tags and a VS badge, see `examples/rex-vs-you/script.json` thumbnail 2). `"tpl": "vs"` is an experimental two-frame diagonal split (needs two clean hero frames; the single-frame duel looked better). Thumbnail 1 of the same file is the ring + arrow + emoji template. Always open both thumbnails after changing a template.

## 7. Hand-built thumbnails from dedicated hero stills
For the strongest thumbnails, copy the project to `<name>-posters`, replace `src/shots.js` with a few poster shots (close, low, dramatic camera; call `blit()`), capture frames with `QS="&nocap=1" node tools/capture.mjs frames review/p "2,7,12,17"`, then lay out HTML in a custom script (`examples/rex-vs-you/posters/make_scratch.mjs`: three layouts, giant stroked words, red tags, arrows, hazard tape, logo). Open every result; head-on creature close-ups looked worse than the chase still.

## 8. Poster thumbnail kit (variety, from scratch): `thumbs/make_posters.mjs`
Paths in a `spec.json` are relative to the folder you run it from (the examples expect `$PROJECTS`).
Eight layouts on dramatic hero stills: `sticker`, `alarm`, `callout`, `breaking` (news bar + headline), `warning` (hazard triangle + RUN!), `question` (giant ?), `cinema` (movie title card), `stat` (one huge number + vs strip). Make the stills as in section 7, write a `spec.json` (see `examples/rex-vs-you/posters/spec.json`: `out`, `logo`, `stills`, `items[{tpl, still, zoom, fx, fy, ay, ...words}]`), run `node thumbs/make_posters.mjs spec.json`: each item gives `poster_N.png` (9:16). Set `fy` (where the hero's head sits in the still, 0..1) and `ay` (where it lands in the frame; 0.3 puts the head above the hook band) so the hook never covers the hero's face. Pick 4+ different layouts per video, keep every claim true to the script, and open the contact sheet before reporting.

## 9. Space kit and story thumbnails (example `examples/voyager-light-day`)
- `example/src/core/space.js`: `space(E, {seed, key})` (nebula sky, stars, lights; call `E.render(w.scene, ...)`), `voyager()`, `record(r)`, `earth(r)`, `sun(r)`, `glow()`,
  `beam(a, b, colour, r)` (`userData.set(k0, k1)`), `solarMap()`, `shell(R)` (heliopause), `antenna()` (`userData.aim(elevation, yaw)`). Sizes and positions are stylised, not to scale.
- Space looks: `aperture: 0`, bloom 0.55; large white or gold surfaces facing the key light need bloom 0.1-0.3 and exposure 0.7-0.85 or they burn out.
- Captions: caption chunk word counts must match the spoken words. `script.capsMap` shows digits for number words (`{"TWENTY SIX BILLION": "26 BILLION"}`).
- Five more poster layouts in `thumbs/make_posters.mjs`: `ruler` (distance scale), `glitch` (red terminal), `postcard` (airmail card), `notify` (phone notification), `masthead` (magazine cover).
  The logo in a spec must be a PNG that exists (`new_video.sh` puts `brand/ved-labs-logo-square.png` in the project, from `templates/brand/`); open the sheet to check it rendered.
