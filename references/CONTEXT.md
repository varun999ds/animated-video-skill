# CONTEXT: everything already figured out (read this instead of re-discovering it)

Last verified: 2026-11-17 on the owner's Windows 11 PC. Keep this file current: when you learn something new, add it here.

## The owner and what they want
- Makes faceless short-form videos (9:16, 25-45 s). Wants vivid, colourful 3D with real-looking people and backgrounds,
  a viral voice + captions. Their own style is **VarunStyle1** (`styles/varun-style-1/`).
- Workflow they like: give a topic → ONE plan screen (full narration by cut, shot list, new components, sources, "Build it?") →
  build → QA from a contact sheet → deliver the MP4 path. They don't want long explanations.
- Style references live in `SampleScreenshots/` (POV game-like 3D: blue gloved hands, wooden props, saturated sea).

## This machine (already set up, do NOT reinstall)
- Installed with winget (user scope): Node 24, ffmpeg 9, Python 3.12. `bash scripts/setup.sh` printed "All set":
  venv `~/.animated-video-skill/venv`, Kokoro voice, Whisper small.en.
- A shell opened before the install lacks them on PATH: **`source scripts/winpath.sh`** first (make_video.sh does it itself).
- Windows needs Git Bash for the `.sh` scripts. `~` = `C:\Users\varun`. Projects: `$PROJECTS/<name>/`.
- No GPU flags needed: Chrome renders 1080×1920 frames fine (≈0.2 s/frame; a 40 s video ≈ 4 min).
- Antivirus blocks PowerShell HttpListener scripts ("malicious content"): don't retry that. Use `scripts/preview_server.pl` (perl).
- `ps`/`kill` in Git Bash see only Cygwin pids; `taskkill //F //IM node.exe` stops a stuck render.

## Fast path to a new video in an existing style (≈ 6 tool calls)
```bash
SKILL=/c/Varun/Claude/Animated\ Video\ Skill/AnimatedVideoSkill        # or ~/.claude/skills/animated-video-skill
bash "$SKILL/scripts/new_video.sh" VarunStyle1 my-topic                 # name is case/dash-insensitive
# edit $PROJECTS/my-topic/script.json  (+ src/shots.js, copy the closest example from styles/varun-style-1/examples/)
bash "$SKILL/scripts/make_video.sh" $PROJECTS/my-topic --sheet-only   # voice → words → check → cues → mix → contact sheet
# READ review/all.jpg, fix, repeat; then:
bash "$SKILL/scripts/make_video.sh" $PROJECTS/my-topic     # full render → renders/my-topic.mp4
```
**Style suggestion (every topic, owner rule 2026-11-30):** when the owner gives a topic without naming a style, compare ALL available styles before planning: the native styles in `SKILL.md` and every library look in `references/STYLE_INDEX.md` (read the whole list). Suggest the ONE best style with a one-line reason tied to the topic, plus two alternatives (one line each), then wait for the choice. Judge by what the topic needs to show (bodies, places, data, maps, objects, mood) and the audience, not by habit or by which family is easier: native styles win only a true tie. Do not offer styles marked "needs image generator" unless the owner asks for one. Say if the pick is a library style that has not been built on this PC yet, or if no style fits well. If the owner names a style, use it (mention a clearly better fit in one line at most). "Just go" or "you pick" = take the best one, say which and why, and continue.

**Retention, comments and publishing (every new video, owner rule 2026-12-01): read `references/ENGAGEMENT.md` BEFORE writing the script.** 30-45 s, never above 45 s; **tell it as a story with a practical example, at least two sourced shocking facts and a new hook at least every 12 s (`references/STORY.md`)**; a first real reveal by 8 s with no setup block; the second-to-last line is a question the viewer can answer in a few words, then a bridge that reacts to the answer and runs straight into line 0 (question, bridge and line 0 sound like one passage; no stock "Now ask yourself:"); a title with no hashtags, 2-3 accurate hashtags and a pinned comment. It wins over any other length in a style file.

**Detail, clarity and punch (every new video in every style, owner rule 2026-12-02): read `references/DETAIL.md` BEFORE building shots.** Complete subjects (people have five-finger hands, eyes, ears, feet; props are recognisable), crisp contrasty frames with real blacks and distinct colours (no haze, no beige-on-beige), a detailed hero, a dressed world, background life and one rewarding detail per shot. `scripts/detail_check.py` (run by `qa.py`) warns on hazy, dull or soft frames; look at full-size close-ups yourself.

