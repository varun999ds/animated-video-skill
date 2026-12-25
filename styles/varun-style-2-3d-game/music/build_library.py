"""Builds the offline VarunStyle2-3DGame music library: 30 game-flavoured tracks -> tracks/<id>.mp3 (72 s, -16 LUFS) + catalog.json.
  python build_library.py [id ...]      # no ids = all.   Needs numpy, scipy, ffmpeg.   Edit SPECS below to add or change tracks.
Videos never run this: tools/mix.py reads tracks/<id>.mp3 (`"music": "<id>"` or `"auto"` in script.json). Zero tokens, zero network.
Genre choice: short-form feeds favour high-energy beats for action and comedy, moderate steady beds under explainers, and mood-led cinematic / lo-fi cues;
this set leans on game soundtracks (arcade, boss fight, racing, heist, open-world, stealth) so every track suits a 3D-game-look video. Not auditioned by ear."""
import json, subprocess, sys
from pathlib import Path
from multiprocessing import Pool
import numpy as np
from scipy.io import wavfile
import engine as E

HERE = Path(__file__).parent; (HERE / 'tracks').mkdir(exist_ok=True)
FOUR, OFF, H8, H16 = 'x...x...x...x...', '..x...x...x...x.', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx'
MAJ = [(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')]
MIN = [(0, 'min'), (8, 'maj'), (3, 'maj'), (10, 'maj')]
T = {}
def track(i, title, genre, energy, mood, topics, best, **spec): T[i] = dict(title=title, genre=genre, bpm=spec['bpm'], energy=energy, mood=mood, topics=topics, best_for=best, spec=spec)

# ---- high energy: action, chase, comedy, shock ----
track('boss-fight', 'Boss Fight', 'orchestral rock', 5, 'huge, dramatic, relentless', 'giant monster dinosaur battle boss danger fight attack predator beast what if epic threat',
      'giant creatures, battles, "what if" threats', bpm=150, key=40, prog=MIN, drums=dict(k='x..x..x...x.x...', s='....x.......x...', h=H16, t='..............xx'), kind=dict(k='dist', s='boom', tf=120),
      bass=dict(style='reese', pat=['x.x.x.x.x.x.x.x.'], len=1.4), pad='strings', chords=dict(style='strings', pat=['x...............'], len=15, oct=0), lead=dict(style='saw', pat=['0.1.2.1.0.1.2.3.'], oct=24, len=1), lp=9000, drive=1.5, enter=dict(lead=1))
track('chase-sequence', 'Chase Sequence', 'driving electro', 5, 'fast, urgent, adrenaline', 'chase car police speed escape race run pursuit highway getaway fast cops traffic',
      'chases, speed, cars, escapes', bpm=156, key=45, prog=MIN, drums=dict(k=FOUR, s='....x.......x...', h=H16, o='..x...x...x...x.'), kind=dict(k='dnb', s='trap'),
      bass=dict(style='saw', pat=['x.x.x.x.x.x.x.x.'], len=1.1), chords=dict(style='supersaw', pat=['x..x..x...x..x..'], len=1.2), lead=dict(style='square', pat=['0123210301232103'], oct=24, len=0.9), sc=0.4, lp=9500, drive=1.6, enter=dict(lead=1))
track('arcade-rush', 'Arcade Rush', 'chiptune', 5, 'bouncy, competitive, bright', 'game arcade score level win points retro pixel challenge high score race speedrun',
      'games, challenges, scoreboards, speedruns', bpm=168, key=57, prog=MAJ, drums=dict(k=FOUR, s='....x.......x...', h=H8), kind=dict(k='punch', s='rim'),
      bass=dict(style='slap', pat=['x.x.x.x.x.x.x.x.'], len=1, oct=-24), chords=dict(style='square', pat=['x.x.x.x.x.x.x.x.'], len=0.9, oct=0), lead=dict(style='square', pat=['0123210301230123', '3210123023103210'], oct=24, len=0.9), lp=10500, enter=dict(lead=1))
track('heist-groove', 'Heist Groove', 'jazz-funk', 4, 'sly, cool, confident', 'heist plan crew secret mission thief steal robbery trick clever spy team operation',
      'plans, heists, clever tricks, team missions', bpm=112, key=50, swing=0.12, prog=[(0, 'min7'), (5, 'dom7'), (0, 'min7'), (7, 'dom7')], drums=dict(k='x.....x...x.....', s='....x.......x..g', h=H16), kind=dict(k='punch', s='snap'),
      bass=dict(style='slap', pat=['x..x..x.x.x..x.o'], len=1.3), chords=dict(style='guitar', pat=['..x..x..x..x..x.'], len=0.7), lead=dict(style='organ', pat=['0.1.2.3.2.1.0.1.'], oct=24, len=1.5), lp=9000, enter=dict(lead=2))
track('monster-stomp', 'Monster Stomp', 'trap metal', 5, 'heavy, menacing, fun', 'giant creature stomp huge big size weight power dinosaur elephant strongest biggest monster mass',
      'size, weight, strength comparisons', bpm=140, key=38, prog=[(0, 'min'), (0, 'min'), (1, 'maj'), (0, 'min')], drums=dict(k='x.....x...x.....', s='........x.......', h='x.x.xxx.x.x.xxx.'), kind=dict(k='808', s='boom'),
      bass=dict(style='808', pat=['x.....x...x.....'], len=3), lead=dict(style='fm', pat=['0...1...2...3...'], oct=24, len=2), pad='pad', gain=dict(pad=0.5), lp=8500, drive=1.7, enter=dict(lead=2))
track('slapstick-sprint', 'Slapstick Sprint', 'quirky comedy', 4, 'silly, bouncy, mischievous', 'comedy funny silly prank fail accident cartoon weird awkward oops blunder humor',
      'comedy, fails, silly scenarios', bpm=128, key=55, prog=MAJ, drums=dict(k=FOUR, s='....x.......x...', h=H8), kind=dict(k='punch', s='rim'),
      bass=dict(style='pluck', pat=['x.x...x.x.x...x.'], len=1.2), chords=dict(style='pizz', pat=['x.x.x.x.x.x.x.x.'], len=0.8), lead=dict(style='marimba', pat=['0.2.3.2.0.2.1.0.'], oct=24, len=1.4), lp=9500, enter=dict(lead=1))
track('trap-hustle', 'Trap Hustle', 'trap', 4, 'swagger, modern, punchy', 'money rich luxury hotel resort expensive lifestyle status brand business city nightlife vip',
      'money, luxury, status, city life', bpm=140, key=49, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'maj')], drums=dict(k='x.....x...x.....', s='........x.......', h='x.x.x.xxx.x.x.xx'), kind=dict(k='808', s='trap'),
      bass=dict(style='808', pat=['x.....x...x.....'], len=3), lead=dict(style='bell', pat=['0...1.2...3.1...'], oct=24, len=2), lp=8000, drive=1.4, enter=dict(lead=1))
