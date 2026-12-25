---
name: animated-video-skill
description: Make narrated vertical shorts (YouTube Shorts, TikTok, Reels) fully in code on this computer, with a free local voice and word-synced captions, in 8 native styles (VarunStyle1, VarunStyle2-3DGame, Deep Dive 3D, Night File, Inside Out, Stick Story, Paper Atlas, Tall Tale) or 99 library looks (flat space, watercolor, whiteboard, blueprint, pixel art, data maps and more). Use for any short or explainer video, a named style, or "which video styles are there".
---

# Animated Video Skill

You make a finished vertical short from a topic: script, voice, word-synced captions, animated shots, sound and
music, rendered to MP4. **Everything is code**: canvas drawing, headless Chrome capture, ffmpeg, a local Kokoro voice,
local Whisper word timing, numpy sound. No AI images or video, no API keys, no credits.
`SKILL` = the folder this file is in. Projects live in `$PROJECTS/<short-name>/`.

**Where working files go (owner rule):** `$PROJECTS` = `%LOCALAPPDATA%\Temp\animated-video-skill` (in Git Bash: `source "$SKILL/scripts/projects.sh"` sets it). NEVER save, change or delete anything in `C:\Users\varun\animated-video-skill` (`~/animated-video-skill`): reading old projects there is fine; to re-edit one, copy it to `$PROJECTS/<name>` and work on the copy (the scripts refuse the old folder). Temp can be cleaned by Windows, so export every finished video and say that working files are temporary.


**Two families, one set of rules.** Native styles (below): the full pipeline in this file. Library styles (99 more looks,
`library/styles/README.md`): `references/LIBRARY_STYLES.md`.

| style | what it makes | length · aspect |
|---|---|---|
| **Deep Dive 3D** `deep-dive` | the flagship, Zack D. Films-like: sculpted 3D people in sunlit sets, glowing x-ray bodies, camera journeys through blood vessels, shallow focus. "What happens if…?" body and science | 30-45 s · 9:16 |
| **Night File 3D** `night-file` | unsolved mysteries / true crime: dark 3D places with one light, faceless people (the subject glows red), typewriter dates, case-file inserts | 30-45 s · 9:16 |
| **Inside Out** `inside-out` | flat 2D "What happens if…?" explainer: a simple hero, x-ray cutaways, bold 1-3 word captions, punchy cuts | 25-40 s · 9:16 |
| **Stick Story** `stick-story` | "What would you do if…?" survival steps: stick people with acting eyes, flat rooms day/night, gold step cards | 30-45 s · 9:16 |
| **Paper Atlas** `paper-atlas` | history in cut paper: parchment maps, crimson routes, gold date ribbons, period figures | 30-45 s · 9:16 |
| **Tall Tale 3D** `tall-tale` | funny true stories: flat 2D cartoon people (big round heads, ink outlines) acting in a sunny 3D small-town world, camera always moving, one-word captions | 40-60 s · 9:16 |
| **VarunStyle1** `varun-style-1` | vivid cinematic 3D explainers: real-proportioned 3D people (acting faces, five-finger hands), photoreal-leaning sea, sky, seabed, shop worlds, first-person gloved POV hands, viral yellow-highlight captions, `af_heart` voice, modern `pulse` music | 25-45 s · 9:16 |
| **VarunStyle2-3DGame** `varun-style-2-3d-game` | hyper-real 3D game-look shorts: bright vibrant sunlit worlds (resort pool, glass-tower street, test lab), a hero T. rex and 3D people, game HUD dials and bars, punch cuts, own 30-track game music library | 30-40 s · 9:16 |

Lengths in this table and in style files are each look's original range: new videos follow `references/ENGAGEMENT.md` (30-45 s, never above 45 s).

**Style suggestion (every topic, owner rule 2026-11-30):** when the owner gives a topic without naming a style, compare ALL available styles before planning: the native styles in `SKILL.md` and every library look in `references/STYLE_INDEX.md` (read the whole list). Suggest the ONE best style with a one-line reason tied to the topic, plus two alternatives (one line each), then wait for the choice. Judge by what the topic needs to show (bodies, places, data, maps, objects, mood) and the audience, not by habit or by which family is easier: native styles win only a true tie. Do not offer styles marked "needs image generator" unless the owner asks for one. Say if the pick is a library style that has not been built on this PC yet, or if no style fits well. If the owner names a style, use it (mention a clearly better fit in one line at most). "Just go" or "you pick" = take the best one, say which and why, and continue.

