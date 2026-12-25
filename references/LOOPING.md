# Seamless loop (binding for every new video, owner rule 2026-11-28)

A viewer must not be able to tell where the video ends and starts again. Replays raise watch time.

## 1. Script rules
- **The last line is unfinished and line 0 completes it.** Read the last line and then the first line aloud: they must be one natural sentence.
  - last: "And that is exactly why you should ask" → first: "Why do your fingers crack when you pull them?"
  - last: "NASA is still working out how" → first: "this machine from 1977 got one light-day from Earth."
- Plan the seam FIRST: write line 0 (the hook), then write the ending so it leads into it. Line 0 must also work on its own for a new viewer.
- No final full stop, no sign-off, no "thanks for watching", no "follow for more", no wrap-up sentence such as "So now you know". The payoff comes before the last line.
- The second-to-last line is the one question to the viewer; the last line is a **bridge** that reacts to their answer and runs straight into line 0, for example "Would you stay, or leave?" / "Decide fast, because it all starts if" (`ENGAGEMENT.md` section 3). No stock lead-ins such as "Now ask yourself:".
- Keep every claim true when the two halves are joined.
- If line 0 starts mid-sentence, write its caption naturally; the voice reads each side separately, so end the last line on a word that sounds unfinished ("why", "how", "because", "and that's how").
- `script.json`: `"loop": true` is the default. `voice.py` prints `LOOP WARNING` if the last line ends with `.`, `?` or `!`: fix the script.
  `"loop": false` only if the owner asks for a normal ending.

## 2. Picture rules
- **The last shot returns to the opening image**: same world, same hero, a camera that is moving toward the first frame's position.
- **Frame 0 is clean**: no white flash, wipe or fade on the first shot (`if (o.at > 0)` around cut effects). It is the target of the loop.
- No end card, logo outro or "the end" banner. Overlays on the last shot should match, or be gone before, the opening frame.
- Counters and progress bars must not visibly reset in a way that gives the seam away.

## 3. What the pipeline does by itself (projects created from the current examples)
| part | loop behaviour |
|---|---|
| `src/main.js` | no fade to black; last 0.45 s (`LOOP_X`) dissolves into frame 0; captions stay on top |
| `scripts/voice.py`, `estimate.py` | lead 0.05 s, no outro, 0.12 s after the last line (`"loop_gap"`) |
| `tools/mix.py` | no music fade-out; the music overhang crossfades into the start (1 s); effects ringing past the end carry into the start |
| `tools/capture.mjs` | video and sound are cut to the same whole number of frames |

Older projects (their `main.js` has no `LOOP_X`) render exactly as before. To loop one, copy `src/main.js` and `tools/mix.py` from the style's `example/`, rewrite the ending and first-shot cut effects, then render.

## 4. QA before reporting
Compare the first and last frame, play the join (last 2 s + first 2 s) and read the seam sentence. Say honestly if the join was not listened to.
A dissolve hides a picture jump but does not replace matching shots; a track's own beat may not line up at the seam.
