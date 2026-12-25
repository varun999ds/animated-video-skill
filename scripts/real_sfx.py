"""The one sound step of the skill, for native styles and library films (references/REAL_SFX.md).

  scripts/py scripts/real_sfx.py <project>
  native:  data/cues.json  (make_video.sh runs this before tools/mix.py)
  library: events.json     (the project's build.sh runs this before mix.py)
  -> data/sfx_real.wav + data/sfx_real.json (+ out/cues.json for real-sound; data/music_real.wav from a real-sound design)

Sources: real-sound (the project's own design of licensed recordings), real-sfx (recorded sounds from the user's
library) and earshot (sounds computed on request, many of them new takes learned from public-domain recordings).
script.json "sfx": "auto" (default: real-sound when the project has a design, else real-sfx when it has a library,
                   else earshot, else built-in)  |  "realsound"  |  "real" (real-sfx only)  |  "earshot"  |  "builtin"
Cues a source cannot voice keep the built-in effect, so no moment goes silent. The three tools are only run, never changed.
"""
import hashlib, json, os, shutil, subprocess, sys, tempfile
from pathlib import Path

LEAD = 1.0      # real-sfx: seconds of room before 0 s, so a sound that builds up to the first frame is kept (wraps in a loop)
TAIL = 3.0      # room after the end for ringing tails
# the video styles' cue types -> real-sfx event kinds; a type that is not listed keeps its built-in sound
KIND = {'whoosh': 'whoosh', 'slide': 'whoosh', 'zip': 'whoosh', 'pop': 'pop', 'plop': 'water', 'bubbles': 'water',
        'slam': 'hit', 'thud': 'thump', 'tock': 'tock', 'sparkle': 'magic', 'ding': 'chime', 'chime': 'chime',
        'click': 'click', 'tick': 'tick', 'riser': 'riser', 'glitch': 'glitch', 'error': 'error',
        'burst': 'magic', 'fall': 'whoosh'}          # library films; their musical plucks keep the built-in note
# earshot: cue type -> (design id, level in dB under the loudest effect, longest cut in seconds or None = as made).
# Ids are named outright so earshot never guesses; a type that is not listed (e.g. gulp, inhale) keeps the built-in sound.
EAR = {'whoosh': ('whoosh/soft', -8, None), 'slide': ('whoosh/sweep', -10, None), 'zip': ('whoosh/fast', -5, None),
       'pop': ('pop/soft', -5, None), 'plop': ('drip/drop', -6, None), 'bubbles': ('bubble/rise', -12, 2.0),
       'slam': ('slam/title', 0, None), 'thud': ('thump/soft', -2, None), 'boing': ('jump/spring', -6, None),
       'sizzle': ('pan/sizzle', -9, 1.0), 'sparkle': ('sparkle/magic', -8, 1.2), 'tock': ('tick/wood', -9, None),
       'ding': ('success/done', -7, None), 'chime': ('success/done', -7, None), 'alarm': ('warning/pulse', -8, None),
       'heartbeat': ('heart/beat', 0, 1.0), 'chirp': ('chirp/robin', -8, 1.0), 'chug': ('steam_engine/chuff', -8, 1.5),
       'stamp': ('stamp/press', -3, None), 'click': ('click/soft', -8, None), 'tick': ('tick/soft', -9, None),
       'riser': ('rise/breath', -6, None), 'glitch': ('glitch/short', -8, None),
       'pluckLow': ('pluck/kalimba_soft', -6, None), 'pluckHigh': ('mallet/pluck', -8, None),     # library films
       'burst': ('sparkle/burst', -4, None), 'fall': ('downlifter/air_fall', -9, None)}
TAKES = 4       # different takes per type, used in turn so repeats do not sound copied
PEAK_DB = -9    # peak of the loudest effect before the master (the built-in slam sits here)
SR = 48000
FPS = 30
SKILL = Path(__file__).resolve().parent.parent
SILENT = {'hush'}   # a library event that shapes the music; no sound belongs on it


