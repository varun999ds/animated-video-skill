# Stick Story: "What would you do if…?" survival steps, 9:16

> **Music is automatic** (owner rule 2026-11-29): every video gets the track that fits its TYPE, chosen by `scripts/pick_music.py` (every `mix.py` runs it). Keep `"music": "auto"`, set `"video_type"` in script.json to the right one (`mystery horror survival space history tech money mind body nature travel gaming speed comedy inspiring science`; without it the type is guessed from the words), and on the plan screen name the type and the pick + 2 alternates (`scripts/py scripts/pick_music.py <project> --fresh`). A track id, a file, a built-in bed, `"score"` or `"none"` only when the owner asks. This replaces older music notes in this file.

Tense, clever, a little funny. Black stick people whose big white eyes do the acting, flat illustrated rooms in day and
night versions, gold numbered step cards, one picture per clause.
Example: `example/` = **WHAT IF THE POWER WENT OUT FOR 3 DAYS?** (34 s, 12 shots). Sheet: `style-sheet.png`.

> **Length and ending (every new video, owner rule 2026-12-01):** `references/ENGAGEMENT.md` wins over lengths and endings written below: 30-45 s and never above 45 s, told as a story with an example and shocking facts (`references/STORY.md`), first reveal by 8 s, one question to the viewer, then a bridge that flows into line 0 (no stock "Now ask yourself:").

> **Detail and punch (every new video, owner rule 2026-12-02):** `references/DETAIL.md` applies to this style: complete subjects (five-finger hands, eyes with lids, ears, feet), crisp contrasty frames with real blacks and distinct colours (no haze), a detailed hero, a dressed world, background life and one rewarding detail per shot; `qa.py` runs `scripts/detail_check.py`.

## 1. Rules
- People are always ink black; colour lives in the room. At night, people get a soft warm glow (`glow: true`) so they
  read against dark walls.
- **Gold = steps.** Every step gets a gold numbered card (`K.stepCard(n, 'LABEL', 540, 300, scale)`) popping in on
  "Step one". Red = danger (cross, warnings), green = safe (check).
- One picture per clause: cut every 1.5-3 s; the eyes react first (look, then mood), then the body.
- The same rooms all video; night versions for the problem, daylight for the happy ending.
- Captions: sentence case on a dark rounded bar, 2-4 words, one gold word, y 1690 (they auto-shrink to fit).
- Narration: lively, `am_puck`. Music `"bed"`. Sounds: pop on cards, whoosh on cuts, plops for objects, soft and round.
- Safety advice is checked against official sources (Red Cross, Ready.gov, CDC) and listed in `script.json`.

## 2. Kit (`example/src/core/kit.js`, `import * as K`)
- `K.person({ x, y: K.GROUND, h (≈840), dir, walk, arms: { L: [shoulder, elbow], R }, legs, look: [x, y], mood:
  'calm'│'happy'│'worried'│'scared'│'determined'│'sleepy', lean, hold: (x, y) => drawProp, blink, cap, glow })`
- `K.bigHead(x, y, r, { mood, look })` close-ups.
- Rooms: `K.livingRoom({ night, lampOn })`, `K.kitchen({ night })`, `K.hallway({ night, a, b, openA, openB })`;
  pieces: `windowPane, couch, lamp, frameArt, plant, door, fridge, counter`.
- Props: `phone(x, y, s, msg)`, `bottle`, `can`, `flashlight(x, y, s, on, angle)`, `backpack`.
- Graphics: `stepCard`, `check`, `cross`, `counterPill(text, x, y, s)`, `thought(x, y, s, inner, tailX, tailY)`,
  `cinemaBars(a)` (only on the scary beat), `captionBar`.
- New set pieces go in `shots.js` (see `tv`, `plug`, `candle`, `bolt` in the example) or the kit if reusable.

## 3. QA pitfalls we've hit
- Black figures vanish on night walls → `glow: true` in every night shot.
- Figures too small in the room → h ≈ 840 for full-body shots.
- Long captions running off screen → keep chunks short; the bar auto-shrinks but small text is hard to read.

## Standards (all styles)
Platform file, safe zones, far camera, watermark, 5 thumbnails (`references/THUMBNAILS.md`) and the music rules are in `references/UNIVERSAL_STANDARDS.md` (rules A1-A7 apply to this style automatically through the shared scripts; this style still uses the legacy procedural music beds).
