# MUSIC

**Music is automatic** (owner rule 2026-11-29): every video gets the track that fits its TYPE, chosen by `scripts/pick_music.py` (every `mix.py` runs it). Keep `"music": "auto"`, set `"video_type"` in script.json to the right one (`mystery horror survival space history tech money mind body nature travel gaming speed comedy inspiring science`; without it the type is guessed from the words), and on the plan screen name the type and the pick + 2 alternates (`scripts/py scripts/pick_music.py <project> --fresh`). A track id, a file, a built-in bed, `"score"` or `"none"` only when the owner asks.
The picker uses both offline libraries below (the VarunStyle2 style gets the game-flavoured one, all others the general one); `--types` lists the tracks per type. Edit its `TYPES` table to change what a type sounds like.
Library films use the picked track too (`"music": "score"` keeps their synthesized score; a real-sound design with its own music still wins).

## The built-in beds (set `"music"` in script.json; all procedural, no files, no licences)

| value | feel | BPM | key | use for |
|---|---|---|---|---|
| `pulse` (VarunStyle1 default) | modern soft kick, glassy pad, plucked arpeggio | 104 | Am-F-C-G | nature / science explainers |
| `cinematic` | TED-style inspire: felt piano arpeggios, slow strings, timpani, builds over the video | 96 | C-G-Am-F | sophisticated intros, big-idea explainers (owner chose it as the new default 2026-11-17) |
| `dance` | feel-good future house: sidechained kick, off-beat stabs, shimmering plucks | 124 | Am-G-F-G | channel intros, big reveals, hype |
| `hype` | trap: 808 glide, hat rolls, big clap, glittering bell melody | 140 | A minor | listicles, fast facts, "you will not believe" |
| `synthwave` | retro: pumping saw bass, gated pad, arpeggio lead, big clap | 112 | Am-F-C-G | tech / AI / space / mystery-cool |
| `lofi` | swung dusty drums, warm e-piano 7th chords, vinyl crackle | 82 | Am7-Fmaj7-Cmaj7-G | focus, study, calm explainers |
| `bounce` | light comedy oom-pah, staccato pluck | 118 | major | funny stories |
| `bed` | soft pad + arpeggio (Inside Out default) | 100 | I-vi-IV-V | gentle explainers |
| `tension` | low drone, slow minor pulse | 84 | minor | mysteries |
| `none` / `audio/x.mp3` | silence / your own royalty-free file | | | |

- All beds sit at about -18 dB (clearly audible) under the voice and duck 35% while it speaks (same mix for every bed, so switching is safe). If versions sound the same, the music is too quiet: check this level in `mix.py`, and compare with `renders/music_previews/<bed>.mp3` (bed alone).
- Code: `styles/*/example/tools/mix.py` (`music_*` functions + the `MUSIC` registry near the bottom). To add a bed: write `music_x()`
  returning a mono array of length `N` (use `_put`, `_kick`, `_clap`, `_hat`, `_bell`, `_saw`, `_side`, `_finish`), add it to `MUSIC`.
- Quick A/B without re-rendering the video: render once, then for each bed set `"music"` in script.json, run
  `python tools/mix.py .`, copy `data/mix.wav` to `mix_<bed>.wav`, and mux:
  `ffmpeg -i renders/x.mp4 -i data/mix_<bed>.wav -map 0:v -map 1:a -c:v copy -shortest renders/x_<bed>.mp4` (after `source scripts/winpath.sh`).
- Running mix.py by hand needs the project dir argument (`.`) and ffmpeg on PATH; music-only check: temporarily move `data/narration.wav`.
- Make previews of every bed alone (so the owner can pick by ear): move `data/narration.wav` away, run `python tools/mix.py .` per bed, `ffmpeg -t 14 -af loudnorm=I=-16 x.mp3`, move narration back.
- Muxing pitfall: never write the output onto the input file (the dance version once stayed unchanged). Mux from a video-only base: `ffmpeg -i x.mp4 -an -c:v copy data/_base.mp4`.