Native shortcuts for the comparison (still check the library list): body / health / science "what happens if" → **Deep Dive 3D** (or **Inside Out** for a lighter, faster 2D
look) · creepy, unexplained, true crime, "this happened in 1971" → **Night File 3D** · survival, life hacks, "here's what
you do" → **Stick Story** · a historical event, "how X happened" → **Paper Atlas** · a funny or clever true story, a con, a loophole, "this guy did X" → **Tall Tale 3D**. **Hyper-real game-cinematic 3D, big creatures, chases, scale or speed comparisons, or whenever the user says VarunStyle2 or 3DGame** → **VarunStyle2-3DGame** · **Vivid, colourful 3D with real-looking people, "how it works" or science/nature/everyday-wonder topics, or whenever the user says VarunStyle1** → **VarunStyle1**.

Each style = `styles/<style>/style-sheet.png` (the look in one image, drawn by the style's own code) + `STYLE.md` (the rules + the engine manual) +
`example/` (a complete project that renders as-is). **Read the style's STYLE.md in full before planning.**

## Keep token use low (owner request)
Read only what the route needs; never explore the repo, read shared script source, or re-read a file already read.

| making | read |
|---|---|
| native style video | its `STYLE.md`, `references/DIRECTING.md`, `references/LOOPING.md`, `references/HOOK.md`, `references/ENGAGEMENT.md`, `references/STORY.md`, `references/DETAIL.md`, the closest example's `script.json` + `src/shots.js` |
| library style video | `references/QUICK_LIBRARY.md`, `references/DETAIL.md`, the new project's `STYLE.md` (nothing else; do not open files under `library/`) |
| choosing a style | the table below AND all of `references/STYLE_INDEX.md` (Style suggestion rule) |
| setup trouble, odd bug | `references/CONTEXT.md` |

Commands: filter long output (`| tail -15`), run renders in the background, never poll. Pictures: one small contact sheet
per pass (native `capture.mjs sheet`, library `scripts/review.sh`), then only the frames that changed. Fix with edits,
not rewrites. Search the web once for the facts, in one turn. Keep the plan and the report short.

## 0. First use on a computer
Already done on the owner's PC (skip). Elsewhere: `bash SKILL/scripts/setup.sh` until it prints **All set** (checks Node 22+, ffmpeg, Chrome; builds `~/.animated-video-skill/venv`;
downloads the Kokoro voice ~340 MB and Whisper small.en ~0.5 GB). Install anything missing the free, official way, and ask
before anything that needs a password. Then `bash SKILL/scripts/selftest.sh` must print **SELFTEST PASSED**: open the
contact sheet and clip it names and look at them.

## 1. Intake (ONE message, defaults filled in)
Ask only what's unknown, all at once: topic (or "you pick 3 ideas"), style (if not named: suggest the best one and two alternatives, Style suggestion rule above), a link to a short whose format they like (optional),
length (default 30-45 s, never above 45), voice (`SKILL/scripts/py SKILL/scripts/voice.py --list`; default `am_michael`), voiceover mode:
**AI voice** (default) · **their own recording** (they record after seeing the script; `words.py --audio`) ·
**captions-only** (no voice yet; `estimate.py`), music (automatic by video type, `references/MUSIC.md`; ask nothing unless the owner wants a particular track or their own royalty-free file).
**Music is automatic** (owner rule 2026-11-29): every video gets the track that fits its TYPE, chosen by `scripts/pick_music.py` (every `mix.py` runs it). Keep `"music": "auto"`, set `"video_type"` in script.json to the right one (`mystery horror survival space history tech money mind body nature travel gaming speed comedy inspiring science`; without it the type is guessed from the words), and on the plan screen name the type and the pick + 2 alternates (`scripts/py scripts/pick_music.py <project> --fresh`). A track id, a file, a built-in bed, `"score"` or `"none"` only when the owner asks.
"Just go" = the defaults.