class Skip(Exception):
    """this source cannot be used; the message says why"""


def skip(why):
    raise Skip(why)


def tail_text(r):
    return (r.stderr or r.stdout or '').strip()[-600:].encode('ascii', 'replace').decode()


def finish(P, raw, cues, voiced, info, label):
    (P / 'data/sfx_real.json').write_text(json.dumps({'cues_md5': hashlib.md5(raw).hexdigest(), 'voiced': voiced, **info}), encoding='utf-8')
    rest = sorted({c['type'] for i, c in enumerate(cues) if i not in voiced and c['type'] not in SILENT})
    total = sum(c['type'] not in SILENT for c in cues)
    print(f'sound effects: {label} for {len(voiced)} of {total} cues (data/sfx_real_report.md)'
          + (f'; built-in kept for: {", ".join(rest)}' if rest else ''))


def use_real(P, raw, cj, mode):
    R = Path(os.environ.get('REAL_SFX_DIR') or Path.home() / '.claude/skills/real-sfx')
    if not (R / 'scripts/from_cues.py').exists(): skip(f'real-sfx skill not installed at {R}')
    cfg_file = Path(os.environ.get('REAL_SFX_CONFIG') or R / 'config.json')
    cfg = json.loads(cfg_file.read_text(encoding='utf-8-sig')) if cfg_file.exists() else {}
    libs = cfg.get('libraries') or []
    if mode != 'real' and not libs:
        skip('real-sfx has no sound library yet; add one: python "%s" add-library main <folder> --index' % (R / 'scripts/setup.py'))
    index = Path(os.environ.get('REAL_SFX_INDEX') or cfg.get('index_path', 'library_index.json'))
    index = index if index.is_absolute() else R / index
    if not index.exists(): skip(f'real-sfx has no sound index yet; run: python "{R / "scripts/build_index.py"}"')

    dur = float(cj['duration']); events = []; mine = {}
    for i, c in enumerate(cj['cues']):
        kind = KIND.get(c['type'])
        if not kind: continue
        e = {'t': round(c['t'] + LEAD, 3), 'type': kind, 'g': c.get('gain', 1.0)}
        if c.get('dur'): e['len'] = c['dur']
        events.append(e); mine[i] = (e['t'], kind)
    if not events: skip('no cue type real-sfx knows')

    env = dict(os.environ, PYTHONUTF8='1')
    with tempfile.TemporaryDirectory(prefix='real_sfx_') as tmp:
        W = Path(tmp)
        (W / 'events.json').write_text(json.dumps(events), encoding='utf-8')
        # real-sfx voices a video file: a tiny blank stand-in that carries the narration, so effects duck under the voice
        voice = P / 'data/narration.wav'; total = f'{LEAD + dur + TAIL:.3f}'
        audio = (['-i', str(voice), '-af', f'adelay={int(LEAD * 1000)}:all=1,apad'] if voice.exists()
                 else ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'color=black:s=108x192:r=30:d={total}', *audio,
                        '-t', total, '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', str(W / 'stand_in.mp4')], check=True)

        def run(script, *args):
            r = subprocess.run([sys.executable, str(R / 'scripts' / script), *map(str, args)], cwd=str(W), env=env,
                               capture_output=True, text=True, encoding='utf-8', errors='replace')
            if r.returncode: skip(f'real-sfx {script} failed: ' + tail_text(r))

        run('from_cues.py', W / 'events.json', '--video', W / 'stand_in.mp4', '--out', W / 'sheet.json',
            '--no-check', '--no-stems', '--no-retime', '--warp', 'off', '--keep-original', '--no-typing-detect')
        run('mix.py', W / 'sheet.json', '--out', W / 'out.mp4', '--no-loudnorm', *(['--voice-safe'] if voice.exists() else []))
        track, resolved = W / 'out_sfx_track.wav', W / 'out_resolved_cues.json'
        if not (track.exists() and resolved.exists()): skip('real-sfx wrote no effects track')
        res = json.loads(resolved.read_text(encoding='utf-8'))
        placed = res if isinstance(res, list) else res.get('cues', [])
        names = lambda c: {str(c.get('label', '')).split(' ')[0]}                  # labels read like "whoosh x0.60"
        times = lambda c: [c[k] for k in ('t_declared', 't') if isinstance(c.get(k), (int, float))]
        voiced = [i for i, (t, kind) in mine.items()
                  if any(kind in names(c) and any(abs(x - t) <= 0.03 for x in times(c)) for c in placed)]
        if not voiced: skip('real-sfx found no sound for any cue')
        shutil.copyfile(track, P / 'data/sfx_real.wav')
        rep = W / 'out_cue_report.md'
        if rep.exists(): shutil.copyfile(rep, P / 'data/sfx_real_report.md')
    finish(P, raw, cj['cues'], voiced, {'source': 'real-sfx', 'lead': LEAD}, 'REAL')


