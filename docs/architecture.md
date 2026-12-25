# Architecture

## Pipeline (`scripts/make_video.sh <project>`)
1. `voice.py` (Kokoro) then `words.py` (Whisper word timings); `--no-voice` uses `estimate.py`.
2. `hook_check.py`, then `node tools/capture.mjs check` and `cues`.
3. `real_sfx.py` (sound effects), then the project's `tools/mix.py` (music via `pick_music.py`).
4. Contact sheet `review/all.jpg`. `--sheet-only` stops here.
5. `capture.mjs video` (headless Chrome frames, ffmpeg), `make_thumbs.mjs`, `watermark.sh`, `master.sh` (-14 LUFS),
   `qa.py` (`renders/QA.txt`), `export.sh`.

A full render takes a few minutes, and a sheet-only run can exceed 10 minutes: run both in the background.

## A project
Copied from `styles/<slug>/example/`: `script.json` (lines, captions, hook, thumbs, sources), `src/shots.js` (one shot per
line, placed with `cut(i)` and `Wd('word', line)`), `src/core/` (engine and kit), `tools/`. 3D styles use three.js.

## Outside the repo
| path | what |
|---|---|
| `~/.claude/skills/animated-video-skill/` | installed copy (plus `library/.venv`) |
| `~/.claude/skills/create-video-style/` | from `references/create-video-style.SKILL.md` |
| `~/.animated-video-skill/venv` | Python venv, voice and Whisper models |
| `..\output\`, `..\brand\`, `..\archive\` | exported videos (override with `ANIMATED_VIDEO_OUTPUT`), channel art, reference files |

The output path `C:/Varun/Claude/Animated Video Skill/output` is hardcoded in `scripts/export.sh` and written in
`SKILL.md`, `references/CONTEXT.md`, `UNIVERSAL_STANDARDS.md` and `create-video-style.SKILL.md`: moving the output
means updating all of them, then running `install_skill.sh`.
