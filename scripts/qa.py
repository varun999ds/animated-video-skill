"""Measured checks on the finished video, before anyone is told it is ready.

  scripts/py scripts/qa.py <project> [video.mp4]      -> renders/QA.txt (make_video.sh runs it)

FAIL = the file breaks a binding standard. WARN = look at it. Exit code 1 if anything FAILs.
It measures; it does not watch or listen. Frames and sound still need a person's eyes and ears.
"""
import json, re, subprocess, sys
from pathlib import Path

from engage_check import engagement_checks
from detail_check import detail_checks
from hook_check import hook_checks

results = []


def check(ok, name, detail, level='FAIL'):
    results.append((('ok' if ok else level), name, detail))


def run(*cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    return r.stdout + r.stderr


def frame(video, n, size=(270, 480)):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), '-vf', f'select=eq(n\\,{n}),scale={size[0]}:{size[1]}',
                          '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return raw


def main():
    if len(sys.argv) < 2: sys.exit('usage: qa.py <project> [video.mp4]')
    P = Path(sys.argv[1]).resolve()
    V = Path(sys.argv[2]) if len(sys.argv) > 2 else P / 'renders' / f'{P.name}.mp4'
    if not V.exists(): sys.exit(f'qa: no video: {V}')
    S = json.loads((P / 'script.json').read_text(encoding='utf-8'))

    info = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(V)))
    v = next(s for s in info['streams'] if s['codec_type'] == 'video')
    a = next((s for s in info['streams'] if s['codec_type'] == 'audio'), None)
    dur = float(info['format']['duration'])
    fmt = (v['codec_name'], v['width'], v['height'], v['r_frame_rate'], v['pix_fmt'], v.get('color_space'))
    check(fmt == ('h264', 1080, 1920, '30/1', 'yuv420p', 'bt709'), 'picture format', ' '.join(map(str, fmt)))
    check(bool(a) and a['codec_name'] == 'aac' and a['sample_rate'] == '48000', 'sound format',
          f"{a['codec_name']} {a['sample_rate']}" if a else 'no sound')
    cap = min(59.0, float(S.get('target_seconds') or 45))    # 45 s unless the owner asked for another length
    check(dur <= cap + 0.5, 'length', f'{dur:.2f} s (limit {cap:.0f})')
    if a:
        check(abs(float(a['duration']) - float(v['duration'])) <= 0.05, 'sound matches picture',
              f"picture {float(v['duration']):.3f} s, sound {float(a['duration']):.3f} s")
        out = run('ffmpeg', '-hide_banner', '-nostats', '-i', str(V), '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-')
        summary = out[out.rfind('Summary:'):]
        lufs = float(re.search(r'I:\s+(-?[\d.]+) LUFS', summary).group(1))
        peak = float(re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', summary).group(1))
        check(abs(lufs + 14) <= 1.0, 'loudness', f'{lufs} LUFS (target -14)', 'WARN')
        check(peak <= -0.5, 'true peak', f'{peak} dBFS (limit -0.5)', 'WARN')
    black = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)',
                       run('ffmpeg', '-hide_banner', '-nostats', '-i', str(V), '-vf', 'blackdetect=d=0.1:pix_th=0.06', '-an', '-f', 'null', '-'))
    check(not black, 'black frames', ', '.join(f'{x}-{y} s' for x, y in black) or 'none', 'WARN')

    main_js = P / 'src/main.js'
    native = main_js.exists() and 'LOOP_X' in main_js.read_text(encoding='utf-8', errors='ignore')
    if S.get('loop') is True or (native and S.get('loop', True)):          # library films say "loop": true themselves
        # the lower third is left out: the first and last captions differ by design
        first, last = (frame(V, n)[: 270 * 300] for n in (0, int(v['nb_frames']) - 1))
        diff = sum(abs(x - y) for x, y in zip(first, last)) / max(1, len(first))
        check(bool(first) and diff <= 6, 'loop picture', f'first and last frame differ by {diff:.1f} of 255 (limit 6)')
        if S.get('lines'):
            end = S['lines'][-1]['text'].strip()
            check(not re.search(r'[.?!]\W*$', end), 'loop sentence', f'"{end[-40:]}" + "{S["lines"][0]["text"][:40]}"', 'WARN')

    words_file = P / 'data/words.json'
    if words_file.exists():
        words = json.loads(words_file.read_text(encoding='utf-8'))
        span = words[-1]['e'] - words[0]['s'] if len(words) > 1 else 0
        rate = len(words) / span if span else 0
        check(rate <= 3.6, 'speaking pace', f'{rate:.1f} words per second (limit 3.6)', 'WARN')
    heard = P / 'data/voice_check.json'
    if heard.exists():
        missed = json.loads(heard.read_text(encoding='utf-8'))['not_heard']
        check(len(missed) <= 2, 'voice matches script',
              ('not heard as written: ' + ', '.join(missed[:12])) if missed else 'every word heard', 'WARN')
    for ok, name, detail in hook_checks(P) + engagement_checks(P) + detail_checks(V):
        check(ok, name, detail, 'WARN')
    check(bool(S.get('sources')), 'sources listed', f'{len(S.get("sources") or [])} in script.json', 'WARN')
    thumbs = [P / 'renders' / f'thumbnail_{i}.png' for i in range(1, 6)]
    check(all(t.exists() for t in thumbs), 'thumbnails', f'{sum(t.exists() for t in thumbs)} of 5 files')

    text = '\n'.join(f'{state:4s}  {name:22s} {detail}' for state, name, detail in results)
    fails = sum(s == 'FAIL' for s, _, _ in results); warns = sum(s == 'WARN' for s, _, _ in results)
    text += f'\nQA {"FAILED" if fails else "PASSED"}: {fails} fail, {warns} warn. Not checked: how it looks and sounds.'
    (V.parent / 'QA.txt').write_text(text + '\n', encoding='utf-8')
    print(text.encode('ascii', 'replace').decode())
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
