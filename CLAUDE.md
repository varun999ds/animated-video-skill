# Animated Video Skill

A Claude skill that makes narrated vertical shorts (YouTube Shorts, TikTok, Reels) fully in code: script, free local
voice, word-synced captions, 2D/3D animation, sound, music, MP4. No AI video, no API keys. This repo is the source;
Claude Code runs the installed copy in `~/.claude/skills/animated-video-skill/`.

## Layout
| path | what |
|---|---|
| `SKILL.md` | the workflow Claude follows (intake, plan, build, QA, deliver) |
| `references/` | rules and notes; `CONTEXT.md` first for setup trouble and owner preferences |
| `styles/<slug>/` | 8 native styles: `STYLE.md`, `style-sheet.png`, `example/` (renders as-is) |
| `library/` | 99 extra looks (Lemo-Opuscar). Gitignored: never publish it |
| `scripts/` | the pipeline (`new_video.sh`, `make_video.sh`, `export.sh`, `install_skill.sh`, ...) |
| `templates/` | library-film template, thumbnail art |
| `SampleScreenshots/` | look references for the VarunStyle styles (local only: other creators' frames, gitignored) |
| `docs/` | architecture, decisions, video and channel log |

## Commands (Git Bash)
```bash
bash scripts/install_skill.sh          # after any change to the repo
bash scripts/setup.sh                  # prints "All set" (already done on the owner's PC)
bash scripts/selftest.sh               # prints "SELFTEST PASSED"
bash scripts/new_video.sh <slug> <name>
bash scripts/make_video.sh <project> --sheet-only   # check the contact sheet, then run without the flag
```
`<slug>`: `deep-dive`, `night-file`, `inside-out`, `stick-story`, `paper-atlas`, `tall-tale`, `varun-style-1`,
`varun-style-2-3d-game` ("Deep Dive 3D" does not resolve; use the slug).

## Where things go
- Working projects: `%LOCALAPPDATA%\Temp\animated-video-skill\<name>` (temporary, Windows has emptied them before).
- Finished videos: `..\output\<DDMonYYYY>-<name>\{video,thumbnails}` (beside this repo), by `export.sh`.
- Channel: **Ved Labs**. Brand rules and art: [`..\brand\BRAND.md`](../brand/BRAND.md). The skill's copy of the logos is
  `templates/brand/` (made by `..\brand\kit\render.sh`).

## Rules
- Never save, change or delete anything in `~/animated-video-skill` (old projects, read only).
- Never overwrite an existing project folder.
- No style named: compare all styles, give one best pick and two alternatives, then wait.
- Plan screen ends with "Build it?". Videos are 30-45 s, never above 45.
- Verify facts and hedge when unsure. Upload only when asked and confirmed.
- One MP4 per video, no re-encoded copies. Thumbnails are 1080x1920 only.
- Full video rules live in `SKILL.md` and `references/`; don't copy them here.

## Status (2026-12-25)
- Remote: `github.com/varun999ds/animated-video-skill` (**public**), branch `main`.
- Moon video: unfinished, and its Temp files are gone (script kept in [docs/videos.md](docs/videos.md)).
- Open: episode one of the Ved contests awaits "Build it?"; Ved's voice not yet approved by ear.

## More
[docs/architecture.md](docs/architecture.md) · [docs/decisions.md](docs/decisions.md) · [docs/videos.md](docs/videos.md)
