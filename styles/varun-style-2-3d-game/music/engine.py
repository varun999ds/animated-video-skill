"""Offline music engine for VarunStyle1: renders a library of 30 distinct tracks from small specs (numpy + scipy only, no samples, no AI, no network, no licences).
Used ONLY by build_library.py; videos just read the finished mp3s, so making a video costs no tokens and no synthesis time.
A track = spec dict (bpm, key, chord progression, drum patterns, bass/chord/lead styles, fx, arrangement)."""
import numpy as np
from scipy import signal

SR = 44100
rng = np.random.default_rng(7)
CH = dict(maj=[0, 4, 7, 12], min=[0, 3, 7, 12], min7=[0, 3, 7, 10], maj7=[0, 4, 7, 11], dom7=[0, 4, 7, 10], sus2=[0, 2, 7, 12], sus4=[0, 5, 7, 12], dim=[0, 3, 6, 9], pow=[0, 7, 12, 19], add9=[0, 4, 7, 14], m9=[0, 3, 7, 14], min6=[0, 3, 7, 9])
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 200) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), min(f1, SR / 2 - 200) / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def ex(n, rate): return np.exp(-np.linspace(0, rate, n))
def adsr(n, a=0.005, d=0.1, s=0.6, r=0.05):
    e = np.ones(n); na, nd, nr = int(a * SR), int(d * SR), int(r * SR); na = max(1, min(na, n))
    e[:na] = np.linspace(0, 1, na)
    if n > na: nd = min(nd, n - na); e[na:na + nd] = np.linspace(1, s, nd); e[na + nd:] = s
    if nr > 0 and n > nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def sw(f0, f1, d): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def saw(f, d, det=0.0): t = tt(d); return 2 * ((f * (1 + det) * t) % 1) - 1