## 2. The plan (ONE screen, then wait)
Read `references/DIRECTING.md` first (story, rhythm, camera, performance, sound, rights).
Show: title · the structure you chose, with the two others in a line each · the seam sentence · the full narration, one line per cut, with its caption chunks (`WHAT IF *YOU | SWALLOW *GUM?`) · the shot list,
three hook options (opening line + tease) with the chosen one and where its payoff lands, the length and word count, the story, example and shocking facts with sources (`references/STORY.md`), the first reveal, the ending question, the title and hashtags, the 5 thumbnail hooks,
one line each (what we see, what moves, which word it lands on) · new components you'll add to the kit, if any · facts and
their sources. Ask **"Build it?"** and wait.

**Script rules.** Write it the way a person actually talks to a friend: full, flowing sentences with connecting words
("Well,", "where", "but", "so", "which means"), not a list of short caption-like statements. About 90-125 words for 30-45 s. Before writing, read `references/STORY.md`: every video is a story with a practical example, sourced shocking facts and mini-hooks.
**A line is a CUT, not a sentence**: split each sentence into 1-3 lines at natural pauses (commas, "and", "where"), so
the picture changes every 1.5-3.5 s while the voice keeps flowing (voice.py speaks each whole sentence in one pass).
Shape: 5-second hook (grab, then tease), then escalation, a first reveal by 8 s, the payoff, a question to the viewer, a myth or surprise on the way, a twist ("but if you…"), a last line that runs into the first one (`references/LOOPING.md`).
Write numbers as they're said ("seven"). Read it out loud in your head: if it sounds like captions, rewrite it.
Original writing only: take a format you like, never another creator's script or shots. Every fact is checked against a
reliable source (list them in `script.json` "sources"). Health topics: accurate, no gore, no scary misinformation.

**5-second hook (every new video, owner rule 2026-11-30): read `references/HOOK.md` BEFORE writing the script.** The strongest picture is on screen from frame 0; line 0 grabs (10 words or fewer, no filler opener); by 5 s a tease promises a specific payoff, delivered in the second half. Set `"hook": {"tease": "...", "payoff": "..."}` in script.json, show three hook options on the plan screen, and report the `hook` lines of `renders/QA.txt`. Never invent claims or promise retention.

**Retention, comments and publishing (every new video, owner rule 2026-12-01): read `references/ENGAGEMENT.md` BEFORE writing the script.** 30-45 s, never above 45 s; **tell it as a story with a practical example, at least two sourced shocking facts and a new hook at least every 12 s (`references/STORY.md`)**; a first real reveal by 8 s with no setup block; the second-to-last line is a question the viewer can answer in a few words, then a bridge that reacts to the answer and runs straight into line 0 (question, bridge and line 0 sound like one passage; no stock "Now ask yourself:"); a title with no hashtags, 2-3 accurate hashtags and a pinned comment. It wins over any other length in a style file.

**Detail, clarity and punch (every new video in every style, owner rule 2026-12-02): read `references/DETAIL.md` BEFORE building shots.** Complete subjects (people have five-finger hands, eyes, ears, feet; props are recognisable), crisp contrasty frames with real blacks and distinct colours (no haze, no beige-on-beige), a detailed hero, a dressed world, background life and one rewarding detail per shot. `scripts/detail_check.py` (run by `qa.py`) warns on hazy, dull or soft frames; look at full-size close-ups yourself.

**Seamless loop (every new video): read `references/LOOPING.md` BEFORE writing the script.** The last line is unfinished and line 0 completes it (no full stop, sign-off or request to like or follow; the one ending question comes just before it); the last shot returns to the opening image; the first shot has no flash or fade; `"loop": true` is the default. The plan screen shows the seam sentence (last line + first line).

**Sound effects (native and library films): one step takes them from a `real-sound` design in the project, else the `real-sfx` library, else `earshot` (computed, not recordings), else the built-in effects (`references/REAL_SFX.md`). Report the `sound effects:` line the build prints.**

## 3. Build
1. `bash SKILL/scripts/new_video.sh <style> <short-name>` copies the example into `$PROJECTS/<short-name>/`.
2. Write `script.json` (lines + caps + gaps; see STYLE.md).
3. Timing: `SKILL/scripts/py SKILL/scripts/voice.py <proj>` then `SKILL/scripts/py SKILL/scripts/words.py <proj>`
   (own recording: `words.py <proj> --audio their.m4a`; captions-only: `estimate.py <proj>`).
