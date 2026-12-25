---
name: create-video-style
description: Create a NEW animated video style for the animated-video-skill from reference screenshots or a description, or make a video in the owner's VarunStyle1 (vivid 3D, real-looking 3D people, POV hands, viral captions). Use when the user says "add a new video style", "make a style like these screenshots", "make a VarunStyle1 short about <topic>", or wants to extend VarunStyle1 with new worlds/characters. Everything needed is already documented, so read the two reference files and go; do not re-explore the repo.
---

# create-video-style

The code and context live in the `animated-video-skill` skill (`~/.claude/skills/animated-video-skill/`; the editable source is
`C:\Varun\Claude\Animated Video Skill\AnimatedVideoSkill\`). **Read, in this order, and nothing else first:**

1. `animated-video-skill/references/CONTEXT.md`: machine setup (already done), fast path commands, 13 pitfalls.
2. For a NEW style: `references/NEW_STYLE_PLAYBOOK.md`. For a VarunStyle1 video: `styles/varun-style-1/STYLE.md`
   plus the closest example in `styles/varun-style-1/examples/` (`how-a-pearl-is-born` = nature/macro + people,
   `how-rainbows-form` = science explainer with a lab drop + labels).

## Making a VarunStyle1 video (topic given)
1. Intake defaults: 30-45 s, never above 45 (`references/ENGAGEMENT.md`), voice `af_heart` ×1.08, music automatic by video type (`"music": "auto"` + `"video_type"`, `references/MUSIC.md`; name the pick and 2 alternates). Don't ask unless the topic is ambiguous.
2. Show ONE plan screen (narration by cut with caption chunks, shot list, new components, facts + sources), end with "Build it?", wait.
3. `bash <skill>/scripts/new_video.sh VarunStyle1 <name>`; write `script.json` and `src/shots.js` (copy the closest example, add new
   kit pieces to `src/core/scenes.js` AND the style example so later videos get them).
3a00. Read `references/UNIVERSAL_STANDARDS.md` section A first; it lists every rule a VarunStyle1 video must satisfy.
3a0. PLATFORM COMPATIBILITY (STYLE.md section 11): one MP4 for Instagram Reels + YouTube Shorts (<= 45 s, yuv420p BT.709, safe zones); thumbnails centre the hook text (make_thumbs.mjs exports 9:16 only; no 16:9 or 4:5). Check with ffprobe and open all five thumbnails.
3a. EVERY video also ships 5 different click-bait thumbnails (UNIVERSAL_STANDARDS.md A5) and a bottom-right watermark (STYLE.md section 9): add `"thumb"` hooks + `brand/logo_square.png`, draw `thumb/art.js` (`references/THUMBNAILS.md`), make_video.sh does the rest; look at all five thumbnails and the watermark before reporting.
3b. FRAMING IS MANDATORY: apply `styles/varun-style-1/STYLE.md` section 7 (camera FAR: hosts 3.6-4.3 m, fov 42, whole sign visible; objects 5.4-11.6 m) to every shot, and check every frame of `review/all.jpg` against it before the full render. For channel intros also make the branding kit (section 8: logo wide + square, thumbnail).
4. `bash <skill>/scripts/make_video.sh $PROJECTS/<name> --sheet-only`, read `review/all.jpg` and 3-4 full frames, fix, then
   run without `--sheet-only`. Report the MP4 path, duration, audio level, honest limits. Offer one round of changes.

## Seamless loop
**Style suggestion (every topic, owner rule 2026-11-30):** when the owner gives a topic without naming a style, compare ALL available styles before planning: the native styles in `animated-video-skill/SKILL.md` and every library look in `references/STYLE_INDEX.md` (read the whole list). Suggest the ONE best style with a one-line reason tied to the topic, plus two alternatives (one line each), then wait for the choice. Judge by what the topic needs to show (bodies, places, data, maps, objects, mood) and the audience, not by habit or by which family is easier: native styles win only a true tie. Do not offer styles marked "needs image generator" unless the owner asks for one. Say if the pick is a library style that has not been built on this PC yet, or if no style fits well. If the owner names a style, use it (mention a clearly better fit in one line at most). "Just go" or "you pick" = take the best one, say which and why, and continue.

**5-second hook (every new video, owner rule 2026-11-30): read `references/HOOK.md` BEFORE writing the script.** The strongest picture is on screen from frame 0; line 0 grabs (10 words or fewer, no filler opener); by 5 s a tease promises a specific payoff, delivered in the second half. Set `"hook": {"tease": "...", "payoff": "..."}` in script.json, show three hook options on the plan screen, and report the `hook` lines of `renders/QA.txt`. Never invent claims or promise retention.

**Retention, comments and publishing (every new video, owner rule 2026-12-01): read `references/ENGAGEMENT.md` BEFORE writing the script.** 30-45 s, never above 45 s; **tell it as a story with a practical example, at least two sourced shocking facts and a new hook at least every 12 s (`references/STORY.md`)**; a first real reveal by 8 s with no setup block; the second-to-last line is a question the viewer can answer in a few words, then a bridge that reacts to the answer and runs straight into line 0 (question, bridge and line 0 sound like one passage; no stock "Now ask yourself:"); a title with no hashtags, 2-3 accurate hashtags and a pinned comment. It wins over any other length in a style file.

**Detail, clarity and punch (every new video in every style, owner rule 2026-12-02): read `references/DETAIL.md` BEFORE building shots.** Complete subjects (people have five-finger hands, eyes, ears, feet; props are recognisable), crisp contrasty frames with real blacks and distinct colours (no haze, no beige-on-beige), a detailed hero, a dressed world, background life and one rewarding detail per shot. `scripts/detail_check.py` (run by `qa.py`) warns on hazy, dull or soft frames; look at full-size close-ups yourself.

**Seamless loop (every new video): read `references/LOOPING.md` BEFORE writing the script.** The last line is unfinished and line 0 completes it (no full stop, sign-off or request to like or follow; the one ending question comes just before it); the last shot returns to the opening image; the first shot has no flash or fade; `"loop": true` is the default. The plan screen shows the seam sentence (last line + first line).

**Sound effects (native and library films): one step takes them from a `real-sound` design in the project, else the `real-sfx` library, else `earshot` (computed, not recordings), else the built-in effects (`references/REAL_SFX.md`). Report the `sound effects:` line the build prints.**

**99 more looks exist in the skill's `library/` (`references/LIBRARY_STYLES.md`): check there before building a new style.**

**Before the plan read `references/DIRECTING.md`; after the render read `renders/QA.txt` (loudness is mastered to -14 LUFS).**

## Delivery folder
Final files go to `C:\Varun\Claude\Animated Video Skill\output\<date>-<video-name>` (`<date>` = DDMonYYYY, e.g. `29Nov2026`, of the first export, saved in the project's `.created` file so later exports reuse the folder) with only two subfolders, `video` and `thumbnails` (`scripts/export.sh <project>`, run automatically by `make_video.sh`). **After replacing thumbnails or making posters, run `export.sh` again.** If you render by hand without `make_video.sh`, run it too. Report these delivery paths to the user. Working files stay in `$PROJECTS/<video-name>/`. **Where working files go (owner rule):** `$PROJECTS` = `%LOCALAPPDATA%\Temp\animated-video-skill` (in Git Bash: `source "$SKILL/scripts/projects.sh"` sets it). NEVER save, change or delete anything in `C:\Users\varun\animated-video-skill` (`~/animated-video-skill`): reading old projects there is fine; to re-edit one, copy it to `$PROJECTS/<name>` and work on the copy (the scripts refuse the old folder). Temp can be cleaned by Windows, so export every finished video and say that working files are temporary.

## Making a new style
Every new style INHERITS `references/UNIVERSAL_STANDARDS.md` (platform file for Reels + Shorts, far camera, watermark, 5 centred 9:16 thumbnails, offline music library of ~30 tracks based on current trends): playbook sections 3b and 3c, and `scripts/lint_style.sh <style>` must pass before you report.
Follow `NEW_STYLE_PLAYBOOK.md` exactly; finish with `bash <skill>/scripts/install_skill.sh` so the new style is installed.

## Never
Reinstall Node/ffmpeg/Python (already installed, use `source scripts/winpath.sh`), copy another creator's script/shots, upload anywhere
without being asked, show a frame you haven't looked at.
