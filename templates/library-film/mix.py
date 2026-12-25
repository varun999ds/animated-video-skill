# Score + foley + voice -> out/mix.wav; tails wrap so the film loops. Shared: set script.json "score", do not rewrite.
# Score and foley are synthesized unless the skill's sound step (scripts/real_sfx.py) left sounds in data/.
import hashlib, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
E = json.load(open(os.path.join(HERE, 'events.json')))
DUR, EV = E['dur'], E['ev']
N = int(round(DUR * SR))
rng = np.random.default_rng(7)

def tt(d): return np.arange(int(d * SR)) / SR
def add(buf, x, t, g=1.0, pan=0.0):
    i = int(round(t * SR)) % N
    idx = (i + np.arange(len(x))) % N                      # wrap: a tail past the end continues at the start
    np.add.at(buf[:, 0], idx, x * g * np.sqrt((1 - pan) / 2))
    np.add.at(buf[:, 1], idx, x * g * np.sqrt((1 + pan) / 2))
def env(x, a=0.004, r=0.02):
    n, m = int(a * SR), int(r * SR)
    x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def filt(x, kind, f): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments (struck bars and plucks) ----------
def marimba(m, d=0.6):
    t = tt(d); f = hz(m)
    return env(np.sin(2*np.pi*f*t)*np.exp(-t*7) + .28*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22) + .06*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*45))
def vibes(m, d=2.4):
    t = tt(d); f = hz(m)
    return env((np.sin(2*np.pi*f*t) + .12*np.sin(2*np.pi*f*4*t)*np.exp(-t*5)) * np.exp(-t*1.5) * (1 + .22*np.sin(2*np.pi*5.2*t)), .012, .2)
def bell(m, d=1.4):
    t = tt(d); f = hz(m)
    return env(np.sin(2*np.pi*f*t)*np.exp(-t*3) + .35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6) + .12*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*12))
def bass(m, d=0.7):
    t = tt(d); f = hz(m)
    return env(sum(a*np.sin(2*np.pi*f*k*t) for k, a in ((1, 1), (2, .45), (3, .18))) * np.exp(-t*4.5), .008, .08)

# ---------- score: whole bars over exactly one loop ----------
SC = json.load(open(os.path.join(HERE, 'script.json'), encoding='utf-8')).get('score', {})
BARS = max(1, round(DUR * SC.get('bpm', 100) / 240)); beat = DUR / (BARS * 4)
CH = SC.get('chords', [[50, [62, 66, 69, 73]], [47, [62, 66, 69, 71]], [43, [62, 67, 71, 74]], [45, [64, 69, 73, 76]]])   # [bass midi, 4 chord notes]
HUSH = [(e['t'], e['t'] + e.get('dur', 1), e.get('level', .2)) for e in EV if e['type'] == 'hush']   # near-silences before a reveal
def level(t): return min([lv for a, b, lv in HUSH if a <= t < b] or [1.0])
mus = np.zeros((N, 2))
for b in range(BARS):
    root, ch = CH[b % 4]; t0 = b * 4 * beat
    for k, m in enumerate(ch[:3]): add(mus, vibes(m), t0 + k * .018, .10 * level(t0), (k - 1) * .35)
    for j, bt in enumerate((0, 2, 3.5)): add(mus, bass(root + (12 if j == 2 else 0)), t0 + bt * beat, .30 * level(t0 + bt * beat) * (1 if j < 2 else .6))
    for s, idx in enumerate((0, 2, 1, 3, 2, 3, 1, 2)):
        t = t0 + s * beat / 2
        if b % 4 == 3 and s == 7: continue
        add(mus, marimba(ch[idx]), t, (.17 if s % 2 == 0 else .11) * level(t), .3 if s % 2 else -.3)
    for bt in (1, 3):                                      # shaker
        t = t0 + bt * beat; x = env(filt(rng.standard_normal(int(.09 * SR)), 'highpass', 6500) * np.exp(-tt(.09) * 40))
        add(mus, x, t, .05 * level(t), .15)

def load(name):                                            # any wav -> stereo float at SR
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, name), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2).astype(np.float64)

# sounds from real-sound / real-sfx / earshot: they replace the built-in foley of the events they voiced
REAL = None
if os.path.exists(os.path.join(HERE, 'data/sfx_real.json')):
    info = json.load(open(os.path.join(HERE, 'data/sfx_real.json')))
    if info['cues_md5'] == hashlib.md5(open(os.path.join(HERE, 'events.json'), 'rb').read()).hexdigest(): REAL = info
    else: print('the outside sound track is older than events.json: ignored (build.sh makes it again)')
if REAL and REAL.get('music'):                             # a real-sound design with music replaces the synthesized score
    m = load('data/music_real.wav')[:N]; mus = np.pad(m, ((0, N - len(m)), (0, 0))) * np.array([level(i / SR) for i in range(0, N, 480)]).repeat(480)[:N, None]