track('electro-swing-spy', 'Electro Swing Spy', 'electro swing', 4, 'stylish, playful, suspicious', 'spy agent mystery detective sneaky stealth secret investigation case clever undercover',
      'spies, sneaky stories, detective explainers', bpm=124, key=52, swing=0.3, prog=[(0, 'min'), (7, 'dom7'), (0, 'min'), (3, 'maj7')], drums=dict(k=FOUR, s='....x.......x...', h=OFF), kind=dict(k='soft', s='rim'),
      bass=dict(style='upright', pat=['x...x...x...x...'], len=2.6), chords=dict(style='piano', pat=['..x...x...x...x.'], len=1.4), lead=dict(style='flute', pat=['0.1.2.3.2.1.0...'], oct=24, len=1.6), lp=8800, enter=dict(lead=2))
track('big-room-drop', 'Big Room Drop', 'big room edm', 5, 'euphoric, massive, festival', 'celebration festival crowd party win victory reveal huge record stadium energy hype',
      'big reveals, victories, party scenes', bpm=128, key=53, prog=MAJ, drums=dict(k=FOUR, s='....x.......x...', h=OFF, c='....x.......x...'), kind=dict(k='house', s='snap'),
      bass=dict(style='saw', pat=['.x..x..x.x..x..x'], len=1.3), chords=dict(style='supersaw', pat=['x..x..x...x.x...'], len=1.8), lead=dict(style='supersaw', pat=['0.1.2.3.2.1.0.1.'], oct=24, len=1.3), sc=0.55, lp=10500, drive=1.4, enter=dict(lead=1))
