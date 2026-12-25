# Library-style video: the whole procedure (read ONLY this and the project's STYLE.md)

Do not open `library/DIRECTOR.md`, `TECHNIQUE.md`, `core/README.md`, demo code or shared script source. Open
`LIBRARY_STYLES.md` or those files only when something fails or the film needs what this page lacks (a sung or sampled
score, 3D, footage, a ✦ image style).

## Rules

**Dark Documentary (`dark-documentary`), no duplicate subtitles (owner rule 2026-11-30):** the word-synced caption is the only text carrying the narration (No duplicate subtitles): no titles, readings or labels that repeat or paraphrase it, whatever the style notes or demo show. Only unspoken information may appear on screen.
Owner rules win: 1080x1920, 30 fps, <= 45 s, English, seamless loop (last line unfinished, line 0 completes it, last
frame = frame 0, no end card), captions and text inside x 60-960 / y 220-1500, subjects large, bottom-right corner left
for the watermark, 5-second hook (read `HOOK.md`; `"hook"` in script.json; three options on the plan screen), one idea per screen, a move or sound for every action, `DETAIL.md` (complete subjects, crisp contrasty frames, layers of detail), `STORY.md` (story, practical example, two sourced shocking facts, hooks every 12 s; `"story"` in script.json), `ENGAGEMENT.md` (30-45 s, first reveal by 8 s, ending question then a bridge into line 0, no stock lead-in, title and 2-3 hashtags; `"engage"` and `"publish"` in script.json), own story and shots (never the
style demo's, never another creator's), original code-drawn pictures, no AI images, no uploads, no new downloads without
asking, facts checked and listed in `sources`. The on-screen scale or chart must be honest or labelled a sketch.

## Steps
1. `bash SKILL/scripts/new_library_video.sh <slug> <name>` (SKILL = the installed copy; it has the packages), read
   `<proj>/STYLE.md`, then plan on ONE screen: seam sentence, narration by line with caption chunks, one shot per line, 5 thumbnail hooks (click-bait but true, 5 different angles),
   sources, anything to download. End "Build it?" and wait.
2. After the yes: write `script.json` (the template shows every field) and `film.js`. Do not rewrite engine.js, mix.py, build.sh.
3. `bash SKILL/scripts/py SKILL/scripts/voice.py <proj> && bash SKILL/scripts/py SKILL/scripts/words.py <proj>`
4. `bash SKILL/scripts/review.sh <proj>` → read the one sheet → fix → `review.sh <proj> 4.2,9.8` for those frames only.
5. `sh <proj>/build.sh` in the background (about 3 min). It prints the `sound effects:` source, QA problems and the export paths.
6. `bash SKILL/scripts/review.sh <proj> --final` → read both images (all 5 thumbnails, 9:16 only). Draw `<proj>/thumb/art.js` first (`THUMBNAILS.md`; without it they are plain frame layouts). Report: paths, length, QA result, the sound source, what was not
   checked (listening), anything to look at. Short.

## film.js API (from engine.js)
`import {...} from './engine.js'`; canvas is 1080x1920 SVG; every function returns an SVG string and is a pure function of t.
- data: `DUR`, `L[i].start/.end`, `NOCAP`, `C` (palette: `Object.assign(C, {...})`), `wordAt(line, /regex/, nth)`
- maths: `clamp lerp seg(t,a,b) ss eio eo back pop(t,start,dur) rnd(n) wave(t,cyclesPerFilm,phase)` (use `wave` for idle motion: it loops)
- draw: `circle(x,y,r,fill,extra) rect(x,y,w,h,fill,rx) path(d,fill) line(d,stroke,width) text(x,y,s,size,fill,{w,a,ls})
  group(transform,body) at(x,y,scale,body,rot) ball(x,y,r,base,shade) halo(x,y,r,c1,c2) nid(prefix)` (unique clip ids)
- ready-made: `label(x,y,tag,headline,u0to1,{width,size,fill,tag,a})` (hidden when NOCAP), `dots(x1,y1,x2,y2,t,u,color,r,gap)`
- film: `ev(t,type,{dur,level})`, `cut(i)`, `await start({ scenes:[S0,...], focus:[null,[x,y],...,null], hud, font })`.
  One scene per line. Ring transition and its whoosh are automatic. Captions are automatic (word-timed, y 1300-1400).
- loop: the last scene animates back to exactly what S0 draws at t=0. Under `NOCAP` (thumbnail backgrounds) hide headlines
  and keep the hero large; give its centre in `thumb.focus` (used by the fallback thumbnail layouts).
- sound events: `whoosh pop sparkle pluckLow pluckHigh riser tick slide zip burst ding fall`, plus `hush` (music dips
  for `dur` seconds to `level`). Music: automatic by video type (`"music": "auto"` + `"video_type"`, `MUSIC.md`); `"score": {"bpm", "chords": [[bassMidi,[n1,n2,n3,n4]],...]}` is only used with `"music": "score"`.
- font: Jost is included. A style needing another face: use an installed one, or ask before downloading.
- Flat Space Explainer has a kit (`kits/flat-space-explainer.js`: stars, cloud, hills, skyWorld, horizonArc, nextRing, scout, wavePath, molecule, person).

## Real sounds
Automatic: `build.sh` swaps the built-in foley for `real-sound` (if the project has `audio/sounddesign.json`), else
`real-sfx` (if it has a library), else `earshot` (computed). Nothing to write; use the event types above so they are
matched. Force one with `script.json "sfx"`: `realsound|real|earshot|builtin`. Only for a hand-made real-recording
soundtrack read `REAL_SFX.md` (real-sound section).

## Styles that are not flat vector
Canvas or WebGL looks can draw into a data-URL `<image>`, or replace the page: keep `window.DUR`, `window.EV`,
`window.render(t)`, `window.READY`, and the `?nocap=1` flag, and everything above still works.
