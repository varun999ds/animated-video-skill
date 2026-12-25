# Sound: `real-sound`, `real-sfx`, `earshot` (owner requests 2026-11-28)

One step, `scripts/real_sfx.py <project>`, connects the three sound skills to every video: native styles
(`make_video.sh` runs it before `tools/mix.py`) and library films (the template `build.sh` runs it before `mix.py`).
Their sounds replace the built-in synthesized effects. Voice and the seamless loop are unchanged. The three skills are
only run, never changed, and all stay installed in `~/.claude/skills/`.

| source | what the sounds are | needs |
|---|---|---|
| `real-sound` | licensed recordings placed by a design written for THIS film (optionally ambience and music) | `audio/sounddesign.json` in the project |
| `real-sfx` | recordings from the owner's library, picked and placed automatically | a library and its index |
| `earshot` | computed on request; many are new takes learned from public-domain recordings, none is a recorded file | the `earshot` command |

## Which one is used
| script.json "sfx" | result |
|---|---|
| `"auto"` (default) | real-sound if the project has a design, else real-sfx if it has a library, else earshot, else built-in |
| `"realsound"` / `"real"` / `"earshot"` | that source only (`"real"` = real-sfx, also with just its bundled interface sounds), else built-in |
| `"builtin"` | none |

The step prints one line, `sound effects: REAL-SOUND design / REAL / EARSHOT (computed) / built-in (reason)`, and never
stops a build. Report that line honestly: earshot sounds are not recordings, and a `WARN` about a design or licences
must be passed on. One source per film: cues it leaves silent keep their built-in sound.

## Cue types
Native: `data/cues.json`. Library: `events.json` (`whoosh pop sparkle pluckLow pluckHigh riser tick slide zip burst
ding fall`; `hush` only shapes the music). `KIND` (real-sfx) and `EAR` (earshot) in the script translate them; real-sfx
has no equivalent for the two musical plucks, earshot none for `gulp` and `inhale`.

## real-sound: a hand-made soundtrack (when the owner asks for premium or real-recording sound)
1. Run the step once (or `build.sh`): it writes `out/cues.json` in real-sound's format (its step 0). A hand-made
   `out/cues.json` is never overwritten; delete the generated one to refresh it after a timing change (it is rewritten).
2. Follow the `real-sound` skill: brief, sourcing (ASK before downloading anything), licence audit, then
   `audio/sounddesign.json`; rules match the cue `kind`s above. `slices` also need librosa (ask before installing).
3. Rebuild. Library films take its effects + ambience and, if the design has `music`, its music in place of the
   synthesized score (cut it so it loops; real-sound does not). Native styles take effects + ambience only.
4. Its mixer runs without mastering (the skill masters to -14 LUFS afterwards). Run its `audit.py` and `credits.py`,
   and put the credit lines in the project's `CREDITS` and the video description.

## earshot
- `EAR` names one design per cue type, its level and, for long sounds, a cut length (the cue's `dur` wins). Change a
  sound there: `earshot sounds --search WORD` lists designs. Up to 4 takes per type; same cues, same sounds.
- Its listening commands (`timeline`, `critique`, `realness`) need extra packages and model downloads that are NOT
  installed: ask first. Until then nobody and nothing has listened to the film.

## real-sfx: one-time setup (the owner adds sounds they have the rights to use)
    python "%USERPROFILE%\.claude\skills\real-sfx\scripts\setup.py" add-library main "D:\Sounds\SFX" --tier main --index
Free sources and licences: the real-sfx README. Folder names such as Whoosh, Hit, Pop, Bell help its role detection.
It voices a blank stand-in video that carries the narration, so its effects duck under the voice. For interface
moments it may choose its bundled UI sounds, which are synthesized.

## Files and older projects
`data/sfx_real.wav` (effects; the name is used for every source), `data/sfx_real.json` (tied to the cue file: if cues
change the track is ignored), `data/sfx_real_report.md` (which sound went where), `data/music_real.wav` (real-sound
music, library films). A project with an older mixer: native, copy `tools/mix.py` from the style's `example/`; library,
copy `mix.py` and `build.sh` from `templates/library-film/` (only if the film uses the template). A custom library mixer
needs both: call the step after the events export, and read the files above as the template `mix.py` does.

## QA
Read the report. Nobody has listened: say so, and name a few moments to check. To sound-design a finished MP4 by hand,
use the `real-sfx`, `earshot` or `real-sound` skill itself.