## VarunStyle1 offline track LIBRARY (30 tracks, owner request 2026-11-17)
Pre-rendered mp3s in `styles/varun-style-1/music/tracks/` + `catalog.json` (title, genre, bpm, energy 1-5, mood, topic keywords, best_for). Made once by `music/engine.py` + `music/build_library.py` (numpy only, no samples, no AI, no network, no licences, ~34 MB, 72 s each, loudness-matched at -16 LUFS). **Making a video only reads an mp3: zero tokens, zero synthesis.**
- Use: `"music": "auto"` (see the top of this file) or `"music": "<id>"`. The old procedural beds (`pulse`, `cinematic`, `dance`...) still work.
- The picker above replaces the earlier per-style "auto" rules and overrides.
- Level: mix.py normalises every library track to the same loudness (about -30 dBFS RMS before the -18 dB bed level), then ducks 35% under the voice, so any track can be swapped without re-levelling.
- Genres were chosen from 2026 short-form trends (lo-fi, hyperpop, drill, phonk, ambient electronic, reggaeton/Latin pop, pop, short loopable cues, risers/drops; trend sources are blogs, directional only). Refresh the trend list and rebuild when the owner asks.
- Add or change a track: edit/add a `track(...)` spec in `music/build_library.py`, run `<venv python> build_library.py <id>` (about 15 s per track; no ids = all), commit the new mp3 + catalog. Spec fields: bpm, key (MIDI), prog [(semitone offset, chord type)], drums patterns (16 steps, x/X/g), bass/chords/lead style + pattern, pad, sc (sidechain), swing, fx (riser, crash, tick, hit, vinyl, rain, hum), enter (bar each layer starts), lp, drive.
- QA done: all 30 render at 72 s, no silence/clipping problems, distinct spectral centroids (378-2843 Hz). NOT verified by ear (the assistant cannot listen): the owner should audition and report any track to rework.

| id | track | BPM | energy | best for |
|---|---|---|---|---|
| `phonk-drift` | Phonk Drift (phonk) | 130 | 5 | dark facts, villains, speed, power, "nobody tells you this" |
| `drill-ice` | Ice Drill (drill) | 142 | 4 | serious fast facts, money, news-style, street smart |
| `hyperpop-glitter` | Hyperpop Glitter (hyperpop) | 160 | 5 | internet culture, memes, AI weirdness, chaotic fun facts |
| `future-bass-lift` | Future Bass Lift (future bass) | 140 | 5 | big reveals, achievements, space, "this changes everything" |
| `tropical-sunset` | Tropical Sunset (tropical house) | 100 | 3 | travel, geography, nature, summer, light-hearted explainers |
| `deep-house-night` | Deep House Night (deep house) | 122 | 4 | tech, science, design, sleek urban explainers |
| `garage-2step` | Garage 2-Step (UK garage) | 132 | 4 | culture, lifestyle, city and society topics |
| `dnb-rush` | Drum & Bass Rush (drum and bass) | 172 | 5 | speed, sports, physics, energy, "in 30 seconds" |
| `electro-pop-sparkle` | Electro-Pop Sparkle (electro pop) | 112 | 4 | safe all-rounder: friendly explainers and channel intros |
| `lofi-rain` | Lofi Rain (lofi hip-hop) | 76 | 2 | psychology, memory, learning, calm explainers |
| `chillhop-jazz` | Chillhop Jazz Cafe (jazz hop) | 88 | 2 | history, books, art, philosophy, biography |
| `boom-bap-classic` | Boom Bap Classic (boom bap) | 92 | 3 | history, biographies, rise-and-fall stories, economics |
| `afrobeats-glow` | Afrobeats Glow (afrobeats) | 108 | 4 | world cultures, food, celebration, dance, joyful stories |
| `reggaeton-heat` | Reggaeton Heat (reggaeton) | 96 | 4 | trending topics, people, fashion, party energy |
| `latin-guitar-pop` | Latin Guitar Pop (latin pop) | 100 | 3 | world cultures, food, art, love and tradition stories |
| `chiptune-quest` | Chiptune Quest (8-bit) | 140 | 4 | gaming, retro tech, coding, puzzles, tutorials |
| `vaporwave-mall` | Vaporwave Mall (vaporwave) | 70 | 2 | nostalgia, retro internet, design history, dreamy content |
| `trailer-epic` | Epic Trailer (cinematic trailer) | 90 | 5 | wars, empires, disasters, big history, "the biggest ever" |
| `piano-heart` | Piano Heart (emotional piano) | 72 | 2 | human stories, health, inspiration, emotional explainers |
| `space-ambient` | Space Ambient (ambient) | 60 | 1 | space, deep ocean, physics, wonder, slow documentary tone |
| `mystery-noir` | Mystery Noir (noir) | 84 | 3 | mysteries, unsolved cases, true crime, secrets |
| `horror-drone` | Horror Drone (dark ambient) | 60 | 3 | creepy facts, horror, deep sea, dark science |
| `suspense-clock` | Suspense Clock (thriller) | 100 | 4 | countdowns, survival, "what if" disasters, thrillers |
| `corporate-rise` | Corporate Rise (uplifting corporate) | 112 | 3 | business, productivity, self-improvement, careers |
| `ukulele-sunny` | Ukulele Sunshine (acoustic pop) | 104 | 2 | kids, animals, comedy, light fun facts |
| `funk-groove` | Funk Groove (funk) | 105 | 4 | comedy, quirky facts, retro culture, personality |
| `disco-strut` | Disco Strut (disco) | 118 | 4 | celebrations, music history, fashion, glam topics |
| `cyber-industrial` | Cyber Industrial (industrial synth) | 128 | 5 | AI risks, cybersecurity, robots, dystopian tech |
| `orchestral-adventure` | Orchestral Adventure (adventure orchestral) | 112 | 4 | exploration, nature documentaries, geography, discovery |
| `wobble-drop` | Wobble Drop (dubstep) | 140 | 5 | shocking facts, extremes, gaming, "biggest ever" |