def sq(f, d, duty=0.5): t = tt(d); return np.where(((f * t) % 1) < duty, 1.0, -1.0)
def tri(f, d): t = tt(d); return 2 * np.abs(2 * ((f * t) % 1) - 1) - 1
def sine(f, d): return np.sin(2 * np.pi * f * tt(d))
def put(x, s, t, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(x): return
    j = min(len(s), len(x) - i); x[i:i + j] += s[:j] * g


# ---------- drums ----------
def kick(kind):
    if kind == '808': return sw(95, 40, 0.7) * ex(int(0.7 * SR), 3.2) * 1.0
    if kind == 'house': return (sw(155, 48, 0.32) * ex(int(0.32 * SR), 6) + 0.1 * hp(noise(0.01), 3000)[:int(.01 * SR)].mean()) * 1.0
    if kind == 'soft': return sw(120, 48, 0.28) * ex(int(0.28 * SR), 6.5) * 0.85
    if kind == 'dnb': return sw(210, 52, 0.2) * ex(int(0.2 * SR), 7) * 1.0
    if kind == 'dist': return np.tanh(3 * sw(140, 42, 0.45) * ex(int(0.45 * SR), 4.5)) * 0.9
    return sw(175, 46, 0.24) * ex(int(0.24 * SR), 7.5) * 1.0                                        # punch
def snare(kind):
    n = noise(0.22)
    if kind == 'trap': return (bp(n, 2000, 9000) * ex(len(n), 11) * 0.7 + sine(240, 0.22) * ex(len(n), 14) * 0.35)
    if kind == 'boom': return (lp(n, 5000) * ex(len(n), 9) * 0.7 + sine(165, 0.22) * ex(len(n), 9) * 0.55)
    if kind == 'rim': return sine(1750, 0.05) * ex(int(0.05 * SR), 25) * 0.8 + bp(noise(0.05), 2500, 8000) * ex(int(0.05 * SR), 20) * 0.4
    if kind == 'dnb': return (bp(n, 1500, 9000) * ex(len(n), 8) * 0.8 + sine(205, 0.22) * ex(len(n), 12) * 0.5)
    return (bp(n, 1500, 7500) * ex(len(n), 9) * 0.75 + sine(190, 0.22) * ex(len(n), 12) * 0.45)       # snap
def clap(): return sum(np.concatenate([np.zeros(int(o * SR)), bp(noise(0.1), 900, 4200) * ex(int(0.1 * SR), 14)])[:int(.2 * SR)] if False else np.pad(bp(noise(0.1), 900, 4200) * ex(int(0.1 * SR), 14), (int(o * SR), int(.2 * SR) - int(o * SR) - int(0.1 * SR))) for o in (0, 0.011, 0.023)) * 0.45
def hat(o=False): d = 0.2 if o else 0.04; return hp(noise(d), 7000) * ex(int(d * SR), 8 if o else 38) * (0.2 if o else 0.16)
def shaker(): return hp(noise(0.07), 5500) * np.sin(np.pi * np.linspace(0, 1, int(0.07 * SR))) * 0.15
def cowbell(): d = 0.3; x = (sq(587, d) + sq(845, d)) * ex(int(d * SR), 8) * 0.18; return bp(x, 500, 3500)
def tom(f=150, d=0.4): return sw(f * 1.5, f * 0.7, d) * ex(int(d * SR), 6) * 0.8
def perc(f=330): return sw(f, f * 0.75, 0.12) * ex(int(0.12 * SR), 9) * 0.6
def conga(f=380): return (sw(f * 1.2, f, 0.18) * ex(int(.18 * SR), 11) + 0.2 * bp(noise(.03), 1200, 4000)[:int(.18 * SR)].mean()) * 0.6 if False else sw(f * 1.15, f, 0.18) * ex(int(0.18 * SR), 11) * 0.6
def crash(): return hp(noise(1.6), 4500) * ex(int(1.6 * SR), 3.5) * 0.25
def riser(d): n = noise(d); sweepf = np.linspace(0, 1, len(n)); return lp(n, 6000) * hp(n, 500) * 0 + bp(n, 600, 9000) * sweepf ** 2 * 0.3
def braam(f, d=1.6): x = (saw(f, d, 0.004) + saw(f, d, -0.006) + saw(f * 2, d, 0.003) * 0.6); x = lp(x, 500 + 2500 * ex(len(x), 1.5)[0]) if False else lp(x, 1400); return x * adsr(len(x), 0.05, 0.4, 0.7, 0.5) * 0.5


# ---------- tonal voices (f = Hz, d = seconds) ----------
def v_pluck(f, d): x = (tri(f, d) + 0.4 * saw(f, d)); return lp(x, 4200) * ex(len(x), 6) * 0.5
def v_bell(f, d): t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * ex(len(t), 10) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * ex(len(t), 14); return x * ex(len(t), 5) * 0.3
def v_marimba(f, d): t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * ex(len(t), 18); return x * ex(len(t), 8) * 0.55
def v_piano(f, d): t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * ex(len(t), 4) + 0.2 * np.sin(6 * np.pi * f * t) * ex(len(t), 7); return x * np.minimum(1, t / 0.004) * ex(len(t), 3.2) * 0.35
def v_rhodes(f, d): t = tt(d); x = np.sin(2 * np.pi * f * t + 1.2 * ex(len(t), 5) * np.sin(2 * np.pi * f * t)) + 0.3 * np.sin(2 * np.pi * f * 2 * t) * ex(len(t), 6); return x * np.minimum(1, t / 0.006) * ex(len(t), 2.4) * 0.35
def v_square(f, d): x = sq(f, d, 0.25 if f > 300 else 0.5); return lp(x, 5500) * adsr(len(x), 0.004, 0.08, 0.6, 0.04) * 0.3
def v_saw(f, d): x = saw(f, d, 0.005) + saw(f, d, -0.005); return lp(x, 3800) * adsr(len(x), 0.01, 0.15, 0.55, 0.08) * 0.28
def v_flute(f, d): t = tt(d); x = np.sin(2 * np.pi * f * t + 0.03 * np.sin(2 * np.pi * 5 * t)) + 0.15 * np.sin(4 * np.pi * f * t); return (x + 0.06 * lp(noise(d), 4000)) * adsr(len(t), 0.06, 0.1, 0.8, 0.12) * 0.3
def v_fm(f, d): t = tt(d); x = np.sin(2 * np.pi * f * t + 2.2 * ex(len(t), 6) * np.sin(2 * np.pi * f * 2 * t)); return x * ex(len(t), 4.5) * 0.35
def v_ukulele(f, d): x = tri(f, d) + 0.3 * sine(f * 2, d); return lp(x, 3000) * ex(len(x), 7) * 0.5
def v_guitar(f, d): x = saw(f, d) * 0.5 + tri(f * 2, d) * 0.2; return lp(x, 2600 + 1200 * 0) * ex(len(x), 5.5) * 0.45
def v_pizz(f, d): x = tri(f, d) + 0.3 * saw(f, d); return lp(x, 2200) * ex(len(x), 14) * 0.6
def v_strings(f, d): x = saw(f, d, 0.004) + saw(f, d, -0.004) + 0.5 * saw(f * 2, d, 0.002); return lp(x, 2600) * adsr(len(x), 0.25, 0.2, 0.85, 0.3) * 0.18
def v_organ(f, d): t = tt(d); x = sum(a * np.sin(2 * np.pi * f * h * t) for a, h in ((1, 1), (.5, 2), (.3, 3), (.2, 4))); return x * adsr(len(t), 0.01, 0.05, 0.8, 0.05) * 0.18
def v_pad(f, d): x = saw(f, d, 0.003) + saw(f, d, -0.004) + sine(f, d) * 0.8; return lp(x, 1800) * adsr(len(x), 0.5, 0.3, 0.8, 0.5) * 0.14
def v_supersaw(f, d): x = sum(saw(f, d, k * 0.004) for k in (-3, -2, -1, 0, 1, 2, 3)) / 5; return lp(x, 5000) * adsr(len(x), 0.01, 0.2, 0.8, 0.1) * 0.2
def v_vapor(f, d): x = saw(f, d, 0.012) + saw(f, d, -0.012) + saw(f * 0.5, d, 0.0); return lp(x, 1500) * adsr(len(x), 0.3, 0.2, 0.85, 0.4) * 0.15
def v_choir(f, d): t = tt(d); x = sum(a * np.sin(2 * np.pi * f * h * t + 0.02 * np.sin(2 * np.pi * 5.5 * t)) for a, h in ((1, 1), (.6, 2), (.35, 3), (.2, 5))); return lp(x, 2200) * adsr(len(t), 0.4, 0.3, 0.8, 0.5) * 0.13
def v_drone(f, d): x = saw(f, d, 0.002) + saw(f * 1.5, d, -0.002) * 0.5 + sine(f / 2, d); return lp(x, 700) * adsr(len(x), 1.5, 0.5, 0.9, 1.5) * 0.25
VOICE = dict(pluck=v_pluck, bell=v_bell, marimba=v_marimba, piano=v_piano, rhodes=v_rhodes, square=v_square, saw=v_saw, flute=v_flute, fm=v_fm, ukulele=v_ukulele, guitar=v_guitar, pizz=v_pizz,
             strings=v_strings, organ=v_organ, pad=v_pad, supersaw=v_supersaw, vapor=v_vapor, choir=v_choir, drone=v_drone)


def bass_note(style, f, d):
    n = int(d * SR)
    if style == '808': x = sw(f * 2.2, f, min(d, 0.9)) if False else np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-np.linspace(0, 25, n)))) / SR); return np.tanh(1.6 * x) * adsr(n, 0.003, 0.2, 0.8, 0.05) * ex(n, 1.6) * 0.9
    if style == 'saw': x = lp(saw(f, d, 0.003), 600 + 0 * f); return x * adsr(n, 0.005, 0.1, 0.8, 0.04) * 0.75
    if style == 'pluck': x = lp(saw(f, d) * 0.6 + sine(f, d), 900); return x * ex(n, 5) * 0.85
    if style == 'fm': t = tt(d); x = np.sin(2 * np.pi * f * t + 2.5 * np.sin(2 * np.pi * f * t) * ex(n, 5)); return x * adsr(n, 0.004, 0.15, 0.7, 0.05) * 0.8
    if style == 'reese': x = lp(saw(f, d, 0.006) + saw(f, d, -0.006) + saw(f * 0.5, d), 520); return x * adsr(n, 0.01, 0.1, 0.9, 0.05) * 0.6
    if style == 'upright': x = lp(tri(f, d) + 0.4 * sine(f * 2, d), 700); return x * ex(n, 4) * 0.95
    if style == 'slap': x = lp(sq(f, d, 0.3), 1400) * 0.5 + sine(f, d) * 0.6; return x * ex(n, 8) * 0.9
    if style == 'wobble': t = tt(d); x = saw(f, d, 0.004) + saw(f, d, -0.004); w = 0.5 + 0.5 * np.sin(2 * np.pi * 2.5 * t); y = np.zeros(n)
    if style == 'wobble':
        for k in range(0, n, 2048): y[k:k + 2048] = lp(x[k:k + 2048], 200 + 2800 * w[min(k, n - 1)] ** 2)
        return np.tanh(2 * y) * adsr(n, 0.005, 0.1, 0.9, 0.05) * 0.5
    return sine(f, d) * adsr(n, 0.01, 0.1, 0.85, 0.08) * 0.9                                      # sub