track('combat-drums', 'Combat Drums', 'percussive action', 5, 'tribal, intense, heroic', 'war army survival hunt tribe fight strength prehistoric jungle predator wild hunt battle',
      'hunts, survival, prehistoric, battle', bpm=132, key=43, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'maj')], drums=dict(k='x...x...x..xx...', t='..x...x...x...x.', s='........x.......', pc='.x.x.x.x.x.x.x.x'), kind=dict(k='dist', s='boom', tf=110, pf=240),
      bass=dict(style='sub', pat=['x...x...x.x.....'], len=3), pad='strings', chords=dict(style='strings', pat=['x...............'], len=15), lead=dict(style='choir', pat=['0...........2...'], oct=12, len=8), hit='braam', lp=9000, enter=dict(lead=2))
# ---- mid energy: explainers under a voice ----
track('open-world-cruise', 'Open World Cruise', 'synth pop', 3, 'free, sunny, road-trip', 'travel explore city world open adventure drive map geography journey vacation tourism sun',
      'travel, cities, geography, open-world feel', bpm=108, key=53, prog=MAJ, drums=dict(k=FOUR, s='....x.......x...', h=OFF), kind=dict(k='soft', s='snap'),
      bass=dict(style='pluck', pat=['x..x..x.x..x..x.'], len=1.5), chords=dict(style='pluck', pat=['x.x.x..xx.x.x...'], len=1.3), lead=dict(style='pluck', pat=['0.2.3.2.0.2.1.0.'], oct=24), sc=0.3, lp=9500, enter=dict(lead=1))
track('resort-bounce', 'Resort Bounce', 'tropical pop', 3, 'sunny, relaxed, bright', 'hotel pool resort beach summer vacation holiday sun tropical relax palm travel water swim',
      'pools, holidays, summer, hotels', bpm=102, key=55, prog=MAJ, drums=dict(k='x.......x.......', s='....x.......x...', h='..x...x...x...x.', sh=H8), kind=dict(k='soft', s='rim'),
      bass=dict(style='sub', pat=['x.....x.x.......'], len=3), chords=dict(style='ukulele', pat=['x.xx.xx.x.xx.xx.'], len=1.2, oct=0), lead=dict(style='marimba', pat=['0.1.2.1.0.3.2.1.'], oct=24, len=2), lp=9000, enter=dict(lead=1))
track('city-pulse', 'City Pulse', 'deep tech', 3, 'urban, steady, modern', 'city skyscraper urban architecture street traffic engineering infrastructure planning design transport',
      'cities, buildings, infrastructure', bpm=124, key=46, prog=[(0, 'min7'), (5, 'min7'), (3, 'maj7'), (10, 'dom7')], drums=dict(k=FOUR, h=OFF, o='..x...x...x...x.'), kind=dict(k='house'),
      bass=dict(style='pluck', pat=['.x..x..x.x..x..x'], len=1.6), chords=dict(style='rhodes', pat=[OFF], len=2.2), lead=dict(style='bell', pat=['0...2...1...3...'], oct=24), sc=0.45, lp=8500, enter=dict(lead=3))
track('science-quest', 'Science Quest', 'bright synth', 3, 'curious, clever, optimistic', 'science how it works physics biology explainer experiment lab discovery facts learn curious research',
      'science explainers, how-it-works', bpm=116, key=57, prog=MAJ, drums=dict(k=FOUR, c='....x.......x...', h=H8), kind=dict(k='punch'),
      bass=dict(style='fm', pat=['x..x..x...x.x...'], len=2), chords=dict(style='pluck', pat=['x..x..x.x..x..x.'], len=1.4), lead=dict(style='bell', pat=['0.2.3.2.1.2.3.4.'.replace('4', '0')], oct=24, len=2), sc=0.3, lp=9500, enter=dict(lead=1))
track('stealth-synth', 'Stealth Synth', 'dark synth', 3, 'sneaky, tense, controlled', 'secret stealth sneak hidden mystery night plan infiltrate danger quiet cautious thriller',
      'sneaking, secrets, tense planning', bpm=96, key=43, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'dom7')], drums=dict(k='x.......x.......', h=H8, r='....x.......x...'), kind=dict(k='soft'),
      bass=dict(style='pluck', pat=['x.x.x.x.x.x.x.x.'], len=1), chords=dict(style='saw', pat=['x...............'], len=15, oct=12), pad='drone', lead=dict(style='bell', pat=['0...........1...', '....2...........'], oct=24, len=4), tick='slow', lp=7000, enter=dict(lead=2))