## VarunStyle2-3DGame offline track LIBRARY (30 game-flavoured tracks, 2026-11-18)
Pre-rendered mp3s in `styles/varun-style-2-3d-game/music/tracks/` + `catalog.json`, made once by that folder's `engine.py` + `build_library.py` (numpy only, no samples, no AI, no network, 72 s each, -16 LUFS). Genre mix follows short-form guidance (high-energy beats for action and comedy, steady moderate beds under voice-over, mood-led cinematic and lo-fi cues) with a game-soundtrack flavour; none of the ids repeat VarunStyle1's set. **Not auditioned by ear; QA only checked duration, loudness (-15 to -19 dB mean) and silence.** `"music": "auto"` picks by topic keywords; a track id forces one (the T. rex example uses `chase-sequence`).

| id | title (genre) | bpm | energy | best for |
|---|---|---|---|---|
| `boss-fight` | Boss Fight (orchestral rock) | 150 | 5 | giant creatures, battles, "what if" threats |
| `chase-sequence` | Chase Sequence (driving electro) | 156 | 5 | chases, speed, cars, escapes |
| `arcade-rush` | Arcade Rush (chiptune) | 168 | 5 | games, challenges, scoreboards, speedruns |
| `heist-groove` | Heist Groove (jazz-funk) | 112 | 4 | plans, heists, clever tricks, team missions |
| `monster-stomp` | Monster Stomp (trap metal) | 140 | 5 | size, weight, strength comparisons |
| `slapstick-sprint` | Slapstick Sprint (quirky comedy) | 128 | 4 | comedy, fails, silly scenarios |
| `trap-hustle` | Trap Hustle (trap) | 140 | 4 | money, luxury, status, city life |
| `electro-swing-spy` | Electro Swing Spy (electro swing) | 124 | 4 | spies, sneaky stories, detective explainers |
| `big-room-drop` | Big Room Drop (big room edm) | 128 | 5 | big reveals, victories, party scenes |
| `combat-drums` | Combat Drums (percussive action) | 132 | 5 | hunts, survival, prehistoric, battle |
| `open-world-cruise` | Open World Cruise (synth pop) | 108 | 3 | travel, cities, geography, open-world feel |
| `resort-bounce` | Resort Bounce (tropical pop) | 102 | 3 | pools, holidays, summer, hotels |
| `city-pulse` | City Pulse (deep tech) | 124 | 3 | cities, buildings, infrastructure |
| `science-quest` | Science Quest (bright synth) | 116 | 3 | science explainers, how-it-works |
| `stealth-synth` | Stealth Synth (dark synth) | 96 | 3 | sneaking, secrets, tense planning |
| `skate-punk-pop` | Skate Pop (pop punk) | 150 | 4 | stunts, sports, youthful energy |
| `racing-synthwave` | Neon Racer (synthwave) | 118 | 4 | cars, nights, retro speed |
| `wildlife-trek` | Wildlife Trek (world adventure) | 100 | 3 | animals, nature, prehistory |
| `lofi-lobby` | Lo-Fi Lobby (lofi hip-hop) | 82 | 2 | calm explainers, relaxed topics |
| `future-funk-lounge` | Future Funk Lounge (future funk) | 114 | 3 | lifestyle, fashion, fun culture |
| `drift-phonk` | Drift Phonk (phonk) | 132 | 5 | cars, tough stories, dark fast facts |
| `hero-trailer` | Hero Trailer (cinematic trailer) | 92 | 5 | huge scale stories, extinction, epic reveals |
| `wonder-strings` | Wonder Strings (cinematic strings) | 70 | 2 | wonder, nature, slow documentary tone |
| `countdown-tension` | Countdown Tension (thriller) | 104 | 4 | what-if disasters, survival, deadlines |
| `victory-fanfare` | Victory Fanfare (uplifting pop) | 120 | 4 | wins, achievements, positive endings |
| `night-drive-mellow` | Night Drive Mellow (chill synth) | 84 | 2 | reflective stories, night city topics |
| `cyber-grid` | Cyber Grid (electro) | 126 | 4 | AI, tech, future, hacking |
| `reggae-island` | Island Skank (reggae pop) | 92 | 3 | beach, islands, easygoing stories |
| `pixel-parade` | Pixel Parade (8-bit pop) | 124 | 3 | playful beginner explainers, retro tech |
| `sunset-strut` | Sunset Strut (disco house) | 120 | 4 | celebrations, glam, golden-hour topics |
