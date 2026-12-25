# Detail, clarity and punch (binding for every new video in EVERY style, owner rule 2026-12-02)

Goal: the picture rewards a second look and never looks dull, cloudy or unfinished. A viewer who sees a missing finger, a
foggy frame or a flat grey backdrop stops watching. Read this before building shots, with the style's `STYLE.md`.
It applies to the 8 native styles and to every library look. Old videos are not changed unless the owner asks.

## 1. Complete subjects (no missing parts)
- **People and creatures have every part the eye expects**: hands with five fingers (thumb, four fingers, nails or knuckles),
  two eyes with lids, brows, ears, feet. No mittens, stumps, blobs or faceless heads unless that is the style's look and
  `STYLE.md` says so (stick figures, silhouettes, pictograms keep their own simple parts, but the SAME parts every shot).
- **Props are recognisable**: a kettle has a spout, handle and lid; a door has a handle; a car has wheels, lights, windows.
- **Check by looking at full-size frames** of every close-up and medium shot: count the fingers, the eyes, the legs.
  If a part cannot be shown (the camera is too far, or it is hidden), fine; if it is shown, it is complete.
- Hands in particular: give them a pose that means something (pointing, holding, pushing, curled), never a flat paddle.

## 2. Punch: crisp, contrasty, distinct colours
- **No haze.** Real blacks, bright whites, a visible gap between the darkest and brightest parts of every frame. Pale, milky,
  low-contrast or beige-on-beige frames are bugs. Fog and bloom stay light and far back.
- **Distinct colours**: a saturated hero against an opposite or much darker/lighter backdrop (blue vs orange, yellow vs violet,
  white vs deep navy); no two big areas the same mid-tone; neutrals (grey, beige) only as supporting colours.
- **Crisp edges**: sharpen or supersample the render, clean outlines, no muddy blur except deliberate shallow focus.
- **Native three.js styles use the punch grade** (`engine.js`: black point, S curve, vibrance, sharpening, local contrast,
  less flat fill light). Keep `look.contrast` at 0.36+ and `look.sat` near 1.34. Library looks keep their palette rich and
  their linework sharp (see `LIBRARY_STYLES.md`).
- Dark looks (horror, night, x-ray, thermal) stay dark but keep a bright key colour and clean edges: dark is not cloudy.

## 3. Detail in layers
1. **A detailed hero**: clear materials, small features (stitches, buttons, texture, scuffs), a coloured rim or key light that separates it.
2. **A dressed world**: the set has props that tell you where you are (tiles, clock, curtains, plants, signs, tools, posters).
3. **Life in the background**: a moving element (steam, birds, passers-by, dust, particles, a blinking light).
4. **One rewarding detail per shot** a second viewing finds (a label, a tiny joke, a reaction).
5. **Grounding**: contact shadows, reflections, objects touching surfaces; nothing floats.
Show the detail plan on the plan screen: hero, dressed props, background life, the reward detail, per scene.

## 4. Check before reporting
- `renders/QA.txt` runs `scripts/detail_check.py` (frame samples: contrast, colour punch, fine detail). It warns on hazy,
  dull or soft frames. It cannot see a missing finger: look at full-size stills of every close-up yourself.
- If a warning is the intended look (a grey fog scene, a soft dream), say so in the report; otherwise fix the grade or the colours.
- Tell the owner which frames you looked at, and that the video was not watched through.

## 5. Where it lives in each style
- Native styles: the engine and kit files named in each `STYLE.md` (VarunStyle2 `details.js`, `props.js`; Deep Dive `human.js`
  hands, `sets.js` dressing, `engine.js` grade). New kit pieces go into the style's `example/` so later videos get them.
- Library looks: `LIBRARY_STYLES.md` section "Detail".