def render(spec, L=72.0, name=''):
    bpm = spec['bpm']; step = 60 / bpm / 4; bar = step * 16; nb = int(np.ceil(L / bar)) + 1; n = int((nb * bar + 3) * SR)
    key = spec.get('key', 57); prog = spec['prog']; bpc = spec.get('bpc', 1); sw_ = spec.get('swing', 0.0)
    enter = dict(pad=0, bass=1, drums=1, chords=0, lead=2, fx=1); enter.update(spec.get('enter', {}))
    G = dict(pad=1, bass=1, drums=1, chords=1, lead=1, fx=1); G.update(spec.get('gain', {}))
    D, DK = spec.get('drums', {}), spec.get('kind', {})
    lay = {k: np.zeros(n) for k in ('pad', 'bass', 'chords', 'lead', 'drums', 'kick', 'fx')}
    st = lambda b, s: b * bar + (s + (sw_ * 1.0 if s % 2 else 0.0)) * step
    cache = {}
    def cached(k, fn):
        if k not in cache: cache[k] = fn()
        return cache[k]
    for b in range(nb):
        off, typ = prog[(b // bpc) % len(prog)]; ct = [key + off + i for i in CH[typ]]; root = key + off; nxt = key + prog[((b // bpc) + 1) % len(prog)][0]
        # ---- pad (sustained) ----
        if spec.get('pad') and b >= enter['pad'] and b % bpc == 0:
            d = bar * bpc + 0.4
            for m in ct[:3] if spec.get('pad') != 'drone' else [root - 12]: put(lay['pad'], cached(('pad', spec['pad'], m, d), lambda m=m: VOICE[spec['pad']](mf(m), d)), b * bar)
        # ---- chords (rhythmic) ----
        cs = spec.get('chords')
        if cs and b >= enter['chords']:
            pats = cs['pat']; pat = pats[b % len(pats)]; shift = cs.get('oct', 0)
            for s, ch in enumerate(pat):
                if ch == '.': continue
                dd = step * (4 if ch == 'X' else cs.get('len', 1.6)); notes = ct[:3] if ch != 'X' else ct[:4]
                for m in notes: put(lay['chords'], cached(('ch', cs['style'], m + shift, dd), lambda m=m: VOICE[cs['style']](mf(m + shift), dd)), st(b, s))
        # ---- bass ----
        bs = spec.get('bass')
        if bs and b >= enter['bass']:
            pat = bs['pat'][b % len(bs['pat'])]; bo = bs.get('oct', -24)
            if bs['style'] == 'walk':
                seq = [root, ct[1], ct[2], nxt - 1 + (1 if (b % 2) else 0) * 0]
                for q, m in enumerate(seq): put(lay['bass'], cached(('w', m + bo, step * 3), lambda m=m: bass_note('upright', mf(m + bo), step * 3.6)), st(b, q * 4))
            else:
                for s, ch in enumerate(pat):
                    if ch == '.': continue
                    m = root + bo + ({'x': 0, 'X': 0, '5': 7, 'o': 12, '3': 3 if typ.startswith('min') else 4, '7': 10, 'u': -5}.get(ch, 0)); ln = step * bs.get('len', 1.8) * (2 if ch == 'X' else 1) * (bs.get('long', 1))
                    put(lay['bass'], cached(('b', bs['style'], m, ln), lambda m=m, ln=ln: bass_note(bs['style'], mf(m), ln)), st(b, s))
        # ---- lead / arp ----
        ls = spec.get('lead')
        if ls and b >= enter['lead']:
            pat = ls['pat'][b % len(ls['pat'])]; lo = ls.get('oct', 12)
            for s, ch in enumerate(pat):
                if ch == '.': continue
                k = '0123abcd'.index(ch) if ch in '0123abcd' else 0; m = ct[k % 4] + lo + (12 if k >= 4 else 0); dd = step * ls.get('len', 1.5)
                put(lay['lead'], cached(('l', ls['style'], m, dd), lambda m=m, dd=dd: VOICE[ls['style']](mf(m), dd)), st(b, s))
        # ---- drums ----
        if b >= enter['drums']:
            fill = (b % 4 == 3) and spec.get('fills', True)
            for nm, fn in (('k', lambda: kick(DK.get('k', 'punch'))), ('s', lambda: snare(DK.get('s', 'snap'))), ('c', clap), ('h', hat), ('o', lambda: hat(True)), ('r', lambda: snare('rim')), ('cb', cowbell),
                           ('t', lambda: tom(DK.get('tf', 150))), ('sh', shaker), ('pc', lambda: perc(DK.get('pf', 330))), ('cg', lambda: conga(DK.get('pf', 380)))):
                pat = D.get(nm)
                if not pat: continue
                pat = pat[b % len(pat)] if isinstance(pat, list) else pat
                s_ = cached(('d', nm), fn)
                for s, ch in enumerate(pat):
                    if ch == '.': continue
                    g = 1.0 if ch == 'X' else (0.55 if ch == 'g' else 0.85)
                    tgt = lay['kick'] if nm == 'k' else lay['drums']; put(tgt, s_, st(b, s), g * (0.8 + 0.2 * rng.random()))
            if fill and 'h' in D:
                for q in range(8): put(lay['drums'], cached(('d', 'h'), hat), st(b, 8 + q), 0.4 + 0.07 * q)
        # ---- fx: riser into every 8th bar, crash on it, extra ----
        if enter['fx'] <= b and spec.get('riser', True) and b % 8 == 7: put(lay['fx'], riser(bar), b * bar, 0.55 * 1.0)
        if b % 8 == 0 and b >= enter['drums'] and spec.get('crash', True): put(lay['fx'], cached(('crash',), crash), b * bar, 0.5)
        if spec.get('tick') and b >= 1:
            for s in range(0, 16, 2 if spec['tick'] == 'fast' else 4): put(lay['fx'], cached(('tick',), lambda: bp(noise(0.015), 2500, 6000) * ex(int(0.015 * SR), 12) * 0.5), st(b, s), 0.5)
        if spec.get('hit') and b % 4 == 0 and b >= 1: put(lay['fx'], braam(mf(key - 24), 1.8) if spec['hit'] == 'braam' else tom(70, 0.9), b * bar, 0.9)
    # ---- sidechain ----
    sc = spec.get('sc', 0.0)
    if sc and D.get('k'):
        kp = D['k'] if isinstance(D['k'], list) else [D['k']]; g = np.ones(n)
        for b in range(enter['drums'], nb):
            for s, ch in enumerate(kp[b % len(kp)]):
                if ch != '.':
                    i = int(st(b, s) * SR); r = int(0.28 * SR); j = min(r, n - i)
                    if j > 0: g[i:i + j] = np.minimum(g[i:i + j], np.linspace(1 - sc, 1, j) ** 1.4)
        for k in ('pad', 'chords', 'bass', 'lead'): lay[k] = lay[k] * g
    # ---- textures ----
    tx = np.zeros(n)
    if spec.get('vinyl'):
        tx += lp(noise(n / SR), 3500) * 0.012
        for _ in range(int(L * 6)): put(tx, hp(noise(0.004), 1500) * 0.35, rng.random() * L)
    if spec.get('rain'): tx += bp(noise(n / SR), 2500, 9000) * 0.022 * (0.7 + 0.3 * np.sin(np.linspace(0, 9, n)))
    if spec.get('hum'): tx += sine(55, n / SR)[:n] * 0.03 + lp(noise(n / SR), 300) * 0.05
    mix = sum(lay[k] * G.get(k, 1.0) * (1.0 if k not in ('kick',) else G['drums']) for k in lay) + tx
    # ---- stereo: haas-widen the pads/chords/lead a touch ----
    wide = (lay['pad'] + lay['chords'] * 0.6 + lay['lead'] * 0.5) * G['pad']; dl = int(0.011 * SR)
    Lc = mix + np.concatenate([np.zeros(dl), wide])[:n] * 0.35; Rc = mix + np.concatenate([wide[dl:], np.zeros(dl)])[:n] * 0.35
    out = np.stack([Lc, Rc], 1); out = lp(out.T, spec.get('lp', 9000), 2).T if True else out
    out = np.tanh(out * spec.get('drive', 1.15)); out = out[:int(L * SR)]
    out /= (np.abs(out).max() + 1e-9); fi, fo = int(0.15 * SR), int(3 * SR); out[:fi] *= np.linspace(0, 1, fi)[:, None]; out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return (out * 0.89).astype(np.float32)
