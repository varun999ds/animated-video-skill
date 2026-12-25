"""Chooses the background music for a video from the TYPE of video, so nobody has to pick it by hand.

  scripts/py scripts/pick_music.py <project>            pick (or keep the earlier pick) and save data/music.json
  scripts/py scripts/pick_music.py <project> --fresh    pick again
  scripts/py scripts/pick_music.py --types              the video types and their tracks

Every mix.py runs it by itself. script.json:
  "music": "auto" (or no "music")  -> picked here          "music": "<track id>"  -> that library track
  anything else ("none", a file, a built-in bed, "score")  -> left to the mixer, untouched
  "video_type": "<type>"  optional: names the type instead of guessing it from the words
Tracks: the offline libraries in styles/*/music (60 original tracks). No network. Standard library only.
"""
import json, os, re, sys
from pathlib import Path

SKILL = Path(os.environ.get('SKILL_DIR') or Path(__file__).resolve().parent.parent)
A, B = 'varun-style-1', 'varun-style-2-3d-game'          # general library, game-flavoured library

# type -> (words that point to it, best general tracks first, best game-flavoured tracks first)
TYPES = {
    'mystery':    ('mystery mysteries unsolved vanished disappeared disappearance missing secret secrets murder crime detective clue case cipher suspect',
                   'mystery-noir suspense-clock phonk-drift', 'stealth-synth electro-swing-spy countdown-tension'),
    'horror':     ('creepy scary horror terrifying haunted nightmare parasite corpse death deadly poison disturbing ghost',
                   'horror-drone mystery-noir suspense-clock', 'stealth-synth countdown-tension drift-phonk'),
    'survival':   ('survive survival disaster earthquake tsunami volcano tornado flood trapped emergency danger seconds countdown stranded escape if you fall',
                   'suspense-clock trailer-epic horror-drone', 'countdown-tension combat-drums chase-sequence'),
    'space':      ('space planet planets star stars galaxy universe moon mars sun black hole orbit astronaut rocket nasa voyager comet cosmos deep ocean abyss',
                   'space-ambient future-bass-lift piano-heart', 'wonder-strings hero-trailer science-quest'),
    'history':    ('history ancient empire war wars king queen roman egypt pharaoh battle century medieval dynasty revolution ruins civilization',
                   'trailer-epic boom-bap-classic chillhop-jazz', 'hero-trailer combat-drums wonder-strings'),
    'tech':       ('ai robot robots computer computers internet phone code coding software chip algorithm cyber hacker data server battery wifi technology',
                   'deep-house-night cyber-industrial chiptune-quest', 'cyber-grid science-quest city-pulse'),
    'money':      ('money rich billion million dollar company business market stock bank economy brand sales startup price salary invest',
                   'corporate-rise drill-ice boom-bap-classic', 'trap-hustle heist-groove city-pulse'),
    'mind':       ('brain mind memory dream dreams sleep psychology habit feel feeling emotion anxiety stress focus attention think thought learn voice hear',
                   'lofi-rain chillhop-jazz deep-house-night', 'lofi-lobby night-drive-mellow science-quest'),
    'body':       ('body blood heart skin bone bones muscle nerve nerves cell cells finger fingers hand eye eyes ear stomach hair tooth teeth lungs sweat doctor health disease virus',
                   'electro-pop-sparkle deep-house-night tropical-sunset', 'science-quest pixel-parade open-world-cruise'),
    'nature':     ('animal animals ocean sea fish shark whale bird forest tree plant insect spider dinosaur rex nature wildlife pearl coral weather rain rainbow sky cloud',
                   'orchestral-adventure tropical-sunset ukulele-sunny', 'wildlife-trek wonder-strings resort-bounce'),
    'travel':     ('country countries city cities island travel map world culture food festival language mountain river hotel desert',
                   'latin-guitar-pop afrobeats-glow garage-2step', 'open-world-cruise reggae-island city-pulse'),
    'gaming':     ('game games gaming gamer console level boss player minecraft gta arcade pixel',
                   'chiptune-quest wobble-drop hyperpop-glitter', 'arcade-rush boss-fight pixel-parade'),
    'speed':      ('fast faster fastest speed race racing car cars sport sports athlete record strongest biggest extreme versus vs chase run running outrun mph sprint',
                   'dnb-rush wobble-drop phonk-drift', 'chase-sequence monster-stomp racing-synthwave'),
    'comedy':     ('funny comedy joke awkward fail silly weird prank embarrassing my dad mom friend storytime one day',
                   'funk-groove ukulele-sunny disco-strut', 'slapstick-sprint future-funk-lounge resort-bounce'),
    'inspiring':  ('inspiring dream goal success story overcame never gave up hope courage life achievement hero',
                   'piano-heart corporate-rise future-bass-lift', 'victory-fanfare hero-trailer night-drive-mellow'),
    'science':    ('why how science physics chemistry experiment energy light sound water heat gravity atom explain explained',
                   'electro-pop-sparkle deep-house-night future-bass-lift', 'science-quest pixel-parade open-world-cruise'),
}
# what the visual style itself suggests (weak hint; the words of the script weigh more)
STYLE_HINT = {'night-file': 'mystery', 'stick-story': 'survival', 'paper-atlas': 'history', 'tall-tale': 'comedy',
              'deep-dive': 'body', 'inside-out': 'body', A: 'science', B: 'speed'}