track('skate-punk-pop', 'Skate Pop', 'pop punk', 4, 'cheeky, fast, upbeat', 'youth skate sport extreme stunt tricks teen fun energy action outdoor adventure bike jump',
      'stunts, sports, youthful energy', bpm=150, key=52, prog=[(0, 'maj'), (5, 'maj'), (9, 'min'), (7, 'maj')], drums=dict(k='x...x...x...x...', s='....x.......x...', h=H8, c='x...............'), kind=dict(k='punch', s='snap'),
      bass=dict(style='saw', pat=['x.x.x.x.x.x.x.x.'], len=1.1), chords=dict(style='guitar', pat=['x.x.x.x.x.x.x.x.'], len=0.9), lead=dict(style='square', pat=['0.1.2.1.0.1.2.3.'], oct=24, len=1), lp=9500, drive=1.5, enter=dict(lead=1))
track('racing-synthwave', 'Neon Racer', 'synthwave', 4, 'neon, retro, speedy', 'racing neon retro 80s drive night car highway speed arcade synth retrowave cruising',
      'cars, nights, retro speed', bpm=118, key=45, prog=[(0, 'min'), (8, 'maj'), (3, 'maj'), (10, 'maj')], drums=dict(k=FOUR, s='....x.......x...', h=OFF), kind=dict(k='punch', s='boom'),
      bass=dict(style='saw', pat=['x.x.x.x.x.x.x.x.'], len=1.1), chords=dict(style='supersaw', pat=['x...............'], len=15), lead=dict(style='saw', pat=['0.1.2.3.2.1.0.1.'], oct=24, len=1.4), sc=0.3, lp=9500, enter=dict(lead=2))
track('wildlife-trek', 'Wildlife Trek', 'world adventure', 3, 'wide, curious, warm', 'animals wildlife nature safari jungle zoo prehistoric dinosaur fossil planet earth species evolution',
      'animals, nature, prehistory', bpm=100, key=50, prog=[(0, 'min'), (5, 'maj'), (3, 'maj'), (7, 'maj')], drums=dict(k='x.......x.......', t='....x.......x.x.', pc=H8), kind=dict(k='soft', tf=130, pf=300),
      bass=dict(style='sub', pat=['x...............'], len=6), pad='strings', chords=dict(style='marimba', pat=['x.xx.xx.x.xx.xx.'], len=1.2, oct=12), lead=dict(style='flute', pat=['0...1.2.3...2...'], oct=24, len=3), lp=8500, enter=dict(lead=2))
track('lofi-lobby', 'Lo-Fi Lobby', 'lofi hip-hop', 2, 'chilled, relaxed, cosy', 'calm study hotel relax chill lounge slow explain psychology memory sleep soft rain easy',
      'calm explainers, relaxed topics', bpm=82, key=57, swing=0.25, prog=[(0, 'min7'), (5, 'maj7'), (10, 'maj7'), (7, 'dom7')], drums=dict(k='x.....x...x.....', s='....x.......x...', h=H8), kind=dict(k='soft', s='boom'),
      bass=dict(style='sub', pat=['x.......x.......'], len=4), chords=dict(style='rhodes', pat=['x..x..x...x.....'], len=3), lead=dict(style='bell', pat=['..0.....2.....1.'], oct=24, len=3), vinyl=True, lp=5500, drive=1.0, enter=dict(lead=3))
track('future-funk-lounge', 'Future Funk Lounge', 'future funk', 3, 'glossy, groovy, happy', 'fashion style lifestyle shopping retro dance fun social culture trend glamour beauty vibe',
      'lifestyle, fashion, fun culture', bpm=114, key=53, swing=0.1, prog=[(0, 'maj7'), (5, 'dom7'), (9, 'min7'), (7, 'dom7')], drums=dict(k=FOUR, s='....x.......x...', h=OFF, c='....x.......x...'), kind=dict(k='house', s='snap'),
      bass=dict(style='slap', pat=['x.o.x.o.x.o.x.o.'], len=1.3), chords=dict(style='rhodes', pat=['x..x..x...x..x..'], len=1.2), lead=dict(style='pluck', pat=['0.1.2.3.2.1.0.1.'], oct=24), sc=0.3, lp=9500, enter=dict(lead=2))
