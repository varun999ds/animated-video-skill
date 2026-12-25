# Directing a short (read before the plan screen)

How to make it good, not only correct. `UNIVERSAL_STANDARDS.md` and `LOOPING.md` are binding and win over anything here.
A video is judged in this order: **sound, rhythm, camera, directing**. Good-looking frames are the starting point.

## 1. Story
- **One subject, one goal, one turn.** Something wants or promises something, something changes, it ends differently.
- **Hook in the first 5 seconds** (`HOOK.md`, binding): an image and a grabbing line at once, then a tease with a payoff later. No logo or title card before something happens.
- **Draft three structures** (a journey, before/after, countdown, a list that turns, myth then truth) and pick one. The
  first idea for a topic is usually its cliché. The plan screen names the choice and the two others in a line each.
- **One native move**: a moment only this style's world can do (a dive into the x-ray body, a creature breaking the
  frame, paper folding into the next map). Put it at the emotional peak.
- **The ending echoes the opening** and leads back into it (`LOOPING.md`), after one easy question and a bridge that makes the replay sound like the next sentence.
- **Story first** (`STORY.md`, binding): someone, a real-life example, true surprises, a new hook at least every 12 s.
- **Tight and early** (`ENGAGEMENT.md`, binding): 45 s at most, no padding, a first reveal by 8 s, no setup block.
- **Cut the extras.** One gag readable at thumbnail size beats three that are not. A beat that needs explaining goes.

## 2. Rhythm
- Vary the pace: at least one clear acceleration and one breath (a held shot). Even speed throughout has failed.
- One action, one sound, one cut; do not cut on every beat. Leave time to see.
- A label or counter that just animated in stays at least `letters / 15 + 1.5` seconds. Fewer words, not faster cuts.
- Where the track has a clear beat, land cuts and big actions on it.

## 3. Camera
- Every shot has a reason: write framing and move in the shot list.
- At least four different moves (push, pull, pan, track, crane, orbit, zoom) and real changes of framing.
- One signature shot people remember: a long take, a scale reveal, a transition built from the world itself.
- Transitions belong to the medium and follow one grammar.
- The far-camera rule stands; at the peak the subject is still large enough to read on a phone, with a clear silhouette.

## 4. Performance
- Anticipation, action, follow-through on every meaningful move; characters change expression, they do not just slide.
- Ease between poses; never snap a pose with an `if`, except a deliberate one-frame comic pop.
- Held props sit between the hands; a rolling object turns by distance / radius.
- Check key actions as strips: `node tools/capture.mjs frames review/f "4.0,4.2,4.4,4.6"`.

## 5. Sound
- Every visible action has a sound that matches its material (a cue in `src/shots.js`).
- Three layers: ambience where the world has one, effects tied to actions, music ducked under the voice.
- A near-silence (thin the cues) just before the turn; the first sound after it is one of the important ones.
- At least one sound carries across a cut: the next scene's sound starts early, or the last one rings over.

## 6. Failures seen most
Subject too small or against the edge · too dark, or a colour on the same colour · captions over the subject · a gag too
fast to read · blank frames in transitions · an effect (zoom, spotlight, label) that stops tracking its subject when the
camera moves (use one world-to-screen function, never hand-typed screen coordinates) · random or time-of-day values
that make a frame render differently twice.

## 7. Facts, assets, rights
- Every claim has a source in `script.json` "sources". Use measured numbers; re-check anything time-sensitive.
- Third-party assets (fonts, samples, images, footage): only ones the owner may use (public domain, CC0, CC BY, OFL, or
  their own). Name each, with its licence, in "sources" and in the delivery message.
- References teach grammar only: no copied characters, designs, melodies, shots, logos or type designs.
- Maps and globes: draw no borders unless the video is about them. If borders are needed, say which map view they follow
  and check every map frame enlarged.

---
Adapted from `DIRECTOR.md` of Lemo-Opuscar by Lemomo (LemoLab), https://github.com/lemomo-ai/lemo-opuscar, docs under
CC BY-NC 4.0 (https://creativecommons.org/licenses/by-nc/4.0/) with permission to adapt for your own films. Changed:
shortened and fitted to vertical looping shorts. Keep this note; do not share or sell this file with the skill.
