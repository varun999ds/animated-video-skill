"""Measured detail / punch check on the FINAL video (owner rule 2026-12-02, references/DETAIL.md): looks for hazy, flat, washed-out frames.
Samples a frame every ~2 s, scaled down, and measures per frame:
  contrast  luma spread (98th minus 2nd percentile, 0-255): low = foggy, cloudy, flat
  colour    mean saturation of the lit pixels (0-1): low = dull, grey
  edges     mean absolute neighbour difference (0-255): low = soft, blurry, no fine detail
Warnings only (some looks are dark, soft or grey ON PURPOSE: say so in the report). qa.py runs it.

  scripts/py scripts/detail_check.py <video.mp4>        prints the numbers per sample
"""
import subprocess, sys
from pathlib import Path

W, H = 180, 320
CONTRAST_MIN, COLOUR_MIN, EDGES_MIN, SHARE, LIFTED = 95.0, 0.30, 2.4, 0.4, 90.0


def samples(video, every=2.0):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(video), '-vf', f'fps=1/{every},scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    import numpy as np
    n = len(raw) // (W * H * 3)
    return [(i * every, np.frombuffer(raw[i * W * H * 3:(i + 1) * W * H * 3], dtype=np.uint8).reshape(H, W, 3).astype(np.float32)) for i in range(n)]


def measure(img):
    import numpy as np
    body = img[: int(H * 0.72)]                                   # the lower part holds the captions
    luma = body @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    lo, hi = np.percentile(luma, [2, 98])
    mx, mn = body.max(axis=2), body.min(axis=2)
    lit = mx > 60
    sat = float(((mx - mn) / np.maximum(mx, 1))[lit].mean()) if lit.any() else 0.0
    edges = float((np.abs(np.diff(luma, axis=1)).mean() + np.abs(np.diff(luma, axis=0)).mean()) / 2)
    return float(hi - lo), sat, edges, float(lo)


def detail_checks(video):
    """-> [(ok, name, detail)]"""
    try:
        S = samples(video)
    except Exception as e:                                          # no numpy or ffmpeg problem: say so, do not fail
        return [(True, 'detail', f'not measured ({e})')]
    if not S:
        return [(True, 'detail', 'not measured (no frames)')]
    rows = [(t, *measure(img)) for t, img in S]
    hazy = [t for t, c, s, e, lo in rows if c < CONTRAST_MIN or lo > LIFTED]       # flat, or no true dark anywhere (fog)
    dull = [t for t, c, s, e, lo in rows if s < COLOUR_MIN]
    soft = [t for t, c, s, e, lo in rows if e < EDGES_MIN]
    n = len(rows)
    out = []
    for name, bad, what in (('contrast', hazy, f'luma spread under {CONTRAST_MIN:.0f} or no true dark'), ('colour punch', dull, f'saturation under {COLOUR_MIN:.2f}'), ('fine detail', soft, f'edge detail under {EDGES_MIN}')):
        ok = len(bad) <= SHARE * n
        med = sorted(r[{'contrast': 1, 'colour punch': 2, 'fine detail': 3}[name]] for r in rows)[n // 2]
        out.append((ok, name, f'median {med:.2f} over {n} frames' if ok else
                    f'{len(bad)} of {n} frames {what} (at {", ".join(f"{t:.0f}" for t in bad[:8])} s): hazy or dull, see references/DETAIL.md; fine only if it is the look'))
    return out


if __name__ == '__main__':
    v = sys.argv[1]
    for t, img in samples(v):
        c, s, e, lo = measure(img)
        print(f'{t:5.1f} s  contrast {c:5.1f}  darkest {lo:5.1f}  colour {s:4.2f}  edges {e:4.2f}')
    for ok, name, detail in detail_checks(v):
        print(('ok   ' if ok else 'WARN ') + f'{name:14s} {detail}')