track('drift-phonk', 'Drift Phonk', 'phonk', 5, 'gritty, aggressive, cool', 'drift car street racing underground fast tough dark gang tuning stunt crime night mafia',
      'cars, tough stories, dark fast facts', bpm=132, key=48, prog=[(0, 'min'), (0, 'min'), (8, 'maj'), (7, 'maj')], drums=dict(k='x.....x...x.....', s='....x.......x...', h='x.x.x.xxx.x.x.xx', cb='x..x..x...x.x...'), kind=dict(k='dist', s='trap'),
      bass=dict(style='808', pat=['x.....x...x.....'], len=3), lead=dict(style='bell', pat=['0...1.2...3.1...'], oct=24), lp=7500, drive=1.7, enter=dict(lead=1))
# ---- cinematic / mood ----
track('hero-trailer', 'Hero Trailer', 'cinematic trailer', 5, 'monumental, heroic, rising', 'epic history war empire space disaster legend hero extinction giant world biggest ancient',
      'huge scale stories, extinction, epic reveals', bpm=92, key=45, prog=MIN, bpc=1, drums=dict(k='x.......x.......', t='....x.......x.x.', s='........x.......'), kind=dict(k='dist', s='boom', tf=110),
      bass=dict(style='sub', pat=['X...............'], len=4, oct=-24), pad='strings', chords=dict(style='strings', pat=['x...............'], len=15, oct=0), lead=dict(style='choir', pat=['0...........2...'], oct=12, len=8), hit='braam', enter=dict(drums=2, lead=2), lp=9000, drive=1.3)
