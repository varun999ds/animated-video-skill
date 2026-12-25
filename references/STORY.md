# Story and interest (binding for every new video, owner rule 2026-12-01)

Goal: the viewer always has a reason to hear the next line. Read before writing the script, with `HOOK.md`,
`ENGAGEMENT.md` and `LOOPING.md`. **Everything shocking must be true**: a surprise that is wrong loses the viewer for good.

## 1. The five ingredients (every video)
| ingredient | what it means | minimum |
|---|---|---|
| **Story** | someone in a situation, who wants or fears something, and what happens next. The topic is told THROUGH them | 1 thread, from the hook to the payoff |
| **Practical example** | the idea shown with something from daily life or a comparison the viewer can picture ("that is a 20-storey building") | 1, and every big number gets one |
| **Shocking facts** | true, sourced, surprising even to someone who knows the basics | 2 or more, spread out: one by 8 s, one past the middle |
| **Mini-hooks** | a line that opens the next question: "but that isn't the strange part" with a real stranger part after it | a new beat at least every 12 s |
| **Payoff** | the answer the hook promised, with the story's ending | 1, in the last third |

## 2. The story
- **A real story first**: a documented event, experiment or person that shows the topic (who, where, when). Verify it in a
  reliable source before using it; get names, dates and numbers right; if accounts differ, say "reportedly" or leave it out.
- **Or a clearly imagined one**: "you" or a made-up character in an everyday scene ("imagine your phone buzzes"). The words
  or the screen must make clear it is imagined. Never present an invented anecdote, quote or statistic as real.
- Real people: only public figures or documented historical cases, told respectfully; no private individuals.
- Come back to the story: open it in the hook or tease, move it on in the middle, close it at the payoff or the question.

## 3. Shape (30-45 s)
| time | beat |
|---|---|
| 0-5 s | hook: the most startling picture and line, then the tease (`HOOK.md`) |
| 5-8 s | first reveal: shocking fact 1, or the story's first turn |
| 8-20 s | the story and the practical example: what it looks like in real life |
| 20-32 s | mini-hook, escalation, shocking fact 2: bigger than the first |
| 32-40 s | payoff: the promised answer, closing the story |
| last 5 s | the question, then the bridge into line 0 |

Vary the shape between videos; keep the rhythm. Each beat must change the picture and raise the stakes or the curiosity.

## 4. Writing
- Talk like a friend telling something wild: short concrete words, "you", present tense, cause and effect
  ("so", "but", "which means").
- One idea per line. Put the surprising word at the end of its sentence.
- No empty bait: "you won't believe this", "wait for it" or "this is insane" with nothing behind it.
- Cut anything that is only information: if a line has no surprise, picture, consequence or story step, delete it.
- Drama never outruns the evidence: keep "could", "by one estimate", "in theory" where the source needs them. Health and
  safety topics: accurate, no gore, no dangerous challenges.

## 5. script.json
```json
"story": { "kind": "real", "example": "WORDS THAT OPEN THE PRACTICAL EXAMPLE",
           "facts": ["WORDS OPENING SHOCKING FACT 1", "WORDS OPENING SHOCKING FACT 2"],
           "beats": ["WORDS OPENING EACH MINI-HOOK OR NEW STORY TURN"] }
```
`kind` is `real` or `imagined`. Every phrase is copied exactly from `lines`; every fact has its source in `sources`.

## 6. Plan screen
Add: the story in one sentence (real with its source, or imagined), the practical example, the shocking facts each with
its source, and the beat map with expected times.

## 7. Check
`hook_check.py` prints `story`, `practical example`, `shocking facts` and `beat gaps` lines (also in `renders/QA.txt`).
It checks that the parts are present and spaced; it cannot judge whether they are interesting or true. Verify the facts
yourself and read the script aloud.
