# Paper Atlas: history told in cut paper, 9:16

> **Music is automatic** (owner rule 2026-11-29): every video gets the track that fits its TYPE, chosen by `scripts/pick_music.py` (every `mix.py` runs it). Keep `"music": "auto"`, set `"video_type"` in script.json to the right one (`mystery horror survival space history tech money mind body nature travel gaming speed comedy inspiring science`; without it the type is guessed from the words), and on the plan screen name the type and the pick + 2 alternates (`scripts/py scripts/pick_music.py <project> --fresh`). A track id, a file, a built-in bed, `"score"` or `"none"` only when the owner asks. This replaces older music notes in this file.

Storybook, curious, grand. Every shape is cut paper on aged parchment (a light paper edge and a soft drop shadow),
maps with crimson routes, gold date ribbons, wax seals, simple period figures, captions on torn paper strips.
Example: `example/` = **HOW ONE BAKERY BURNED DOWN LONDON** (1666; 41 s, 10 shots). Sheet: `style-sheet.png`.

> **Length and ending (every new video, owner rule 2026-12-01):** `references/ENGAGEMENT.md` wins over lengths and endings written below: 30-45 s and never above 45 s, told as a story with an example and shocking facts (`references/STORY.md`), first reveal by 8 s, one question to the viewer, then a bridge that flows into line 0 (no stock "Now ask yourself:").

> **Detail and punch (every new video, owner rule 2026-12-02):** `references/DETAIL.md` applies to this style: complete subjects (five-finger hands, eyes with lids, ears, feet), crisp contrasty frames with real blacks and distinct colours (no haze), a detailed hero, a dressed world, background life and one rewarding detail per shot; `qa.py` runs `scripts/detail_check.py`.

## 1. Rules
- Everything is cut paper: draw shapes with `K.cut(pathFn, colour)` so they get the edge + shadow.
- **Crimson** only for routes, targets, fire and the key word; **gold** only for dates, crowns and seals.
- Maps first: where, then who, then what. A gold ribbon (`K.ribbon('1666', x, y, s)`) opens every new era.
- Night = the same parchment under a navy wash (`nightPage` in the example); day = parchment + pale sky.
- No battles or violence shown: tell it with objects, places and consequences (fire, smoke, rebuilt houses).
- Captions: Caladea serif on a torn paper strip, 2-4 words, one crimson word, y 1640 (auto-fit).
- Narration: `bm_george` (UK documentary). Music `"tension"` for disasters, `"bed"` for lighter history.
- Facts and numbers checked against museums, encyclopaedias or primary records, listed in `script.json` "sources".
  Don't put invented quotes on signs: paraphrase what happened instead.

## 2. Kit (`example/src/core/kit.js`, `import * as K`)
- Paper: `cut(path, fill, { shadow, edge })`, path helpers `P_rr, P_circ, P_poly`, `parchment(seed)`.
- Maps: `map({ highlight, route, labels })` (invented coastlines), `landPts(cx, cy, rx, ry, seed)`, `dashedRoute(pts, p)`,
  `compass`, `label(text, x, y, size)`. For a real place, draw a simplified outline in `shots.js` (see `londonMap`).
- People: `figure({ x, y, h, dir, role: 'king'│'queen'│'sailor'│'scholar'│'guard'│'merchant'│'worker', walk, arm })`.
- Places: `hall()`, `harbor(t, shipX)`, `ship(x, y, s, rot)`.
- Graphics: `ribbon`, `seal(x, y, s, letter)`, `timeline(labels, x, y, w, p, active)`, `slip(text, x, y, s, rot, size)`,
  `captionStrip`.
- The example adds `house`, `flame`, `smoke`, `wind`, `stPauls`, `oven` in `shots.js`.

## 3. QA pitfalls we've hit
- Timeline or labels colliding with the caption strip → keep them above y 1450.
- Map labels unreadable under coloured marks → put them on a `slip`.

## Standards (all styles)
Platform file, safe zones, far camera, watermark, 5 thumbnails (`references/THUMBNAILS.md`) and the music rules are in `references/UNIVERSAL_STANDARDS.md` (rules A1-A7 apply to this style automatically through the shared scripts; this style still uses the legacy procedural music beds).