def earshot_command():
    e = os.environ.get('EARSHOT_BIN') or shutil.which('earshot')
    if e: return e
    found = sorted(Path(os.environ.get('LOCALAPPDATA', '')).glob('Programs/Python/Python*/Scripts/earshot.exe'))
    return str(found[-1]) if found else None


def use_earshot(P, raw, cj, mode):
    import numpy as np
    from scipy.io import wavfile
    exe = earshot_command()
    if not exe: skip('earshot is not installed')
    cues = cj['cues']; dur = float(cj['duration'])
    wanted = [(i, c) for i, c in enumerate(cues) if c['type'] in EAR]
    if not wanted: skip('no cue type earshot is set up for')
    count = {}
    for _, c in wanted: count[c['type']] = count.get(c['type'], 0) + 1
    spec = {'sounds': [{'name': t, 'sound': EAR[t][0], **({'n': min(n, TAKES)} if n > 1 else {})} for t, n in count.items()]}
    track = np.zeros((int((dur + TAIL) * SR), 2)); voiced = []; used = {}; lines = []
    with tempfile.TemporaryDirectory(prefix='earshot_') as tmp:
        W = Path(tmp); (W / 'spec.json').write_text(json.dumps(spec), encoding='utf-8')
        r = subprocess.run([exe, 'make', '--spec', str(W / 'spec.json'), '-o', str(W / 'set'), '--format', 'wav'],
                           capture_output=True, text=True, encoding='utf-8', errors='replace', env=dict(os.environ, PYTHONUTF8='1'))
        if r.returncode: skip('earshot failed: ' + tail_text(r))
        for i, c in wanted:
            t = c['type']; design, level, longest = EAR[t]
            files = sorted((W / 'set').glob(f'{t}.wav')) or sorted((W / 'set').glob(f'{t}_[0-9]*.wav'))
            if not files: continue
            f = files[used.get(t, 0) % len(files)]; used[t] = used.get(t, 0) + 1
            pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                                 capture_output=True, check=True).stdout
            x = np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2).astype(np.float64)
            if longest:                                                  # a long bed or loop: cut around its loudest moment
                length = c.get('dur') or longest
                if len(x) > int(length * SR):
                    n = int(length * SR); top = int(np.abs(x).max(1).argmax())
                    a = max(0, min(top - int(0.15 * SR), len(x) - n)); x = x[a:a + n].copy()
                    fi, fo = int(0.01 * SR), int(min(0.25, length / 3) * SR)
                    x[:fi] *= np.linspace(0, 1, fi)[:, None]; x[-fo:] *= np.linspace(1, 0, fo)[:, None]
            peak = np.abs(x).max() if len(x) else 0
            if peak < 1e-6: continue
            pan = c.get('pan', 0.0)
            x = x / peak * 10 ** (level / 20) * c.get('gain', 1.0) * np.array([1 - max(0, pan), 1 + min(0, pan)])
            at = int(c['t'] * SR); n = min(len(x), len(track) - at)
            if at < 0 or n <= 0: continue
            track[at:at + n] += x[:n]; voiced.append(i); lines.append(f'| {c["t"]:.2f} | {t} | {design} | {f.stem} |')
    if not voiced: skip('earshot made no sound for any cue')
    top = float(np.abs(track).max()); scale = 1 / max(1.0, top)
    wavfile.write(P / 'data/sfx_real.wav', SR, (track * scale * 32767).astype(np.int16))
    (P / 'data/sfx_real_report.md').write_text('# Sound effects computed by earshot\n\n| time s | cue | design | take |\n|---|---|---|---|\n'
                                              + '\n'.join(lines) + '\n', encoding='utf-8')
    peak_db = PEAK_DB + 20 * float(np.log10(top * scale))             # keeps the levels above, whichever cue is loudest
    finish(P, raw, cues, voiced, {'source': 'earshot', 'lead': 0.0, 'peak_db': round(peak_db, 2)}, 'EARSHOT (computed)')


