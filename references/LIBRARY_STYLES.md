# Library styles (99, in `library/`)

**Making a normal film? Read `QUICK_LIBRARY.md` instead.** This page is the fallback for unusual builds.

Use one when the owner names it or wants a look the 8 native styles do not have. `library/` is Lemo-Opuscar, copied
whole (commit 439b98a; licences in `library/LICENSE`; one change: its setup skips the browser download when Chrome is
installed). **Do not edit it for a film.** Its docs may be adapted for your own films but not shared or sold, so keep
`library/` out of anything published.

## Read, in this order
1. This file (it wins over the library's guides).
2. `library/styles/README.md` to find the style (`SKILL/library/styles/<slug>/STYLE.md`).
3. `library/AGENTS.md` from **Style and story** on, `library/DIRECTOR.md`, `library/TECHNIQUE.md`, `library/core/README.md`.

## The owner's rules replace the library's
| the library says | here |
|---|---|
| ask a round of questions, language first | ONE plan screen ending "Build it?", then wait. English unless asked |
| 1920x1080, 24 fps, 30-60 s | 1080x1920 (`--size 1080x1920`), 30 fps (`--fps 30`), 30-45 s, never above 45 s (`ENGAGEMENT.md`, `STORY.md`) |
| project in `films/<name>/` or the current folder | `$PROJECTS/<name>/`; never inside the skill |
| endings, fades and covers as the style likes | seamless loop (`LOOPING.md`): unfinished last line, ending returns to frame 0, no end card |
| no watermark; deliver film, poster, srt, treatment, credits | `finish.sh` adds watermark and 5 thumbnails and exports video + thumbnails; keep the rest in the project |
| clone or update the library, `setup.sh` | `bash SKILL/scripts/library.sh` (status) and `library.sh deps [voice] [music]` |
| subject at least a third of the frame | the far-camera rule (`UNIVERSAL_STANDARDS.md`), readable on a phone |
Ask before installing anything not yet installed, and before downloading sample libraries or source material.

## Build
1. `bash SKILL/scripts/library.sh` prints `LIB=...`. Run every library tool through `bash SKILL/scripts/library.sh run ...`
   (right folder, installed Chrome), with the project's absolute path.
2. Write `TREATMENT.md`, then the page and `build.sh` as `library/TECHNIQUE.md` describes, with `LIB=<path>` at the top.
3. Render: `bash SKILL/scripts/library.sh run node core/render/video.mjs "<project>" --size 1080x1920 --fps 30 --out "<project>/out/video.mp4"`, then
   `bash SKILL/scripts/library.sh run env LEMO_COLOR=bt709 sh core/render/mux.sh "<project>/out/video.mp4" "<project>/out/mix.wav" "<project>/out/film.mp4" 30`.
   The library has no loop code: the page itself must bring its last frames back to frame 0, and the mix must carry across.
4. Write `<project>/script.json`:
   `{"title": "...", "loop": true, "hook": {"tease": "...", "payoff": "..."}, "sources": ["..."], "thumb": {"hooks": [5 x "LINE|LINE"], "frames": [5 times]}}`
   Put the logo in `<project>/brand/`. Draw the thumbnails in `<project>/thumb/art.js` (`THUMBNAILS.md`); `frames` are the fallback.
5. `bash SKILL/scripts/finish.sh "<project>" out/film.mp4`, then read `renders/QA.txt` and look at the frames and thumbnails.

## What the shared scripts do not cover here
The native music libraries, caption timing and the voice check belong to the native pipeline. Library films use the
library's own voice, score and effects tools, plus the shared sound step (`REAL_SFX.md`: `real-sound`, `real-sfx`,
`earshot`): template films get it from `build.sh`; a custom page runs `scripts/py scripts/real_sfx.py <project>` after
the events export and reads `data/sfx_real.*` in its mix as the template `mix.py` does. Styles marked ✦ draw with an image generator: the skill's
rule against AI images stands, so offer one only if the owner asks for that style and supplies the pictures or says to
generate them.

## Detail (every library film, owner rule 2026-12-02: `references/DETAIL.md`)
- Figures and props are complete wherever they are shown (a hand shows five fingers; a character has eyes, ears, feet), and the same simple parts every shot.
- Crisp, contrasty, distinct: keep the look's palette saturated with a real dark and a real light in every frame; sharpen linework; no milky overlays, grey veils or beige-on-beige. Grain, fog and glow stay light. A look that is soft or muted on purpose (watercolor, dream, fog) keeps one strong accent colour and a clear subject.
- Layers: detailed hero, dressed backdrop, a moving background element, one reward detail per scene, contact shadows.
- `finish.sh` runs `qa.py`, which runs `detail_check.py`; report any warning and look at full-size frames of close-ups.
