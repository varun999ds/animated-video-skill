# The 5-second hook (binding for every new video, owner rule 2026-11-30)

The first 5 seconds decide whether a viewer stays. Open with a reason to watch NOW and a reason to watch to the END.
Read this before writing the script; plan it together with the loop seam (`LOOPING.md`).

## 1. The three beats
| time | what happens |
|---|---|
| frame 0 | The most striking picture of the subject is already on screen and moving. Large, readable with the sound off. No logo, title card, greeting, flash or fade. |
| 0-2.5 s | **Grab:** line 0, 10 words or fewer: a question or surprising claim, about "you" where it fits. Speech starts at once. |
| 2.5-5 s | **Tease:** one sentence that raises the stakes and promises a specific payoff without giving it away ("...and one of them may not fully come back"). The picture changes at least twice in these 5 seconds. |
| by 8 s | **First reveal** (`ENGAGEMENT.md`): a real answer or visible consequence, before any explanation |

The rest of the video keeps the promise with a story, an example and true surprises (`STORY.md`).

The **payoff** arrives in the second half, ideally in the last third. Between the tease and the payoff every beat adds
something new, so the promise stays alive.

## 2. Ways to grab (draft three, pick one)
- **Impossible-sounding true fact:** "Your bones start dissolving in space."
- **You in the situation:** "What if you never got out of bed again?"
- **Wrong belief:** "Your fingers don't wrinkle because they soak up water."
- **Countdown or stakes:** "You have ninety seconds. Here's what your body does."
- **Mystery object:** "This machine is still calling home after fifty years."

These are patterns, not lines to copy. Write an original hook for the topic.

## 3. Rules
- **True.** Every claim in the hook is supported by the sources, and the video delivers exactly what the tease promised.
  No fake danger, no "wait for it" with nothing at the end.
- No filler openers: "hey", "hi guys", "welcome", "today", "in this video", "so today", "have you ever wondered".
- The opening still completes the last line (loop). Line 0 must work alone for a new viewer.
- Captions show the hook words as they are spoken, with the strongest word in yellow.
- A sound effect or music hit lands on the first picture or the key word.

## 4. script.json
```json
"hook": { "tease": "one may not come back", "payoff": "bone can take far longer" }
```
`tease` = words from the narration that are fully spoken by 5.0 s. `payoff` = words from the narration, starting in the
second half, that deliver it. Copy both exactly from `lines`.

## 5. Plan screen
Show three hook options (grab + tease), the chosen one, and where the payoff lands.

## 6. Check
`scripts/py scripts/hook_check.py <project>` (needs `data/words.json`; `make_video.sh`, `review.sh` and `qa.py` run it).
It measures timing, length, filler openers and the tease/payoff places. It cannot judge whether the hook is catchy or
true, or whether the picture is strong: check the first 5 seconds of frames yourself. A good hook improves the chance a
viewer stays; it guarantees nothing, so never promise retention numbers.
