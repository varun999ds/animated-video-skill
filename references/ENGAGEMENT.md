# Retention, comments and publishing (binding for every new video, owner rule 2026-12-01)

Goal: more viewers reach the end, and some of them answer. Read with `HOOK.md` and `LOOPING.md`, before the script.
Where a style file, table or demo gives another length, this file wins. Old videos are not changed unless the owner asks.
The numbers are working targets taken from the owner's channel feedback, not guarantees: never promise views or retention.

## 1. Length: 45 s at most
- **Never above 45 s** (owner rule 2026-12-01). Usual range 30-45 s (about 90-125 words), which leaves room for the story,
  example and facts of `STORY.md`. No minimum: a topic that is finished sooner stays short; never pad.
- Every extra second must carry something new. Cut the weakest beats, and show the length and word count on the plan screen.
- Longer than 45 s only when the owner asks for that video: set `"target_seconds": <n>` in script.json (never above 59).
  A shorter length the owner names goes there too.

## 2. Pacing: no setup block
| by | what must have happened |
|---|---|
| 0-5 s | grab and tease (`HOOK.md`) |
| **8 s** | **first reveal**: a real answer or visible consequence, not background |
| every line | something new happens; a line lasts 4 s at most, and the picture changes every 1.5-2.5 s |
| last third | the payoff |

- No block of "how it works" before the first reveal. Explain a mechanism after it, in two lines at most, as an action
  on screen (the thing moves, breaks, changes), never as a diagram that waits while the voice explains.
- Delete every sentence the viewer could skip without losing the story: "to understand this", "first, let's", a second
  example of the same point.

## 3. The ending: a question, then a bridge back into line 0 (owner rule 2026-12-01)
The last three things the viewer hears, **the question, the bridge and line 0, must sound like one person still talking**.
- The **second-to-last line is a question the viewer can answer in a few words**: a choice, a guess, or a "would you".
  12 words or fewer, about this video's own example, with "you" or "or" in it.
- The **last line is the bridge**: 4-12 words that **react to the viewer's answer** and **run straight into line 0**
  (`LOOPING.md`). It is unfinished (comma or no punctuation), written for this video only, and uses a joining idea
  such as *because, before, in case, and, so, unless*.

| question | bridge | line 0 completes it |
|---|---|---|
| What would you warn your past self about? | Answer quickly, because they might already be wondering, | what if a window broke before you threw the ball? |
| Would your city survive, or would you move? | Decide fast, because it all starts if | all the ice on Earth melted today. |
| How long could you stay awake? | Think carefully, before you find out | what happens if you never sleep again? |

- **Banned: stock lead-ins** that restart the talk: "Now ask yourself:", "So ask yourself:", "Now picture it:",
  "Now imagine:", "Picture this:", or any line that would fit any video.
- **Test before the plan:** say the question, the bridge and line 0 aloud as one passage. If you can hear where the video
  restarts, rewrite the bridge (or line 0). Line 0 must still work alone for a new viewer.
- The picture joins too: the bridge shot already moves into the opening view, so the voice and the image arrive together.
- It replaces the quiet reflective ending ("so the next time you see a glacier, you might wonder").
- Never beg: no "like and subscribe", "follow for more", "comment YES", or promises in exchange for a reaction.

## 4. Title, hashtags, pinned comment
- **Title:** the curiosity question or claim in plain words, 60 characters or fewer, **no hashtags in it**, true to the video.
- **Hashtags:** 2-3, only ones that describe the video (usually `#science #facts #didyouknow`), in the description.
  Never unrelated tags (roblox, gaming, games, automobile, funny, kids, quiz, brainteaser) to borrow an audience.
- **Pinned comment:** the same question as the ending, for the owner to post and pin.
- Give all three in the delivery report. The owner posts them; nothing is uploaded or posted without asking.

## 5. script.json
```json
"engage": { "reveal": "WORDS THAT OPEN THE FIRST REVEAL", "question": "Would your city survive, or would you move?" },
"publish": { "title": "What if all the ice melted today?", "hashtags": ["#science", "#facts", "#didyouknow"],
             "pinned_comment": "Would your city survive, or would you move?" }
```
`reveal` and `question` are copied exactly from `lines`.

## 6. Plan screen
Show the length and word count, the first reveal and its expected time, the ending passage (question, bridge, line 0) written out as one, and the title + hashtags.

## 7. Check
`scripts/py scripts/hook_check.py <project>` prints these after the hook lines (`make_video.sh`, `review.sh` and `qa.py`
run it): length (45 s, or `target_seconds`), longest line, first reveal by 8 s, the ending question, the loop bridge, title and hashtags. It cannot judge whether the
pace is gripping or the question worth answering: read the script aloud and look at the frames. Fix warnings before the
full render, or say why one stays.