def real_sound_python():
    """one interpreter that can run real-sound's mixer (numpy, scipy, soundfile)"""
    exe = earshot_command()
    found = [os.environ.get('REAL_SOUND_PY'), sys.executable,
             str(Path(exe).parent.parent / 'python.exe') if exe else None, str(Path(exe).parent / 'python') if exe else None,
             *(str(SKILL / 'library/.venv' / p) for p in ('Scripts/python.exe', 'bin/python'))]
    for py in found:
        if py and Path(py).exists() and not subprocess.run([py, '-c', 'import numpy, scipy, soundfile'], capture_output=True).returncode:
            return py


def write_real_sound_cues(P, cj):
    """the picture's cue list in real-sound's format (its step 0). A hand-made out/cues.json is never overwritten."""
    f = P / 'out/cues.json'
    if f.exists() and '"_generated"' not in f.read_text(encoding='utf-8', errors='ignore'): return
    count = {}; events = []
    for c in cj['cues']:
        if c['type'] in SILENT: continue
        n = count[c['type']] = count.get(c['type'], -1) + 1
        events.append({'f': round(c['t'] * FPS, 2), 'kind': c['type'], 'id': f'film:{c["type"]}:{n}', 'weight': c.get('gain', 1.0),
                       'pan': c.get('pan', 0.0), **({'dur': round(c['dur'] * FPS)} if c.get('dur') else {})})
    f.parent.mkdir(exist_ok=True)
    f.write_text(json.dumps({'_generated': 'animated-video-skill', 'fps': FPS, 'total': round(cj['duration'] * FPS),
                             'events': events}, indent=1), encoding='utf-8')