**5-second hook (every new video, owner rule 2026-11-30): read `references/HOOK.md` BEFORE writing the script.** The strongest picture is on screen from frame 0; line 0 grabs (10 words or fewer, no filler opener); by 5 s a tease promises a specific payoff, delivered in the second half. Set `"hook": {"tease": "...", "payoff": "..."}` in script.json, show three hook options on the plan screen, and report the `hook` lines of `renders/QA.txt`. Never invent claims or promise retention.

**Seamless loop (every new video): read `references/LOOPING.md` BEFORE writing the script.** The last line is unfinished and line 0 completes it (no full stop, sign-off or request to like or follow; the one ending question comes just before it); the last shot returns to the opening image; the first shot has no flash or fade; `"loop": true` is the default. The plan screen shows the seam sentence (last line + first line).

**Sound effects (native and library films): one step takes them from a `real-sound` design in the project, else the `real-sfx` library, else `earshot` (computed, not recordings), else the built-in effects (`references/REAL_SFX.md`). Report the `sound effects:` line the build prints.**

**Craft and QA:** read `references/DIRECTING.md` before the plan. `make_video.sh` masters to -14 LUFS (`scripts/master.sh`) and writes `renders/QA.txt` (`scripts/qa.py`). 99 more looks: `references/LIBRARY_STYLES.md` (`library/`, finished with `scripts/finish.sh`).

**Delivery:** Final files go to `C:\Varun\Claude\Animated Video Skill\output\<date>-<video-name>` (`<date>` = DDMonYYYY, e.g. `29Nov2026`, of the first export, saved in the project's `.created` file so later exports reuse the folder) with only two subfolders, `video` and `thumbnails` (`scripts/export.sh <project>`, run automatically by `make_video.sh`). **After replacing thumbnails or making posters, run `export.sh` again.** If you render by hand without `make_video.sh`, run it too. Report these delivery paths to the user. Working files stay in `$PROJECTS/<video-name>/`. **Where working files go (owner rule):** `$PROJECTS` = `%LOCALAPPDATA%\Temp\animated-video-skill` (in Git Bash: `source "$SKILL/scripts/projects.sh"` sets it). NEVER save, change or delete anything in `C:\Users\varun\animated-video-skill` (`~/animated-video-skill`): reading old projects there is fine; to re-edit one, copy it to `$PROJECTS/<name>` and work on the copy (the scripts refuse the old folder). Temp can be cleaned by Windows, so export every finished video and say that working files are temporary.

Single frames at full size: `node tools/capture.mjs frames review/f "5.5,13.8"` (after `source scripts/winpath.sh`).

## Hard-won pitfalls (each one cost a debugging loop)
1. **Colour strings need the `#`** (`'#7DBA1E'`). Without it three.js silently makes white/black (kelp rendered white).
2. **Bloom threshold < 1.0 washes underwater frames to pale cyan.** Keep `bloomThreshold >= 1.0`, strength ≤ 0.35 (lab shots with additive rays may use 0.85).
3. **Actors/props left visible from the previous shot** stand at the origin. `shots.js` has a `resets` hook run before every shot; add new objects to it.
4. **Camera clipping into a shell/mantle = flat pink/white wash.** Keep the camera ≥ 1.2× the hero's width away; keep a 7 m clear zone around the hero when scattering kelp/coral.
5. **Camera parent**: a camera left inside another scene stops updating its matrix. `shoot()` calls `cam.removeFromParent()` every shot (PovHands re-attach).
6. **Transmission glass renders as a black mirror ball** on a dark stage and hides rays (depth). Use `transparent + opacity 0.2 + depthWrite false`, and draw rays with `depthTest:false`.
7. **Hair caps** must stop above the brows (`th ≈ 0.5π`, tilted back) or the eyes disappear.
8. **Captions**: draw all outlines first, then all fills, or neighbouring words' strokes eat each other; `sp = size * 0.42`.
9. **Portrait framing**: horizontal view is only 0.56× the vertical. Lay long things (rays, beams) vertically (rotate the group).
10. Label pills must be clamped to the screen (`pill()` in the rainbow example does it).
11. Estimated timing (`estimate.py` or my PowerShell guess) is ~30% off real Kokoro timing: always rerun `voice.py` + `words.py` before judging pacing.
12. `capture.mjs` has NO `stylesheet` mode. Style sheets: open `sheet.html` through `preview_server.pl <example> 8791 <out.png>` and POST the canvas to `/__save`.
13. Shell quoting: don't put `\x27` perl tricks around hex colours; write kit additions with the Write tool into a file and append with `cat`/perl.

## Log
Dated notes on earlier videos and per-style pitfalls: `references/HISTORY.md` (search it for the style name; do not read it whole). Add new notes there.
