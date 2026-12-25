# PLAYBOOK: create a new video style from reference screenshots (the way VarunStyle1 was made)

Use when the user says "add a new style / make a style like these screenshots". Read `CONTEXT.md` first. Budget: ~25 tool calls.

## 0. Decide, don't ask (ask only for the style NAME if missing)
- Look at every screenshot (Read the PNGs). Write down: camera (POV / orbit / wide), world (indoor, sea, city…), people (flat /
  3D / none), palette (3-5 hex), caption look, UI furniture to ignore (play buttons, volume), what moves.
- Pick the nearest existing style to copy the engine from: **3D worlds + 3D people → `varun-style-1`** (best base, has actors, worlds,
  captions, POV hands, science kit); flat 2D → `inside-out`; cut-out people in 3D → `tall-tale`.
- The user's own wishes override: "most viral voice / captions / vivid colours / real characters" → copy VarunStyle1's recipe
  (voice `af_heart` ×1.08, captions ALL CAPS Inter Black with the spoken word `#FFE14D`, music `pulse`).

## 1. Scaffold (5 minutes)
```bash
cd SKILL/styles && mkdir <new-style> && cp -R varun-style-1/example <new-style>/example
rm -f <new-style>/example/data/*.json <new-style>/example/data/narration.wav <new-style>/example/data/mix.wav
```
Folder name kebab-case (`new_video.sh` also accepts "NewStyle1"). Keep: `index.html`, `src/main.js`, `src/core/{engine,lib,timing,board,captions}.js`,
`tools/capture.mjs`, `tools/mix.py`, `vendor/` (three.js), `fonts/`. Replace/extend: `src/core/{actor,scenes}.js`, `src/shots.js`, `script.json`, `src/sheet.js`.

## 2. Build the look (kit first, shots second)
1. `scenes.js`: add world builders returning `{ scene, sun, update(t) }` (use `lightRig`, `E.envMap`; physical materials; sky + sea shaders already exist).
2. `actor.js`: new outfits / props only if the references need them (Actor looks are parameters: skin, hair, hairStyle, top, bottom, hat, glasses, beard, outfit).
3. `captions.js`: change `CAP` (size, colours, y) and the draw functions for a different caption look.
4. Use browser QA while building (no Node needed): `perl SKILL/scripts/preview_server.pl <style>/example 8791`, then in the built-in browser
   `http://127.0.0.1:8791/index.html?t=5&res=0.5&aa=0&shadow=1024`, run `OP.draw(t)` in the console and screenshot. Sweep
   `for(t=0;t<OP.duration();t+=0.25) OP.draw(t)` to catch exceptions. Stop the server when done.

## 3. The example video (proves the style)
Pick an ORIGINAL topic that exercises every world (never recreate the reference video). Write `script.json` (rules in SKILL.md §2),
then `make_video.sh <project> --sheet-only`, read `review/all.jpg`, fix pitfalls (see CONTEXT.md), render.

## 3b. Music library for the new style (MANDATORY, every new style gets its OWN set of ~30 tracks)
- Do one quick `WebSearch` (standard) for what is trending in short-form background music right now (genres, tempo, loop length), then pick ~30 genres that suit THIS style's topics and that differ from every other style's set (do not copy VarunStyle1's list; reuse only the engine).
- Copy `styles/varun-style-1/music/engine.py` and `build_library.py` to `styles/<new>/music/`, replace the `track(...)` specs (id, title, genre, energy, mood, topic keywords, best_for, spec), run `build_library.py` with the venv python (offline, a few minutes), run the QA table (duration, loudness, silence, centroid) and fix dead or near-duplicate tracks.
- Music selection is shared: keep the `pick_music` block in the example's `mix.py`, set `"music": "auto"`, and if the new style gets its own library add it to `scripts/pick_music.py` (`catalogs()` and `TYPES`).
- Document the track table in `references/MUSIC.md` and say honestly that the tracks were not auditioned by ear.

## 3c. Inherit the universal standards (MANDATORY, keeps the owner's rules in every new style)
Read `references/UNIVERSAL_STANDARDS.md` and apply section B before packaging:
- keep the scaffold's `tools/capture.mjs` (platform encode: yuv420p BT.709 H.264 High, 30 fps, AAC 48 kHz), `src/main.js` (`?nocap=1`) and `tools/mix.py` (music library reader); `new_video.sh` writes `.style` into every project so mix.py finds THIS style's `music/`;
- write the style's FAR-camera numbers, thumbnail example and safe zones into its STYLE.md ("Standards" section, top of file link to UNIVERSAL_STANDARDS.md);
- build its own music library (3b) and set the example's `"music": "auto"` and a `"thumb"` block in `script.json`;
- render the example with watermark + 5 thumbnails (`references/THUMBNAILS.md`, 9:16 only) and look at them;
- run `bash SKILL/scripts/lint_style.sh <new-style>`: it must print LINT PASSED.

## 4. Package the style (checklist)
- [ ] `styles/<new-style>/STYLE.md` (copy `varun-style-1/STYLE.md`: rules, format, engine map, shot anatomy, QA pitfalls)
- [ ] `styles/<new-style>/style-sheet.png` (from `example/src/sheet.js` via the preview server + `/__save`; look at it)
- [ ] `styles/<new-style>/example/` renders as-is (`new_video.sh` + `make_video.sh` pass)
- [ ] `styles/<new-style>/examples/<topic>/{script.json,src/shots.js}` for every finished video worth reusing
- [ ] SKILL.md: description line + style table row + "which style" sentence; README.md style list
- [ ] `references/CONTEXT.md`: add any new pitfall or machine fact
- [ ] `bash SKILL/scripts/lint_style.sh <new-style>` prints LINT PASSED (universal standards, music library, platform encode)
- [ ] re-install: `bash SKILL/scripts/install_skill.sh`
- [ ] `bash SKILL/scripts/selftest.sh` (all styles must pass; ~5 min)

## 5. Tell the user (short)
Where the MP4 is, what was verified (frames, sheet, audio level), what wasn't (full watch-through), honest limits (procedural 3D is
stylised, not photoreal).
