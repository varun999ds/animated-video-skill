"""Inside Out soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "pulse" (modern beat, VarunStyle1) · "hype" (trap) · "lofi" (chill) · "synthwave" (retro) · "dance" (feel-good house) · "cinematic" (inspire) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import hashlib, json, os, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10
# seamless loop (references/LOOPING.md): render 3 s past the end, then wrap that overhang onto the start
_main = P / 'src/main.js'
LOOP = bool(json.loads((P / 'script.json').read_text()).get('loop', True)) and _main.exists() and 'LOOP_X' in _main.read_text(encoding='utf-8', errors='ignore')
LOOP_N = int(round(round(DUR * 30) / 30 * SR)); DUR_REAL = DUR
if LOOP: DUR = DUR + 3.0; N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

def ding(**_):
    t = tt(1.4); x = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(1318, 1), (2637, 0.35), (3951, 0.12)]) * env(len(t), 0.002, 4); return x * 0.5
def chirp(d=1.0, **_):
    x = np.zeros(int(d * SR))
    for k, st in enumerate(np.arange(0, d - 0.12, 0.17)):
        i = int(st * SR); c = sweep(3200 + (k % 3) * 300, 4400, 0.08) * env(int(0.08 * SR), 0.004, 6); x[i:i + len(c)] += c[:len(x) - i] * (0.6 + 0.4 * rng.random())
    return x * 0.4
def chug(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = bp(noise(0.14), 200, 1600) * env(int(0.14 * SR), 0.005, 6)
    for k, st in enumerate(np.arange(0, d - 0.15, 0.22)): i = int(st * SR); x[i:i + len(one)] += one * (1 if k % 2 == 0 else 0.6)
    return x * 0.7
def stampit(**_):
    t = tt(0.18); x = np.sin(2 * np.pi * 95 * t) * env(len(t), 0.001, 10) + bp(noise(0.18), 1500, 5000) * env(len(t), 0.001, 14) * 0.6; return x * 0.9

FX = dict(ding=ding, chirp=chirp, chug=chug, stamp=stampit, inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm)
LEVEL = dict(ding=-17, chirp=-19, chug=-20, stamp=-12, inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_bounce():
    """light comedy: oom-pah bass + staccato plucked melody, 118 BPM, major (script.json "music": "bounce")"""
    bpm = 118; beat = 60 / bpm; x = np.zeros(N)
    prog = [(130.8, [261.6, 329.6, 392.0]), (174.6, [261.6, 349.2, 440.0]), (196.0, [246.9, 293.7, 392.0]), (130.8, [261.6, 329.6, 392.0])]
    mel = [0, 2, 1, 2, 0, 1, 2, 1]
    pl = lambda f, d, g: (np.sin(2 * np.pi * f * tt(d)) + 0.4 * np.sin(4 * np.pi * f * tt(d)) + 0.15 * np.sin(6 * np.pi * f * tt(d))) * env(int(d * SR), 0.003, 9) * g
    for k in range(int(DUR / beat) + 1):
        bass, ch = prog[(k // 8) % 4]; i = int(k * beat * SR)
        b = pl(bass if k % 2 == 0 else bass * 1.5, 0.3, 0.35) if k % 2 == 0 else pl(ch[0] / 2 * 1.5, 0.22, 0.18)
        if i + len(b) < N: x[i:i + len(b)] += b
        if k % 2 == 1:
            c = sum(pl(f, 0.16, 0.07) for f in ch)
            if i + len(c) < N: x[i:i + len(c)] += c
        f = ch[mel[k % 8]] * 2; m = pl(f, 0.18, 0.09); j = i + int(beat / 2 * SR) if k % 4 == 3 else i
        if j + len(m) < N and k % 8 not in (3, 7): x[j:j + len(m)] += m
    x = lp(x, 4200); fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_pulse():
    """modern viral-short bed: soft four-on-the-floor kick, round sub bass, sidechained glassy pad, bright plucked arpeggio,
    soft shaker, 104 BPM, minor-to-major lift (script.json "music": "pulse")"""
    bpm = 104; beat = 60 / bpm; x = np.zeros(N)
    prog = [(110.0, [220.0, 261.6, 329.6]), (87.3, [174.6, 220.0, 261.6]), (130.8, [261.6, 329.6, 392.0]), (98.0, [196.0, 246.9, 293.7])]   # Am F C G
    kick = lambda: sweep(130, 46, 0.22) * env(int(0.22 * SR), 0.002, 9) * 0.9
    sub = lambda f, d: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.01, 5) * 0.5
    pad = lambda fs, d: sum(np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(4 * np.pi * f * tt(d)) for f in fs) * env(int(d * SR), 0.25, 1.3) * 0.05
    pluck = lambda f, d: (np.sin(2 * np.pi * f * tt(d)) + 0.5 * np.sin(4 * np.pi * f * tt(d)) + 0.2 * np.sin(6 * np.pi * f * tt(d))) * env(int(d * SR), 0.003, 11) * 0.11
    shake = lambda: bp(noise(0.06), 4500, 9000) * env(int(0.06 * SR), 0.002, 30) * 0.12
    side = np.ones(N)
    for k in range(int(DUR / beat) + 1):
        bar = (k // 4) % 4; root, ch = prog[bar]; i = int(k * beat * SR)
        kk = kick(); j = min(len(kk), N - i)
        if j > 0: x[i:i + j] += kk[:j]
        s = int(0.16 * SR); side[i:i + s] = np.minimum(side[i:i + s], np.linspace(0.35, 1.0, min(s, N - i)))
        if k % 4 == 0:
            p = pad(ch, beat * 4); j = min(len(p), N - i)
            if j > 0: x[i:i + j] += p[:j] * 1.0
        b = sub(root if k % 2 == 0 else root * 1.5 if k % 4 == 3 else root, beat * 0.9); j = min(len(b), N - i)
        if j > 0: x[i:i + j] += b[:j]
        for h in range(4):                                                            # sixteenth plucks
            f = ch[(k * 4 + h) % 3] * (2 if (k * 4 + h) % 8 < 4 else 4); ii = i + int(h * beat / 4 * SR); pl = pluck(f, 0.14); j = min(len(pl), N - ii)
            if j > 0 and (h % 2 == 0 or k % 4 == 3): x[ii:ii + j] += pl[:j]
        sh = shake(); ii = i + int(beat / 2 * SR); j = min(len(sh), N - ii)
        if j > 0: x[ii:ii + j] += sh[:j]
    x = lp(x * np.minimum(1, 0.6 + side * 0.5), 6500); fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

# ---------- extra beds (script.json "music": "hype" | "lofi" | "synthwave" | "dance") ----------
def _put(x, s, t, g=1.0):
    i = int(t * SR); j = min(len(s), N - i)
    if i >= 0 and j > 0: x[i:i + j] += s[:j] * g
def _finish(x, fi=0.25, fo=1.3):
    x = np.tanh(x * 1.1); fade = np.ones(N); a, b = int(fi * SR), int(fo * SR); fade[:a] *= np.linspace(0, 1, a); fade[-b:] = np.minimum(fade[-b:], np.linspace(1, 0, b))
    return x / (np.abs(x).max() + 1e-9) * fade
_saw = lambda f, d: signal.sawtooth(2 * np.pi * f * tt(d)) * 0.5 + signal.sawtooth(2 * np.pi * f * 1.006 * tt(d)) * 0.5
_kick = lambda g=1.0: sweep(150, 44, 0.24) * env(int(0.24 * SR), 0.002, 8) * 0.95 * g
_clap = lambda: bp(noise(0.14), 900, 3800) * env(int(0.14 * SR), 0.001, 20) * 0.8
_hat = lambda o=False: hp(noise(0.16 if o else 0.035), 7000) * env(int((0.16 if o else 0.035) * SR), 0.001, 14 if o else 38) * (0.16 if o else 0.13)
_bell = lambda f, d=0.6: (np.sin(2 * np.pi * f * tt(d)) + 0.4 * np.sin(2 * np.pi * f * 2.01 * tt(d)) + 0.2 * np.sin(2 * np.pi * f * 3.98 * tt(d))) * env(int(d * SR), 0.002, 7) * 0.12
def _side(x, beat, depth=0.65, rel=0.3, every=1):
    g = np.ones(N)
    for k in range(0, int(DUR / beat) + 1, every):
        i = int(k * beat * SR); s = int(rel * beat * SR); j = min(s, N - i)
        if j > 0: g[i:i + j] = np.minimum(g[i:i + j], np.linspace(1 - depth, 1, j) ** 1.3)
    return x * g

def music_hype():
    """trap / hip-hop hype bed: 808 sub with glide, tight hats with rolls, big clap on 3, glittering bell melody, 140 BPM, A minor"""
    bpm = 140; st = 60 / bpm / 4; x = np.zeros(N); root = [55.0, 55.0, 43.65, 49.0]
    mel = [[440.0, 523.3, 659.3, 523.3, 587.3, 523.3, 440.0, 392.0], [440.0, 523.3, 698.5, 659.3, 587.3, 523.3, 440.0, 349.2], [523.3, 659.3, 784.0, 659.3, 698.5, 659.3, 523.3, 440.0], [494.0, 587.3, 740.0, 587.3, 659.3, 587.3, 494.0, 392.0]]
    def s808(f, d): t = tt(d); return np.tanh(np.sin(2 * np.pi * f * (1 + 0.6 * np.exp(-t * 22)) * t) * 1.8) * env(int(d * SR), 0.004, 3.2) * 0.8
    for k in range(int(DUR / st) + 1):
        T = k * st; step = k % 16; bar = (k // 16) % 4
        if step in (0, 7, 10): _put(x, _kick(), T)
        if step in (0, 7, 10, 14): _put(x, s808(root[bar] * (1.5 if step == 14 else 1), st * 4.5), T, 0.55)
        if step == 8: _put(x, _clap(), T, 0.9)
        if step % 2 == 0 or step in (14, 15): _put(x, _hat(), T, 0.5 + 0.5 * ((step // 2) % 2))
        if step == 15: _put(x, _hat(), T + st / 2, 0.8)
        if step == 4: _put(x, _hat(True), T, 0.7)
        if step % 2 == 0: _put(x, _bell(mel[bar][step // 2], 0.5), T, 0.8 if step % 4 == 0 else 0.5)
    return _finish(lp(x, 9000))

def music_lofi():
    """chill lo-fi: swung dusty drums, warm electric-piano 7th chords, soft sub, vinyl crackle, 82 BPM (focus / study / calm explainers)"""
    bpm = 82; beat = 60 / bpm; x = np.zeros(N)
    ch = [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [261.6, 329.6, 392.0, 493.9], [196.0, 246.9, 293.7, 349.2]]; roots = [55.0, 43.65, 65.4, 49.0]
    def keys(fs, d): t = tt(d); return sum(np.sin(2 * np.pi * f * t) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * t)) + 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 6) for f in fs) * env(int(d * SR), 0.012, 2.2) * 0.05
    for k in range(int(DUR / beat) + 1):
        T = k * beat; bar = (k // 4) % 4; bi = k % 4
        if bi == 0: _put(x, keys(ch[bar], beat * 4), T); _put(x, keys([f * 2 for f in ch[bar][1:]], beat * 1.5), T + beat * 2.5, 0.7)
        if bi in (0, 2): _put(x, np.sin(2 * np.pi * roots[bar] * tt(beat * 1.8)) * env(int(beat * 1.8 * SR), 0.01, 3) * 0.5, T + (0.0 if bi == 0 else beat * 0.5))
        if bi == 0: _put(x, lp(_kick(), 300), T, 0.9)
        if bi == 2: _put(x, lp(_kick(), 280), T + beat * 0.75, 0.7)
        if bi in (1, 3): _put(x, lp(bp(noise(0.12), 600, 4000) * env(int(0.12 * SR), 0.001, 16) * 0.7, 4500), T, 0.7)
        _put(x, _hat(), T, 0.45); _put(x, _hat(), T + beat * 0.59, 0.3)
    crack = np.zeros(N); idx = rng.integers(0, N, int(DUR * 22)); crack[idx] = rng.standard_normal(len(idx)) * 0.5; x += hp(lp(crack, 6000), 1500) * 0.06
    return _finish(lp(x, 4800), 0.6, 1.8)

def music_synthwave():
    """retro synthwave: pumping saw bass, gated pad, bright arpeggio lead, four-on-the-floor + big clap, 112 BPM"""
    bpm = 112; beat = 60 / bpm; x = np.zeros(N)
    prog = [(55.0, [220.0, 261.6, 329.6]), (43.65, [174.6, 220.0, 261.6]), (65.4, [261.6, 329.6, 392.0]), (49.0, [196.0, 246.9, 293.7])]
    for k in range(int(DUR / beat) + 1):
        T = k * beat; bar = (k // 4) % 4; root, c = prog[bar]
        _put(x, _kick(0.9), T)
        if k % 4 in (1, 3): _put(x, _clap(), T, 0.8)
        for h in range(2): _put(x, lp(_saw(root * 2, beat / 2), 900) * env(int(beat / 2 * SR), 0.004, 4) * 0.28, T + h * beat / 2)
        for h in range(4): _put(x, lp(_saw(c[(k * 4 + h) % 3] * 4, beat / 4), 3600) * env(int(beat / 4 * SR), 0.003, 9) * 0.09, T + h * beat / 4)
        _put(x, _hat(True), T + beat / 2, 0.6)
        if k % 4 == 0: _put(x, sum(lp(_saw(f, beat * 4), 1800) for f in c) * env(int(beat * 4 * SR), 0.3, 1.2) * 0.045, T)
    return _finish(_side(lp(x, 8000), beat, 0.4, 0.35), 0.4, 1.5)

def music_dance():
    """future-house / feel-good dance bed: strong sidechained kick, off-beat stabs, shimmering plucks, bright clap, 124 BPM (hype intros, big reveals)"""
    bpm = 124; beat = 60 / bpm; x = np.zeros(N); pad = np.zeros(N)
    prog = [[220.0, 261.6, 329.6, 440.0], [196.0, 246.9, 293.7, 392.0], [174.6, 220.0, 261.6, 349.2], [196.0, 246.9, 293.7, 392.0]]; roots = [55.0, 49.0, 43.65, 49.0]
    for k in range(int(DUR / beat) + 1):
        T = k * beat; bar = (k // 4) % 4; c = prog[bar]
        _put(x, _kick(1.05), T)
        if k % 4 in (1, 3): _put(x, _clap(), T, 0.8)
        _put(x, _hat(True), T + beat / 2, 0.7); _put(x, _hat(), T + beat * 0.75, 0.5)
        _put(pad, sum(_saw(f, beat * 0.45) for f in c) * env(int(beat * 0.45 * SR), 0.004, 7) * 0.06, T + beat / 2)
        _put(x, np.sin(2 * np.pi * roots[bar] * tt(beat * 0.5)) * env(int(beat * 0.5 * SR), 0.004, 6) * 0.55, T + beat / 2)
        for h in range(4): _put(x, _bell(c[(k + h) % 4] * 4, 0.25) * 0.8, T + h * beat / 4, 0.7 if h % 2 == 0 else 0.35)
    x = x + _side(lp(pad, 5200), beat, 0.8, 0.45)
    return _finish(lp(x, 9000), 0.3, 1.3)

def music_cinematic():
    """cinematic inspire (TED-style): warm felt piano arpeggios, slow string pad, deep timpani on each bar, soft kick + glassy shimmer that build over the video, 96 BPM, C-G-Am-F"""
    bpm = 96; beat = 60 / bpm; x = np.zeros(N); strings = np.zeros(N); nb = int(DUR / (beat * 4)) + 1
    prog = [(65.4, [261.6, 329.6, 392.0, 523.3]), (49.0, [246.9, 293.7, 392.0, 493.9]), (55.0, [261.6, 329.6, 440.0, 523.3]), (43.65, [261.6, 349.2, 440.0, 523.3])]
    def piano(f, d):
        t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 5)) * env(int(d * SR), 0.004, 3.2) * 0.2
    for bar in range(nb):
        T = bar * beat * 4; root, ch = prog[bar % 4]; inten = min(1.0, 0.3 + bar / max(1, nb * 0.55))
        _put(strings, sum(lp(_saw(f, beat * 4.3), 1500) for f in ch[:3]) * env(int(beat * 4.3 * SR), 0.9, 1.0) * 0.06, T)
        _put(x, np.sin(2 * np.pi * root * tt(beat * 3.6)) * env(int(beat * 3.6 * SR), 0.02, 2.2) * 0.5, T)
        _put(x, sweep(95, 52, 0.7) * env(int(0.7 * SR), 0.003, 4.5) * 0.55 * inten, T)
        for h in range(8): _put(x, piano(ch[h % 4] * (2 if h >= 4 else 1), beat * 1.6), T + h * beat / 2, 0.55 + 0.4 * (h % 2 == 0))
        _put(x, _bell(ch[3] * 2, 1.2) * 1.4, T + beat * 3.5, 0.6 * inten)
        if inten > 0.45:
            for k in range(4):
                _put(x, lp(_kick(), 220), T + k * beat, 0.6 * inten)
                _put(x, _hat(), T + k * beat + beat / 2, 0.9 * inten)
            for k in (1, 3): _put(x, lp(_clap(), 3000), T + k * beat, 0.55 * inten)
    return _finish(lp(x + strings, 7500), 0.8, 1.8)

MUSIC = {'bed': 'music_bed', 'bounce': 'music_bounce', 'pulse': 'music_pulse', 'tension': 'music_tension', 'hype': 'music_hype', 'lofi': 'music_lofi', 'synthwave': 'music_synthwave', 'dance': 'music_dance', 'cinematic': 'music_cinematic'}

def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# music
# automatic choice by video type (scripts/pick_music.py): "music": "auto", no "music", or a library track id
_SK = next((Path(d) for d in (os.environ.get('SKILL_DIR', ''), str(Path.home() / '.claude/skills/animated-video-skill')) if d and (Path(d) / 'scripts/pick_music.py').exists()), None)
TRACK = None
if _SK:
    _r = subprocess.run([sys.executable, str(_SK / 'scripts/pick_music.py'), str(P), '--json'], capture_output=True, text=True, env={**os.environ, 'SKILL_DIR': str(_SK)})
    if _r.returncode: sys.exit(_r.stderr or _r.stdout or 'pick_music failed')
    TRACK = json.loads(_r.stdout.strip().splitlines()[-1]) or None
mus = TRACK['file'] if TRACK else script.get('music') or 'auto'
if mus == 'auto': sys.exit('mix: "music": "auto" needs the skill (scripts/pick_music.py and the music libraries): set SKILL_DIR')
if TRACK: print(f"music auto-pick: {TRACK['track']} ({TRACK['title']}) for a {TRACK['type'] or 'chosen'} video")
STYLE = (P / '.style').read_text().strip() if (P / '.style').exists() else 'varun-style-1'
LIB = None
CAT = {}
if mus and mus != 'none':
    m = globals()[MUSIC[mus]]() if mus in MUSIC else None
    if m is None and mus in CAT:                                                 # offline library mp3 (no synthesis at video time)
        a = load_audio(LIB / 'tracks' / (mus + '.mp3')).mean(1)
        if len(a) < N: a = np.tile(a, int(np.ceil(N / len(a))))
        m = a[:N].copy(); m *= db(-30) / (np.sqrt(np.mean(m ** 2)) + 1e-9) / db(-18); fo = int(1.3 * SR); m[-fo:] *= np.linspace(1, 0, fo)
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db(-18 if voice is not None else -14)
    if TRACK:                                                                    # one level for every library track
        m *= db(-30) / (np.sqrt(np.mean(m ** 2)) + 1e-9)
        if not LOOP: fo = int(1.3 * SR); m[-fo:] *= np.linspace(1, 0, fo)[:, None]
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.35 * np.clip(lev * 3, 0, 1))[:, None]
    if LOOP:                                                                     # the music running past the end crossfades into the opening
        xf = int(1.0 * SR); w = np.linspace(0, np.pi / 2, xf)[:, None]; m[:xf] = m[:xf] * np.sin(w) + m[LOOP_N:LOOP_N + xf] * np.cos(w); m[LOOP_N:] = 0
    mix += m
# effects
# real recorded effects (scripts/real_sfx.py, references/REAL_SFX.md): they replace the built-in sound of the cues they voiced
REAL = None
if (P / 'data/sfx_real.json').exists() and (P / 'data/sfx_real.wav').exists():
    info = json.loads((P / 'data/sfx_real.json').read_text())
    if info.get('cues_md5') == hashlib.md5((P / 'data/cues.json').read_bytes()).hexdigest(): REAL = info
    else: print('the sound effects track is older than data/cues.json: ignored (run scripts/real_sfx.py again)')
for ci, c in enumerate(cj['cues']):
    if REAL and ci in REAL['voiced']: continue
    fn = FX.get(c['type'])
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    x = fn(**({'d': c['dur']} if c.get('dur') else {}))
    x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
if REAL:                                                                         # the real track starts REAL['lead'] s before 0
    r = load_audio(P / 'data/sfx_real.wav'); r = r * db(REAL.get('peak_db', -9)) / (np.abs(r).max() + 1e-9); L = int(REAL['lead'] * SR)
    body = r[L:L + N]; mix[:len(body)] += body
    if LOOP: mix[LOOP_N - L:LOOP_N] += r[:L]                                     # its build-up before frame 0 ends the loop
if LOOP:                                                                         # effects ringing past the end carry into the start
    tail = mix[LOOP_N:].copy(); mix = mix[:LOOP_N]; mix[:len(tail)] += tail; DUR = DUR_REAL
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {TRACK['track'] if TRACK else mus} · {len(cj['cues'])} cues")