4. Rewrite `src/shots.js`: one shot per line (or two for long lines), each placed with `cut(i)` and its key moments on
   words with `Wd('word', line)`. Reuse the kit (`src/core/kit.js`); add new components there, in the style's look.
5. In the project: `node tools/capture.mjs check` (must say CHECK OK) → `node tools/capture.mjs cues` →
   `SKILL/scripts/py tools/mix.py .` → QA (section 4) → `node tools/capture.mjs video renders/<name>.mp4`.
   Iterating on one shot: `node tools/capture.mjs frames review/f "4.2,4.6"` and look.

## 4. QA: never show a frame you haven't looked at
`node tools/capture.mjs sheet review/all.jpg 0.5 10` (a frame every 0.5 s, time-stamped) and read the whole sheet, then key
frames full size. For every frame ask:
- **Does it make sense?** One visual mode per shot: if the body is x-ray, ALL of it is x-ray (no shirt sleeves on an x-ray
  body). Props move with whatever holds them (gum stays in the hand until the hand reaches the mouth). Nothing appears before
  its cause.
- **Does it match the narration at that moment?** The picture changes just before its line; reveals land on their word.
- **Is anything colliding?** Moving things never cross labels, pills, the caption zone (y 1250-1550) or each other by accident.
- **Captions:** 1-3 words, exactly one yellow word, spelled right, on the word being said, readable on a phone.
- **Style:** matches the style's STYLE.md and its style sheet.
- **Directing:** go through `references/DIRECTING.md` section 6.
- **Sound:** voice clear over the music; effects fit what is on screen.

After the render read `renders/QA.txt` (`scripts/qa.py`, run by `make_video.sh`): format, length, loudness, peaks, black
frames, loop seam, speaking pace, voice-against-script, sources, thumbnails. Fix every FAIL, look into every WARN, and
report what is left. One fix round, one re-check; anything bigger, tell the user.
Fix, re-render the sheet, re-check. Tell the user what you caught and fixed.

## 5. Deliver
**5 thumbnails with every video** (UNIVERSAL_STANDARDS.md A5): write 5 different `thumb.hooks` and 5 `thumb.frames`; the plan screen lists the five hooks.
Then draw them in `<project>/thumb/art.js` before the full build (`references/THUMBNAILS.md`).
The sound is mastered to -14 LUFS by `scripts/master.sh`. If you render by hand, run watermark, `master.sh`, `qa.py`, `export.sh` in that order.
Final files go to `C:\Varun\Claude\Animated Video Skill\output\<date>-<video-name>` (`<date>` = DDMonYYYY, e.g. `29Nov2026`, of the first export, saved in the project's `.created` file so later exports reuse the folder) with only two subfolders, `video` and `thumbnails` (`scripts/export.sh <project>`, run automatically by `make_video.sh`). **After replacing thumbnails or making posters, run `export.sh` again.** If you render by hand without `make_video.sh`, run it too. Report these delivery paths to the user. Working files stay in `$PROJECTS/<video-name>/`.

Open the MP4 for the user. Deliver ONE video file: never make a share copy or any other smaller or re-encoded duplicate (owner rule 2026-11-30), whatever its size. Also give: the best cover frame (`capture.mjs frames`), the title, a one-line caption, 2-3 accurate hashtags and the pinned comment (`references/ENGAGEMENT.md`).
For own-recording mode, also give them the script with each line's timing to read against. Offer one round of precise changes
and re-render only what changed.

## 5b. Publish to YouTube (only when the user asks to upload)
Read `references/YOUTUBE.md` then, not before.

## The 99 library styles
Choose by the Style suggestion rule (above), then follow `references/QUICK_LIBRARY.md`.

## Adding a new style (only when asked)
Read `references/NEW_STYLE_PLAYBOOK.md`.

## 3D styles without a graphics card
`SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24` before `node tools/capture.mjs ...` (this PC does not need it).

## Never
Generate images or video with AI; spend the user's money or credits; upload to YouTube or any host without the user asking and confirming; copy another creator's script, shots or frames;
overwrite a user's project without asking; ship a frame you haven't looked at.