def use_realsound(P, raw, cj, mode):
    """the project's own real-sound design (audio/sounddesign.json: licensed recordings placed on the cues)"""
    import numpy as np
    from scipy.io import wavfile
    R = Path(os.environ.get('REAL_SOUND_DIR') or Path.home() / '.claude/skills/real-sound')
    if not (P / 'audio/sounddesign.json').exists(): skip('no real-sound design in this project (audio/sounddesign.json)')
    if not (R / 'scripts/mix.py').exists(): skip(f'real-sound skill not installed at {R}')
    py = real_sound_python()
    if not py: skip('no Python with numpy, scipy and soundfile for real-sound')
    W = P / 'data/real_sound'
    r = subprocess.run([py, '-I', str(R / 'scripts/mix.py'), '--root', str(P), '--cues', 'out/cues.json', '--no-master',
                        '--out', str(W / 'mix.wav'), '--stems', str(W / 'stems'), '--report', str(W / 'report.json'),
                        '--cues-out', str(W / 'cues_sounded.json')], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode: skip('real-sound mix.py failed: ' + tail_text(r))

    def stem(name):
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(W / 'stems' / f'{name}.wav'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                             capture_output=True, check=True).stdout
        return np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2).astype(np.float64)

    def save(path, x):
        wavfile.write(path, SR, (x / max(1.0, float(np.abs(x).max())) * 32767).astype(np.int16))

    fx = stem('sfx') + stem('amb'); music = stem('music')
    has_music = bool(np.abs(music).max() > 1e-6)
    if np.abs(fx).max() < 1e-6: skip('the real-sound design renders no effects')
    sounded = json.loads((W / 'cues_sounded.json').read_text(encoding='utf-8'))
    fps = sounded.get('fps', FPS)
    voiced = [i for i, c in enumerate(cj['cues'])
              if any(e['kind'] == c['type'] and abs(e['f'] / fps - c['t']) <= 0.05 for e in sounded['events'])]
    save(P / 'data/sfx_real.wav', fx)
    library = not (P / 'data/cues.json').exists()
    if has_music and library: save(P / 'data/music_real.wav', music)
    (P / 'data/sfx_real_report.md').write_text('# Sound from the real-sound design\n\nRecordings used:\n\n'
        + ''.join(f'- {f}\n' for f in json.loads((W / 'report.json').read_text(encoding='utf-8'))['files_used']), encoding='utf-8')
    if not (P / 'audio/assets/manifests/audit.json').exists():
        print('WARN: real-sound licences are not audited (audit.py, credits.py): do that before publishing')
    if has_music and not library: print('WARN: native styles keep their own music; the real-sound music track is not used')
    finish(P, raw, cj['cues'], voiced, {'source': 'real-sound', 'lead': 0.0, 'music': has_music and library},
           'REAL-SOUND design' + (' + its music' if has_music and library else ''))


def main():
    if len(sys.argv) < 2: sys.exit('usage: real_sfx.py <project>')
    P = Path(sys.argv[1]).resolve()
    outputs = [P / 'data' / n for n in ('sfx_real.wav', 'sfx_real.json', 'sfx_real_report.md', 'music_real.wav')]
    for f in outputs: f.unlink(missing_ok=True)                     # never mix in the effects of an earlier run
    mode = json.loads((P / 'script.json').read_text(encoding='utf-8')).get('sfx', 'auto')
    why = []
    native = (P / 'data/cues.json').exists()
    cue_file = P / ('data/cues.json' if native else 'events.json')
    mixer = P / ('tools/mix.py' if native else 'mix.py')
    if not cue_file.exists(): why = ['no cue list yet: data/cues.json (native) or events.json (library)']
    else:
        raw = cue_file.read_bytes(); cj = json.loads(raw)
        if not native: cj = {'duration': cj['dur'], 'cues': cj['ev']}
        write_real_sound_cues(P, cj)
    if mode == 'builtin': why = ['script.json "sfx": "builtin"']
    elif not why and (not mixer.exists() or 'sfx_real' not in mixer.read_text(encoding='utf-8', errors='ignore')):
        why = [f'{mixer.relative_to(P).as_posix()} cannot take outside sounds; copy the one from '
               + ('its style example' if native else 'templates/library-film')]
    elif not why:
        chain = {'realsound': [use_realsound], 'real': [use_real], 'earshot': [use_earshot]}
        for source in chain.get(mode, [use_realsound, use_real, use_earshot]):
            try:
                source(P, raw, cj, mode)
                return
            except Skip as e:
                why.append(str(e))
            except Exception as e:                                  # a broken source never stops the build
                why.append(f'{source.__name__} error: {e}'.encode('ascii', 'replace').decode())
            if source is use_realsound and (P / 'audio/sounddesign.json').exists():
                print(f'WARN: the real-sound design was not used: {why[-1]}')
            for f in outputs: f.unlink(missing_ok=True)
    print(f'sound effects: built-in ({"; ".join(why)})')


if __name__ == '__main__':
    main()