# ---------- library music chosen for the video type (scripts/pick_music.py) ----------
# "music": "auto" or none, or a library track id. "music": "score" keeps the synthesized score; "none" is silent.
want = json.load(open(os.path.join(HERE, 'script.json'), encoding='utf-8')).get('music') or 'auto'
SKILL = os.environ.get('SKILL_DIR') or os.path.expanduser('~/.claude/skills/animated-video-skill')
if want == 'none': mus = np.zeros((N, 2))
elif want != 'score' and not (REAL and REAL.get('music')):
    r = subprocess.run([sys.executable, os.path.join(SKILL, 'scripts/pick_music.py'), HERE, '--json'], capture_output=True, text=True, env={**os.environ, 'SKILL_DIR': SKILL})
    if r.returncode: sys.exit(r.stderr or r.stdout or 'pick_music failed')
    T = json.loads(r.stdout.strip().splitlines()[-1])
    f = T.get('file') or os.path.join(HERE, want)           # otherwise "music" is an audio file of the project
    m = load(f)
    xf = SR                                                 # 1 s: the music running past the end crossfades into the opening
    if len(m) < N + xf: m = np.tile(m, (int(np.ceil((N + xf) / len(m))), 1))
    w = np.linspace(0, np.pi / 2, xf)[:, None]
    mus = m[:N].copy(); mus[:xf] = mus[:xf] * np.sin(w) + m[N:N + xf] * np.cos(w)
    mus *= np.array([level(i / SR) for i in range(0, N + 479, 480)]).repeat(480)[:N, None]
    if T: print(f"music auto-pick: {T['track']} ({T['title']}) for a {T['type'] or 'chosen'} video")

# ---------- foley ----------
fx = np.zeros((N, 2))
def whoosh(d, f0=500, f1=2600):
    x = rng.standard_normal(int(d * SR)); u = np.linspace(0, 1, len(x))
    y = filt(x, 'lowpass', f0) * (1 - u) + filt(x, 'bandpass', [f1 * .6, f1 * 1.4]) * u
    return y * np.sin(np.pi * u) ** 2
def sweep(d, a, b, decay=0.0):
    t = tt(d); f = a * (b / a) ** (t / d)
    return env(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay), .01, .05)
for n, e in enumerate(EV):
    if REAL and n in REAL['voiced']: continue
    t, k, d = e['t'], e['type'], e.get('dur', .5)
    if k == 'whoosh': add(fx, whoosh(d + .1), t - .05, .22)
    elif k == 'pop': add(fx, sweep(.14, 330, 780, 22), t, .22)
    elif k == 'sparkle':
        for i, m in enumerate((86, 90, 93, 98)): add(fx, bell(m, .8), t + i * .07, .055, -.4 + i * .27)
    elif k == 'pluckLow': add(fx, marimba(50, 1.0), t, .32, -.2)
    elif k == 'pluckHigh': add(fx, marimba(81, .7), t, .22, .2)
    elif k == 'riser': add(fx, sweep(d, 160, 900) * np.linspace(0, 1, int(d * SR)) ** 2, t, .10); add(fx, whoosh(d, 300, 3500), t, .10)
    elif k == 'tick': add(fx, bell(93 + int(rng.integers(0, 6)), .35), t, .06, float(rng.uniform(-.5, .5)))
    elif k == 'slide': add(fx, sweep(d, 520, 240, 2), t, .09)
    elif k == 'zip': add(fx, sweep(d, 180, 260, .6) * np.sin(np.linspace(0, np.pi, int(d * SR))), t, .12, -.2)
    elif k == 'burst':
        add(fx, sweep(.3, 900, 200, 12), t, .25)
        for i in range(12): add(fx, bell(84 + (i * 5) % 15, .6), t + .02 + i * .035, .05, np.cos(i * .52))
    elif k == 'ding': add(fx, bell(86, 1.6), t, .22); add(fx, bell(93, 1.4), t + .08, .12)
    elif k == 'fall': add(fx, sweep(d, 1100, 230, .8), t, .09); add(fx, whoosh(d, 2400, 500), t, .16)
if REAL:                                                   # starts REAL['lead'] s before 0; lead and tail wrap round the loop
    r = load('data/sfx_real.wav'); r *= 10 ** ((REAL.get('peak_db', -9) - 3) / 20) / (np.abs(r).max() + 1e-9) / .55
    np.add.at(fx, (np.arange(len(r)) - int(REAL['lead'] * SR)) % N, r)

# ---------- voice ----------
sr, v = wavfile.read(os.path.join(HERE, 'data/narration.wav'))
v = v.astype(np.float64) / 32768
v = resample_poly(v, SR, sr)[:N]; v = np.pad(v, (0, N - len(v)))
v = filt(v, 'highpass', 70)
def follow(x, win):
    k = int(win * SR); c = np.cumsum(np.pad(x * x, (k // 2 + 1, k // 2)))
    return np.sqrt(np.maximum(c[k:] - c[:-k], 0) / k)[:len(x)]
lv = follow(v, .02); thr = .12
v *= np.where(lv > thr, (thr / np.maximum(lv, 1e-9)) ** .5, 1.0)       # gentle compression
speaking = follow(v, .25)
v *= .13 / np.sqrt(np.mean(v[speaking > .02] ** 2))

duck = 1 - .55 * np.clip(follow((speaking > .015).astype(float), .35), 0, 1)
def rms(x): return np.sqrt(np.mean(x ** 2)) + 1e-12
mus *= (.13 * 10 ** (-12 / 20)) / rms(mus)                  # music 12 dB under the voice, ducked further while it speaks
mus *= (duck / duck[speaking > .015].mean() * .75)[:, None]
mix = mus + fx * .55 + v[:, None] * np.sqrt(.5) * 1.35
mix = np.tanh(mix * 1.1) / 1.1
mix *= min(1, .89 / np.abs(mix).max())
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out/mix.wav'), SR, (mix * 32767).astype(np.int16))
band = lambda x: 20 * np.log10(rms(x))
print(f'out/mix.wav {DUR:.2f} s | voice {band(v[speaking > .02]):.1f} dB, music under voice {band(mus[speaking > .02]) :.1f} dB, effects {band(fx * .55):.1f} dB, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS')