track('wonder-strings', 'Wonder Strings', 'cinematic strings', 2, 'awestruck, gentle, wide', 'space nature wonder ocean earth universe time life evolution beauty discovery planet sky',
      'wonder, nature, slow documentary tone', bpm=70, key=50, prog=[(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')], drums={}, bass=dict(style='sub', pat=['x...............'], len=8), pad='strings', chords=dict(style='piano', pat=['x.x.x.x.x.x.x.x.'], len=3.5, oct=0), lead=dict(style='bell', pat=['0...2...3...2...'], oct=24, len=4), enter=dict(drums=99, lead=3), riser=False, crash=False, lp=7000)
track('countdown-tension', 'Countdown Tension', 'thriller', 4, 'ticking, urgent, tight', 'countdown survival what if danger emergency deadline escape time race clock disaster threat',
      'what-if disasters, survival, deadlines', bpm=104, key=47, prog=[(0, 'min'), (0, 'min'), (1, 'maj'), (0, 'min')], drums=dict(k='x.......x.......', t='............x.x.', r=H8), kind=dict(k='dist'), bass=dict(style='pluck', pat=['x.x.x.x.x.x.x.x.'], len=1), chords=dict(style='pizz', pat=['x.x.x.x.x.x.x.x.'], len=0.8),
      lead=dict(style='strings', pat=['0...............', '2...............'], oct=12, len=15), tick='fast', hit='tom', enter=dict(drums=2, lead=1), lp=8000)
track('victory-fanfare', 'Victory Fanfare', 'uplifting pop', 4, 'triumphant, joyful, bright', 'success win achievement record victory growth improve motivation champion goal result happy ending',
      'wins, achievements, positive endings', bpm=120, key=55, prog=MAJ, drums=dict(k=FOUR, c='....x.......x...', h=H8), kind=dict(k='punch'),
      bass=dict(style='pluck', pat=['x.....x.x.....x.'], len=1.6), chords=dict(style='piano', pat=['x..x..x.x..x..x.'], len=1.8), lead=dict(style='pluck', pat=['0.1.2.1.0.1.2.3.'], oct=24), pad='strings', gain=dict(pad=0.6), sc=0.25, lp=9500, enter=dict(lead=1))
track('night-drive-mellow', 'Night Drive Mellow', 'chill synth', 2, 'dreamy, smooth, reflective', 'night drive dream nostalgia memory reflection story calm city lights romance past mellow',
      'reflective stories, night city topics', bpm=84, key=53, prog=[(0, 'maj7'), (9, 'min7'), (2, 'min7'), (7, 'dom7')], drums=dict(k='x.......x.......', s='....x.......x...', h=H8), kind=dict(k='soft', s='boom'),
      bass=dict(style='sub', pat=['x...x...x.......'], len=4), pad='vapor', chords=dict(style='rhodes', pat=['x.......x.......'], len=4), lead=dict(style='bell', pat=['0.......2...1...'], oct=24, len=4), lp=5500, drive=1.0, enter=dict(drums=2))
track('cyber-grid', 'Cyber Grid', 'electro', 4, 'cold, techy, driving', 'ai technology robot cyber data internet hacking machine future software engineering digital code',
      'AI, tech, future, hacking', bpm=126, key=43, prog=[(0, 'min'), (0, 'min'), (1, 'maj'), (0, 'min')], drums=dict(k=FOUR, s='....x.......x...', h=H16, r='..x...x...x...x.'), kind=dict(k='dist', s='trap'),
      bass=dict(style='reese', pat=['x.x.x.x.x.x.x.x.'], len=1.4), chords=dict(style='saw', pat=['x...............'], len=15, oct=12), lead=dict(style='square', pat=['0.1.0.2.0.1.0.3.'], oct=24, len=1), sc=0.3, lp=7500, drive=1.7, enter=dict(lead=2))
track('reggae-island', 'Island Skank', 'reggae pop', 3, 'laid-back, sunny, friendly', 'island beach caribbean laid back vacation friendly fun easy summer sea tourism holiday sunset',
      'beach, islands, easygoing stories', bpm=92, key=52, prog=[(0, 'maj'), (5, 'maj'), (7, 'maj'), (0, 'maj')], drums=dict(k='....x.......x...', s='....x.......x...', h=H8, sh=H8), kind=dict(k='soft', s='rim'),
      bass=dict(style='upright', pat=['x.....x...x.....'], len=3), chords=dict(style='guitar', pat=['..x...x...x...x.'], len=0.6), lead=dict(style='organ', pat=['0...1...2...1...'], oct=12, len=2), lp=8000, enter=dict(lead=2))
track('pixel-parade', 'Pixel Parade', '8-bit pop', 3, 'cheerful, nostalgic, playful', 'kids game retro cartoon cute fun easy learning puzzle coding pixel friendly simple light',
      'playful beginner explainers, retro tech', bpm=124, key=55, prog=MAJ, drums=dict(k='x.......x.......', s='....x.......x...', h=H8), kind=dict(k='punch', s='rim'),
      bass=dict(style='slap', pat=['x...x...x...x...'], len=1.2, oct=-24), chords=dict(style='square', pat=['x.x.x.x.x.x.x.x.'], len=0.9, oct=0), lead=dict(style='marimba', pat=['0.2.3.2.0.1.2.3.'], oct=24, len=1.4), lp=9500, enter=dict(lead=1))
track('sunset-strut', 'Sunset Strut', 'disco house', 4, 'glowing, confident, joyful', 'sunset golden evening dance music fashion celebration glam nightlife strut party city beach',
      'celebrations, glam, golden-hour topics', bpm=120, key=53, prog=[(0, 'maj7'), (5, 'dom7'), (9, 'min7'), (7, 'dom7')], drums=dict(k=FOUR, h=OFF, o='..x...x...x...x.', c='....x.......x...'), kind=dict(k='house'),
      bass=dict(style='saw', pat=['x.o.x.o.x.o.x.o.'], len=1.3), chords=dict(style='strings', pat=['x..x..x...x..x..'], len=1.2), lead=dict(style='pluck', pat=['0.1.2.3.2.1.0.1.'], oct=24), sc=0.3, lp=9500, enter=dict(lead=2))


def build(i):
    sp = T[i]['spec']; x = E.render(sp, 72.0, i); w = HERE / 'tracks' / f'{i}.wav'; wavfile.write(w, E.SR, (x * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '44100', '-b:a', '128k', str(HERE / 'tracks' / f'{i}.mp3')], check=True); w.unlink()
    return i


if __name__ == '__main__':
    ids = sys.argv[1:] or list(T)
    with Pool(4) as p:
        for i in p.imap_unordered(build, ids): print('built', i, flush=True)
    cat = {i: {k: v for k, v in t.items() if k != 'spec'} for i, t in T.items()}
    (HERE / 'catalog.json').write_text(json.dumps(dict(about='VarunStyle2-3DGame offline library (30 game-flavoured tracks); use script.json "music": "<id>" or "auto". Genres follow short-form guidance: high-energy beats for action/comedy, steady moderate beds under voice-over, mood-led cinematic and lo-fi cues.', tracks=cat), indent=1))
    print('catalog.json:', len(cat), 'tracks')
