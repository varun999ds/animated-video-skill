"""Builds the offline VarunStyle1 music library: 30 tracks -> tracks/<id>.mp3 (72 s, loudness-matched at -16 LUFS) + catalog.json.
  python build_library.py [id ...]      # no ids = all.   Needs numpy, scipy, ffmpeg.   Re-run any time to regenerate or to add new tracks (edit SPECS).
Videos never run this: tools/mix.py just reads tracks/<id>.mp3 (`"music": "<id>"` or `"music": "auto"` in script.json). Zero tokens, zero network."""
import json, subprocess, sys
from pathlib import Path
from multiprocessing import Pool
import numpy as np
from scipy.io import wavfile
import engine as E

HERE = Path(__file__).parent; (HERE / 'tracks').mkdir(exist_ok=True)
FOUR, OFF, BB = 'x...x...x...x...', '..x...x...x...x.', 'x.......x.x.....'
H8, H16 = 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx'
A = lambda *p: list(p)

# id: (title, genre, bpm, energy 1-5, mood, topics keywords (auto-pick), best_for, spec)
T = {}
def track(i, title, genre, energy, mood, topics, best, spec): T[i] = dict(title=title, genre=genre, bpm=spec['bpm'], energy=energy, mood=mood, topics=topics, best_for=best, spec=spec)

track('phonk-drift', 'Phonk Drift', 'phonk', 5, 'dark, aggressive, hypnotic', 'crime mystery dark car racing power villain danger secret underground ruthless empire',
      'dark facts, villains, speed, power, "nobody tells you this"',
      dict(bpm=130, key=48, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'maj')], drums=dict(k='x.....x...x.....', s='....x.......x...', h='x.x.x.xxx.x.x.xx', cb='x..x..x...x.x...'), kind=dict(k='dist', s='trap'),
           bass=dict(style='808', pat=['x.....x...x.....'], len=3), lead=dict(style='bell', pat=['0...1.2...3.1...'], oct=24), sc=0.0, lp=7500, drive=1.6, enter=dict(drums=1, lead=1)))
track('drill-ice', 'Ice Drill', 'drill', 4, 'cold, serious, tense', 'money street serious crime economy fast facts city news gang cold investigation',
      'serious fast facts, money, news-style, street smart',
      dict(bpm=142, key=50, prog=[(0, 'min'), (5, 'maj'), (3, 'maj'), (7, 'maj')], drums=dict(k='x.......x..x....', s='........x.......', h='x.xxx.x.xxx.x.xx', r='......x.......x.'), kind=dict(k='808', s='trap'),
           bass=dict(style='808', pat=['x.......x..x....', 'x.....x.....x...'], len=4), lead=dict(style='piano', pat=['0...2...1...3...'], oct=24, len=2), pad='pad', gain=dict(pad=0.5), lp=8000, enter=dict(lead=0, drums=1)))