EVERYDAY = {'why', 'how', 'if', 'you', 'my', 'one', 'day', 'up', 'story', 'life'}     # too common to count much


def catalogs():
    out = {}
    for style in (A, B):
        f = SKILL / 'styles' / style / 'music' / 'catalog.json'
        if f.exists():
            for k, v in json.loads(f.read_text(encoding='utf-8'))['tracks'].items():
                mp3 = f.parent / 'tracks' / f'{k}.mp3'
                if mp3.exists(): out[k] = {**v, 'file': mp3.as_posix(), 'library': style}
    return out


def words_of(text):
    return re.findall(r"[a-z]+", text.lower())


def classify(S, style):
    title = words_of(f"{S.get('title', '')} {S.get('topic', '')}")
    body = words_of(' '.join(l.get('text', '') for l in S.get('lines', [])))
    score = {}
    for t, (keys, _, _) in TYPES.items():
        ks = set(keys.split())
        score[t] = sum((0.25 if w in EVERYDAY else 1) * 3 for w in title if w in ks) + sum(0.25 if w in EVERYDAY else 1 for w in body if w in ks)
    hint = STYLE_HINT.get(style)
    if hint: score[hint] += 3 if hint not in (A, B, 'science', 'speed') else 1
    best = max(score, key=score.get)
    return (best, score[best]) if score[best] >= 2 else ('science', score['science'])


def recent_tracks(P):
    """tracks of the last three other videos, so neighbouring videos do not sound the same"""
    root = Path(os.environ.get('PROJECTS') or P.parent)
    if not root.is_dir(): return []
    files = [f for f in root.glob('*/data/music_pick.txt') if f.parent.parent.resolve() != P and not f.parent.parent.name.startswith('_')]
    files.sort(key=lambda f: f.stat().st_mtime, reverse=True)
    return [f.read_text(encoding='utf-8').strip() for f in files[:3]]


def pick(P, fresh=False):
    """returns the saved choice, or None when script.json asks for something the mixer handles itself"""
    S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    want = S.get('music') or 'auto'
    cat = catalogs()
    if want != 'auto' and want not in cat: return None
    marker = P / ('.style' if (P / '.style').exists() else '.library-style')
    style = marker.read_text(encoding='utf-8').strip() if marker.exists() else ''
    if want != 'auto':
        track, kind, why, alts = want, S.get('video_type', ''), 'named in script.json', []
    else:
        kind = S.get('video_type')
        if kind and kind not in TYPES: sys.exit(f'pick_music: unknown video_type "{kind}". One of: {", ".join(TYPES)}')
        if kind: why = 'video_type in script.json'
        else:
            kind, points = classify(S, style); why = f'guessed from the title and narration (score {points:g})'
        old = P / 'data/music.json'
        if old.exists() and not fresh:
            o = json.loads(old.read_text(encoding='utf-8'))
            if o.get('auto') and o.get('type') == kind and o.get('track') in cat:
                o['file'] = cat[o['track']]['file']; return o
        names = TYPES[kind][2 if style == B else 1].split()
        names = [n for n in names if n in cat] or list(cat)
        text = words_of(' '.join([S.get('title', ''), S.get('topic', '')] + [l.get('text', '') for l in S.get('lines', [])]))
        # position in the type's list, plus how many of the track's own topic words the script uses
        rank = {n: (len(names) - i) * 2 + len(set(cat[n].get('topics', '').split()) & set(text)) for i, n in enumerate(names)}
        order = sorted(names, key=lambda n: -rank[n])
        used = recent_tracks(P)
        order = [n for n in order if n not in used] + [n for n in order if n in used]
        track, alts = order[0], order[1:3]
    info = {'auto': want == 'auto', 'type': kind, 'track': track, 'title': cat[track]['title'], 'why': why,
            'alternates': alts, 'file': cat[track]['file']}
    (P / 'data').mkdir(exist_ok=True)
    (P / 'data/music.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
    (P / 'data/music_pick.txt').write_text(track, encoding='utf-8')
    return info


def main():
    if '--types' in sys.argv:
        for t, (_, a, b) in TYPES.items(): print(f'{t:10s} {a}   | game style: {b}')
        return
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: sys.exit('usage: pick_music.py <project> [--fresh] | --types')
    P = Path(args[0]).resolve()
    old = (Path.home() / 'animated-video-skill').resolve().as_posix().lower() + '/'
    if (P.as_posix().lower() + '/').startswith(old): sys.exit(f'REFUSED: {P} is inside the folder the skill never writes to')
    info = pick(P, '--fresh' in sys.argv)
    if '--json' in sys.argv: print(json.dumps(info or {})); return
    if not info: print('music: script.json chooses it, nothing picked'); return
    alt = f"  (alternates: {', '.join(info['alternates'])})" if info['alternates'] else ''
    print(f"music: {info['track']} ({info['title']}) for a {info['type'] or 'chosen'} video, {info['why']}{alt}")


if __name__ == '__main__':
    main()