track('hyperpop-glitter', 'Hyperpop Glitter', 'hyperpop', 5, 'chaotic, bright, playful', 'internet meme ai weird viral funny gen-z social media glitch fun crazy trend',
      'internet culture, memes, AI weirdness, chaotic fun facts',
      dict(bpm=160, key=60, prog=[(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')], drums=dict(k=FOUR, s='....x.......x..x', h=H16, o='..x...x...x...x.'), kind=dict(k='dist', s='snap'),
           bass=dict(style='saw', pat=['x.x.x.x.x.x.x.x.'], len=1.2), chords=dict(style='supersaw', pat=[OFF], len=1.2), lead=dict(style='square', pat=['0123210301232103'], oct=24, len=0.9), sc=0.5, lp=11000, drive=1.8, enter=dict(lead=1, drums=1)))
track('future-bass-lift', 'Future Bass Lift', 'future bass', 5, 'euphoric, soaring, emotional drop', 'space reveal achievement discovery future technology epic breakthrough record launch win',
      'big reveals, achievements, space, "this changes everything"',
      dict(bpm=140, key=51, prog=[(0, 'maj7'), (7, 'maj'), (9, 'min7'), (5, 'maj7')], drums=dict(k='x.......x.......', s='........x.......', h='x.x.x.x.x.x.x.xx', c='........x.......'), kind=dict(k='soft', s='boom'),
           bass=dict(style='reese', pat=['x.......x.....x.'], len=3), chords=dict(style='supersaw', pat=['x..x..x...x.x...'], len=2.2), lead=dict(style='fm', pat=['0.1.2.3.2.1.0...'], oct=24), sc=0.65, lp=10000, enter=dict(chords=0, drums=2, lead=2)))
track('tropical-sunset', 'Tropical Sunset', 'tropical house', 3, 'sunny, breezy, feel-good', 'travel geography summer nature beach island holiday ocean food paradise world',
      'travel, geography, nature, summer, light-hearted explainers',
      dict(bpm=100, key=53, prog=[(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')], drums=dict(k='x.......x.......', s='....x.......x...', c='....x.......x...', h='..x...x...x...x.', sh='x.x.x.x.x.x.x.x.'), kind=dict(k='soft'),
           bass=dict(style='sub', pat=['x.....x.x.......'], len=3), chords=dict(style='pluck', pat=['x..x..x.'.ljust(16, '.')], len=1.5), lead=dict(style='marimba', pat=['0.1.2.1.0.3.2.1.', '2.1.0.1.2.3.1.0.'], oct=24, len=2), sc=0.3, lp=9000, enter=dict(lead=1, drums=1)))
track('deep-house-night', 'Deep House Night', 'deep house', 4, 'sleek, nocturnal, sophisticated', 'technology city science night design future architecture engineering data sophisticated',
      'tech, science, design, sleek urban explainers',
      dict(bpm=122, key=45, prog=[(0, 'min7'), (5, 'min7'), (3, 'maj7'), (10, 'dom7')], drums=dict(k=FOUR, h=OFF, o='..x...x...x...x.', c='....x.......x...'), kind=dict(k='house'),
           bass=dict(style='pluck', pat=['.x..x..x.x..x..x'], len=1.6), chords=dict(style='rhodes', pat=[OFF], len=2.2), lead=dict(style='bell', pat=['0...2...1...3...'], oct=24), sc=0.5, lp=8500, enter=dict(drums=1, lead=3)))
track('garage-2step', 'Garage 2-Step', 'UK garage', 4, 'skippy, cool, urban', 'culture city lifestyle fashion trend music london street style people society',
      'culture, lifestyle, city and society topics',
      dict(bpm=132, key=47, swing=0.35, prog=[(0, 'min7'), (3, 'maj7'), (7, 'dom7'), (5, 'maj7')], drums=dict(k='x.....x...x.....', s='....x.......x...', h='x.xxx.xxx.xxx.xx', sh='.x...x...x...x..'), kind=dict(k='punch', s='snap'),
           bass=dict(style='sub', pat=['x.....x.x.....x.'], len=2), chords=dict(style='rhodes', pat=['..x....x..x.....'], len=2), lead=dict(style='pluck', pat=['0.1...2.3...1...'], oct=24), sc=0.25, lp=8800, enter=dict(lead=2)))
track('dnb-rush', 'Drum & Bass Rush', 'drum and bass', 5, 'fast, intense, adrenaline', 'speed race sports physics energy fast extreme action science power engine competition',
      'speed, sports, physics, energy, "in 30 seconds"',
      dict(bpm=172, key=45, prog=[(0, 'min'), (8, 'maj'), (3, 'maj'), (10, 'maj')], drums=dict(k='x.........x.....', s='....x.......x...', h='x.x.x.x.x.x.x.x.', o='......x.......x.'), kind=dict(k='dnb', s='dnb'),
           bass=dict(style='reese', pat=['x.....x...x.....'], len=5, long=1.4), pad='pad', gain=dict(pad=0.6), lead=dict(style='saw', pat=['0.1.2.1.0.1.2.3.'], oct=24, len=1), lp=9500, enter=dict(drums=1, lead=2)))
track('electro-pop-sparkle', 'Electro-Pop Sparkle', 'electro pop', 4, 'bright, friendly, catchy', 'general lifestyle friendly how things work everyday fun facts intro channel happy simple',
      'safe all-rounder: friendly explainers and channel intros',
      dict(bpm=112, key=55, prog=[(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')], drums=dict(k=FOUR, c='....x.......x...', h=OFF, sh='xxxxxxxxxxxxxxxx'), kind=dict(k='punch'),
           bass=dict(style='saw', pat=['x..x..x.x..x..x.'], len=1.4), chords=dict(style='pluck', pat=['x.x.x..xx.x.x...'], len=1.3), lead=dict(style='pluck', pat=['0.2.3.2.0.2.1.0.'], oct=24), sc=0.35, lp=10000, enter=dict(lead=1)))
track('lofi-rain', 'Lofi Rain', 'lofi hip-hop', 2, 'cozy, calm, reflective', 'study psychology memory focus calm sleep mind brain habit learning rain reading relax',
      'psychology, memory, learning, calm explainers',
      dict(bpm=76, key=57, swing=0.25, prog=[(0, 'min7'), (5, 'maj7'), (10, 'maj7'), (7, 'dom7')], drums=dict(k='x.....x...x.....', s='....x.......x...', h='x.x.x.x.x.x.x.x.'), kind=dict(k='soft', s='boom'),
           bass=dict(style='sub', pat=['x.......x.......'], len=4), chords=dict(style='rhodes', pat=['x..x..x...x.....'], len=3), lead=dict(style='bell', pat=['..0.....2.....1.'], oct=24, len=3), vinyl=True, rain=True, gain=dict(drums=0.8), lp=5500, drive=1.0, enter=dict(lead=3, drums=1)))
track('chillhop-jazz', 'Chillhop Jazz Cafe', 'jazz hop', 2, 'smooth, warm, intellectual', 'history culture books coffee philosophy art literature biography classic wisdom',
      'history, books, art, philosophy, biography',
      dict(bpm=88, key=50, swing=0.3, prog=[(0, 'min7'), (5, 'dom7'), (10, 'maj7'), (3, 'maj7')], drums=dict(k='x.......x.x.....', s='....x.......x...', h='x.x.x.x.x.x.x.x.', r='..........x.....'), kind=dict(k='soft', s='boom'),
           bass=dict(style='walk', pat=['']), chords=dict(style='rhodes', pat=['x.....x...x.....'], len=3), lead=dict(style='flute', pat=['0...2.1.....3...'], oct=24, len=3), vinyl=True, lp=6500, drive=1.0, enter=dict(lead=2)))
track('boom-bap-classic', 'Boom Bap Classic', 'boom bap', 3, 'gritty, confident, nostalgic', 'history biography street culture economics hip hop story legacy rise fall business classic',
      'history, biographies, rise-and-fall stories, economics',
      dict(bpm=92, key=52, swing=0.2, prog=[(0, 'min7'), (5, 'maj7'), (3, 'maj7'), (7, 'dom7')], drums=dict(k='x.....x...x.....', s='....x.......x..g', h='x.x.x.x.x.x.x.x.'), kind=dict(k='punch', s='boom'),
           bass=dict(style='upright', pat=['x.....x...x.....'], len=3), chords=dict(style='piano', pat=['x.....x.x.x.....'], len=2.5), lead=dict(style='bell', pat=['..0...1...2.....'], oct=24), vinyl=True, lp=6000, drive=1.2, enter=dict(chords=0, lead=2)))
track('afrobeats-glow', 'Afrobeats Glow', 'afrobeats', 4, 'joyful, danceable, warm', 'dance culture food travel joy africa celebration festival people music lifestyle party',
      'world cultures, food, celebration, dance, joyful stories',
      dict(bpm=108, key=56, prog=[(0, 'min7'), (5, 'maj7'), (7, 'min7'), (3, 'maj7')], drums=dict(k='x.....x...x.....', s='....x.......x...', h='x.xxx.xxx.xxx.xx', cg='..x..x..x..x..x.', pc='.x...x...x...x..'), kind=dict(k='soft', s='rim'),
           bass=dict(style='fm', pat=['x..x..x...x.x...'], len=2), chords=dict(style='guitar', pat=['x.x..x.xx.x..x..'], len=1.4), lead=dict(style='marimba', pat=['0..1.2..3..2.1..'], oct=24, len=2), sc=0.2, lp=9000, enter=dict(lead=2)))
track('reggaeton-heat', 'Reggaeton Heat', 'reggaeton', 4, 'sultry, rhythmic, confident', 'trending people fashion fun facts celebrity latin spanish dance party summer popular viral',
      'trending topics, people, fashion, party energy',
      dict(bpm=96, key=57, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'maj')], drums=dict(k='x...x...x...x...', s='...x..x....x..x.', h='x.x.x.x.x.x.x.x.', sh='xxxxxxxxxxxxxxxx'), kind=dict(k='punch', s='snap'),
           bass=dict(style='808', pat=['x.....x..x..x...'], len=2.6), chords=dict(style='pluck', pat=['x..x..x...x..x..'], len=1.3), lead=dict(style='fm', pat=['0..2..3.0..2.1..'], oct=24), lp=8500, enter=dict(lead=1)))
track('latin-guitar-pop', 'Latin Guitar Pop', 'latin pop', 3, 'warm, romantic, sunny', 'world cultures food spain mexico latin travel romance love art festival tradition',
      'world cultures, food, art, love and tradition stories',
      dict(bpm=100, key=52, prog=[(0, 'min'), (5, 'maj'), (7, 'maj'), (0, 'min')], drums=dict(k='x.......x.......', s='....x.......x...', h='x.x.x.x.x.x.x.x.', cg='..x...x...x...x.', sh='x.x.x.x.x.x.x.x.'), kind=dict(k='soft', s='rim'),
           bass=dict(style='upright', pat=['x.......x.....x.'], len=3), chords=dict(style='guitar', pat=['x..x..x.x..x..x.'], len=1.6), lead=dict(style='flute', pat=['0..1..2...3.2...'], oct=24, len=3), lp=8000, enter=dict(lead=2)))
track('chiptune-quest', 'Chiptune Quest', '8-bit', 4, 'playful, nostalgic, adventurous', 'gaming retro coding puzzle computer arcade pixel software hacker nintendo level',
      'gaming, retro tech, coding, puzzles, tutorials',
      dict(bpm=140, key=55, prog=[(0, 'maj'), (5, 'maj'), (7, 'maj'), (9, 'min')], drums=dict(k='x...x...x...x...', s='....x.......x...', h='x.x.x.x.x.x.x.x.'), kind=dict(k='punch', s='rim'),
           bass=dict(style='slap', pat=['x.x.x.x.x.x.x.x.'], len=1, oct=-24), chords=dict(style='square', pat=['x.x.x.x.x.x.x.x.'], len=0.9, oct=0), lead=dict(style='square', pat=['0123210301230123', '3210123023103210'], oct=24, len=0.9), lp=10000, enter=dict(lead=1, chords=1)))
track('vaporwave-mall', 'Vaporwave Mall', 'vaporwave', 2, 'dreamy, nostalgic, surreal', 'nostalgia retro internet design 80s 90s memory mall aesthetic dream old tech vhs',
      'nostalgia, retro internet, design history, dreamy content',
      dict(bpm=70, key=53, swing=0.1, prog=[(0, 'maj7'), (9, 'min7'), (2, 'min7'), (7, 'dom7')], drums=dict(k='x.......x.......', s='....x.......x...', h='x.x.x.x.x.x.x.x.'), kind=dict(k='soft', s='boom'),
           bass=dict(style='sub', pat=['x...x...x.......'], len=4), pad='vapor', chords=dict(style='rhodes', pat=['x.......x.......'], len=4), lead=dict(style='bell', pat=['0.......2...1...'], oct=24, len=4), lp=5000, drive=1.0, enter=dict(drums=2)))
track('trailer-epic', 'Epic Trailer', 'cinematic trailer', 5, 'monumental, dramatic, heroic', 'war empire history disaster space universe epic ancient battle extinction legend rise collapse',
      'wars, empires, disasters, big history, "the biggest ever"',
      dict(bpm=90, key=45, prog=[(0, 'min'), (8, 'maj'), (3, 'maj'), (10, 'maj')], bpc=1, drums=dict(k='x.......x.......', t='....x.......x.x.', s='........x.......'), kind=dict(k='dist', s='boom', tf=110),
           bass=dict(style='sub', pat=['X...............'], len=4, oct=-24), pad='strings', chords=dict(style='strings', pat=['x...............'], len=15, oct=0), lead=dict(style='choir', pat=['0...........2...'], oct=12, len=8), hit='braam', enter=dict(drums=2, lead=2, chords=0, bass=0), lp=9000, drive=1.3))
track('piano-heart', 'Piano Heart', 'emotional piano', 2, 'tender, hopeful, moving', 'human story health brain memory inspiration emotion love hope family journey growth healing life',
      'human stories, health, inspiration, emotional explainers',
      dict(bpm=72, key=48, prog=[(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')], drums={}, bass=dict(style='sub', pat=['x...............'], len=8), pad='strings', chords=dict(style='piano', pat=['x.x.x.x.x.x.x.x.'], len=3.5, oct=0), lead=dict(style='bell', pat=['0...2...3...2...'], oct=24, len=4), enter=dict(drums=99, lead=3), riser=False, crash=False, lp=7000, drive=1.0))
track('space-ambient', 'Space Ambient', 'ambient', 1, 'vast, calm, wondrous', 'space universe ocean physics cosmos planet stars deep sea astronomy quantum nature wonder time',
      'space, deep ocean, physics, wonder, slow documentary tone',
      dict(bpm=60, key=46, prog=[(0, 'min7'), (5, 'maj7'), (3, 'maj7'), (7, 'sus4')], bpc=2, drums={}, pad='pad', chords=dict(style='choir', pat=['x...............'], len=15, oct=0), bass=dict(style='sub', pat=['x...............'], len=15), lead=dict(style='bell', pat=['0.......2.......', '..1.......3.....'], oct=24, len=6), enter=dict(drums=99, lead=1, bass=1), riser=False, crash=False, lp=6500, drive=1.0))
track('mystery-noir', 'Mystery Noir', 'noir', 3, 'suspicious, smoky, intriguing', 'mystery unsolved secret detective true crime conspiracy hidden case investigation spy missing',
      'mysteries, unsolved cases, true crime, secrets',
      dict(bpm=84, key=50, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'dom7')], drums=dict(k='x.......x.......', h='x.x.x.x.x.x.x.x.', r='....x.......x...'), kind=dict(k='soft'),
           bass=dict(style='walk', pat=['']), pad='drone', chords=dict(style='rhodes', pat=['x...............'], len=6), lead=dict(style='bell', pat=['0...........1...', '....2...........'], oct=24, len=4), tick='slow', hum=True, enter=dict(drums=2, lead=2), lp=6000, drive=1.05))
track('horror-drone', 'Horror Drone', 'dark ambient', 3, 'creepy, uneasy, ominous', 'horror creepy scary dark deep sea abyss disturbing paranormal nightmare monster fear',
      'creepy facts, horror, deep sea, dark science',
      dict(bpm=60, key=40, prog=[(0, 'dim'), (1, 'min'), (6, 'dim'), (0, 'min')], bpc=2, drums=dict(k='x...............'), kind=dict(k='808'), bass=dict(style='sub', pat=['x...............'], len=15), pad='drone', chords=dict(style='choir', pat=['x...............'], len=15, oct=-12),
           lead=dict(style='bell', pat=['0...........1...', '..........3.....'], oct=36, len=5), hit='tom', hum=True, enter=dict(drums=2, lead=2), gain=dict(drums=0.7), lp=5500, drive=1.1))
track('suspense-clock', 'Suspense Clock', 'thriller', 4, 'tense, ticking, urgent', 'countdown thriller survival disaster what if danger emergency deadline time escape race clock',
      'countdowns, survival, "what if" disasters, thrillers',
      dict(bpm=100, key=47, prog=[(0, 'min'), (0, 'min'), (1, 'maj'), (0, 'min')], drums=dict(k='x.......x.......', t='............x.x.', r='x.x.x.x.x.x.x.x.'), kind=dict(k='dist'), bass=dict(style='pluck', pat=['x.x.x.x.x.x.x.x.'], len=1), chords=dict(style='pizz', pat=['x.x.x.x.x.x.x.x.'], len=0.8),
           lead=dict(style='strings', pat=['0...............', '2...............'], oct=12, len=15), tick='fast', hit='tom', enter=dict(drums=2, lead=1), lp=8000))
track('corporate-rise', 'Corporate Rise', 'uplifting corporate', 3, 'optimistic, driven, professional', 'business productivity startup money success career motivation self improvement habit growth work leadership',
      'business, productivity, self-improvement, careers',
      dict(bpm=112, key=55, prog=[(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')], drums=dict(k=FOUR, c='....x.......x...', h='x.x.x.x.x.x.x.x.'), kind=dict(k='soft'), bass=dict(style='pluck', pat=['x.....x.x.....x.'], len=1.6),
           chords=dict(style='piano', pat=['x..x..x.x..x..x.'], len=1.8), lead=dict(style='pluck', pat=['0.1.2.1.0.1.2.3.'], oct=24), pad='strings', gain=dict(pad=0.6), sc=0.2, lp=9500, enter=dict(lead=1, drums=1)))
track('ukulele-sunny', 'Ukulele Sunshine', 'acoustic pop', 2, 'cheerful, light, whimsical', 'kids comedy animals funny light cute happy cartoon fun facts friendly easy playful pets',
      'kids, animals, comedy, light fun facts',
      dict(bpm=104, key=53, prog=[(0, 'maj'), (5, 'maj'), (7, 'maj'), (0, 'maj')], drums=dict(k='x.......x.......', c='....x.......x...', sh='x.x.x.x.x.x.x.x.'), kind=dict(k='soft'), bass=dict(style='upright', pat=['x.......x.......'], len=3),
           chords=dict(style='ukulele', pat=['x.xx.xx.x.xx.xx.'], len=1.2, oct=0), lead=dict(style='flute', pat=['0..1.2..3.2.1...'], oct=24, len=2.5), lp=8500, drive=1.0, enter=dict(lead=2, drums=1)))
track('funk-groove', 'Funk Groove', 'funk', 4, 'groovy, cheeky, confident', 'comedy culture retro food 70s fun groove dance party personality quirky weird',
      'comedy, quirky facts, retro culture, personality',
      dict(bpm=105, key=52, swing=0.15, prog=[(0, 'dom7'), (0, 'dom7'), (5, 'dom7'), (0, 'dom7')], drums=dict(k='x.....x...x.x...', s='....x.......x..g', h='xxxxxxxxxxxxxxxx', c='....x.......x...'), kind=dict(k='punch', s='snap'),
           bass=dict(style='slap', pat=['x..x..x.x.x..x.o'], len=1.3), chords=dict(style='guitar', pat=['..x..x..x..x..x.'], len=0.7), lead=dict(style='organ', pat=['0.1.2.3.2.1.0.1.'], oct=24, len=1.5), lp=9000, enter=dict(lead=2)))
track('disco-strut', 'Disco Strut', 'disco', 4, 'glittering, joyful, confident', 'celebration history music fashion 70s party dance nightlife glamour festival hits',
      'celebrations, music history, fashion, glam topics',
      dict(bpm=118, key=53, prog=[(0, 'maj7'), (5, 'dom7'), (9, 'min7'), (7, 'dom7')], drums=dict(k=FOUR, h=OFF, o='..x...x...x...x.', c='....x.......x...'), kind=dict(k='house'), bass=dict(style='saw', pat=['x.o.x.o.x.o.x.o.'], len=1.3),
           chords=dict(style='strings', pat=['x..x..x...x..x..'], len=1.2), lead=dict(style='pluck', pat=['0.1.2.3.2.1.0.1.'], oct=24), sc=0.25, lp=9500, enter=dict(lead=2)))
track('cyber-industrial', 'Cyber Industrial', 'industrial synth', 5, 'cold, mechanical, dystopian', 'ai cybersecurity robot hacking dystopia machine surveillance cyberpunk data malware tech danger',
      'AI risks, cybersecurity, robots, dystopian tech',
      dict(bpm=128, key=43, prog=[(0, 'min'), (0, 'min'), (1, 'maj'), (0, 'min')], drums=dict(k=FOUR, s='....x.......x...', h=H16, r='..x...x...x...x.'), kind=dict(k='dist', s='trap'), bass=dict(style='reese', pat=['x.x.x.x.x.x.x.x.'], len=1.4),
           chords=dict(style='saw', pat=['x...............'], len=15, oct=12), lead=dict(style='square', pat=['0.1.0.2.0.1.0.3.'], oct=24, len=1), sc=0.3, lp=7500, drive=1.7, enter=dict(lead=2)))
track('orchestral-adventure', 'Orchestral Adventure', 'adventure orchestral', 4, 'sweeping, brave, curious', 'exploration nature adventure geography discovery history journey explorer wildlife documentary mountain ocean',
      'exploration, nature documentaries, geography, discovery',
      dict(bpm=112, key=50, prog=[(0, 'min'), (8, 'maj'), (3, 'maj'), (10, 'maj')], drums=dict(k='x.......x.......', t='....x.......x.x.', s='........x.......'), kind=dict(k='soft', s='boom', tf=120), bass=dict(style='sub', pat=['x...............'], len=6),
           chords=dict(style='strings', pat=['x.xx.xx.x.xx.xx.'], len=1.2), lead=dict(style='flute', pat=['0...1.2.3...2...'], oct=24, len=3), pad='strings', enter=dict(drums=2, lead=2), lp=9000, drive=1.1))
track('wobble-drop', 'Wobble Drop', 'dubstep', 5, 'heavy, shocking, explosive', 'extreme shocking gaming science power explosion record biggest strongest insane crazy danger battle',
      'shocking facts, extremes, gaming, "biggest ever"',
      dict(bpm=140, key=40, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'maj')], drums=dict(k='x.........x.....', s='................x.......', h='x.x.x.x.x.x.x.x.'), kind=dict(k='dist', s='boom'),
           bass=dict(style='wobble', pat=['x...............'], len=15, oct=-12), lead=dict(style='fm', pat=['0...1...2...3...'], oct=24, len=2), pad='pad', gain=dict(pad=0.5), sc=0.0, lp=9000, drive=1.5, enter=dict(drums=1, lead=2, bass=0)))


def build(i):
    sp = T[i]['spec']; x = E.render(sp, 72.0, i); w = HERE / 'tracks' / f'{i}.wav'; wavfile.write(w, E.SR, (x * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '44100', '-b:a', '128k', str(HERE / 'tracks' / f'{i}.mp3')], check=True); w.unlink()
    return i


if __name__ == '__main__':
    ids = sys.argv[1:] or list(T)
    with Pool(4) as p:
        for i in p.imap_unordered(build, ids): print('built', i, flush=True)
    cat = {i: {k: v for k, v in t.items() if k != 'spec'} for i, t in T.items()}
    (HERE / 'catalog.json').write_text(json.dumps(dict(about='VarunStyle1 offline library; use script.json "music": "<id>" or "auto". Genres chosen from 2026 short-form trends: lo-fi, hyperpop, drill, ambient, latin/reggaeton, pop, short loopable cues.', tracks=cat), indent=1))
    print('catalog.json:', len(cat), 'tracks')
