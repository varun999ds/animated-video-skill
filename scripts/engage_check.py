"""Measured checks on length (45 s unless target_seconds), story parts (references/STORY.md), pacing, the ending question and publish text (references/ENGAGEMENT.md).
Warnings only. hook_check.py and qa.py run it; it needs script.json, data/lines.json and data/words.json.
"""
import json, re
from pathlib import Path

CAP, REVEAL, LINE, QUESTION_WORDS, TITLE, GAP = 45.0, 8.0, 4.0, 12, 60, 12.0
STOCK = ('now ask yourself', 'so ask yourself', 'ask yourself', 'now picture', 'picture this', 'now imagine', 'imagine this', 'so imagine', 'so just imagine')
JOINS = ('because', 'before', 'and', 'so', 'but', 'or', 'unless', 'until', 'since', 'if', 'case', 'when', 'while', 'after', 'which')
UNRELATED = ('roblox', 'gaming', 'games', 'automobile', 'funny', 'kids', 'quiz', 'brainteaser')


def engagement_checks(project):
    """-> [(ok, name, detail)]"""
    from hook_check import find, norm
    P = Path(project)
    S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    lf, wf = P / 'data/lines.json', P / 'data/words.json'
    if not S.get('lines') or not lf.exists() or not wf.exists():
        return [(False, 'engagement', 'not checked: script.json lines, data/lines.json or data/words.json missing')]
    T = json.loads(lf.read_text(encoding='utf-8'))
    words = json.loads(wf.read_text(encoding='utf-8'))
    tokens = [(n, w['s'], w['e']) for w in words for n in norm(w['w'])]
    dur, limit = T['duration'], min(59.0, float(S.get('target_seconds') or CAP))
    out = [(dur <= limit + 0.5, 'target length', f'{dur:.2f} s (target {limit:.0f} or less)')]
    longest = max(T['lines'], key=lambda l: l['end'] - l['start'])
    n = longest['end'] - longest['start']
    out.append((n <= LINE, 'longest line', f'line {longest["i"]} lasts {n:.2f} s (limit {LINE:.1f})'))

    E = S.get('engage') or {}
    for key in ('reveal', 'question'):
        phrase = E.get(key)
        name = 'first reveal' if key == 'reveal' else 'ending question'
        if not phrase:
            out.append((False, name, f'add "engage": {{"{key}": "..."}} to script.json (references/ENGAGEMENT.md)'))
            continue
        at = find(tokens, phrase)
        if not at:
            out.append((False, name, f'"{phrase}" is not in the narration'))
        elif key == 'reveal':
            out.append((at[0] <= REVEAL, name, f'starts at {at[0]:.2f} s (limit {REVEAL:.1f})'))
        else:
            count, said = len(phrase.split()), norm(phrase)
            problems = []
            if not any('?' in l['text'] for l in S['lines'][-3:-1]): problems.append('no "?" in the lines before the last')
            if not phrase.strip().endswith('?'): problems.append('does not end with "?"')
            if count > QUESTION_WORDS: problems.append(f'{count} words (limit {QUESTION_WORDS})')
            if not {'you', 'your', 'youd', 'or'} & set(said): problems.append('no "you" or "or": hard to answer')
            if at[0] < dur * 0.65: problems.append(f'asked at {at[0]:.2f} s, not at the end')
            out.append((not problems, name, '; '.join(problems) or f'asked at {at[0]:.2f} s'))

    last = S['lines'][-1]['text'].strip()
    said = norm(last)
    problems = []
    stock = next((p for p in STOCK if ' '.join(said).startswith(p)), None)
    if stock: problems.append(f'stock lead-in "{stock}": react to the answer and run into line 0')
    if re.search(r'[.?!]\W*$', last): problems.append('ends the sentence: leave it unfinished')
    if not 4 <= len(last.split()) <= 12: problems.append(f'{len(last.split())} words (use 4-12)')
    if not set(JOINS) & set(said): problems.append('no joining word (because, before, in case, and, so, unless)')
    out.append((not problems, 'loop bridge', '; '.join(problems) or f'"{last}" (read it with the question and line 0 aloud)'))

    Y = S.get('story') or {}
    opens = {}

    def starts(phrases):
        found = [(p, find(tokens, p)) for p in phrases if p]
        return [a[0] for _, a in found if a], [p for p, a in found if not a]

    kind = Y.get('kind')
    out.append((kind in ('real', 'imagined'), 'story', f'{kind} story' if kind in ('real', 'imagined') else
                'add "story": {"kind": "real" or "imagined", ...} to script.json (references/STORY.md)'))
    for key, name, need in (('example', 'practical example', 1), ('facts', 'shocking facts', 2), ('beats', 'story beats', 1)):
        v = Y.get(key) or []
        got, missing = starts([v] if isinstance(v, str) else v)
        opens[key] = got
        good = len(got) >= need and not missing
        out.append((good, name, f'at {", ".join(f"{t:.1f}" for t in got)} s' if good else
                    (f'not in the narration: "{missing[0]}"' if missing else f'{len(got)} marked in "story" (need {need})')))
    if opens.get('facts'):
        early, late = min(opens['facts']) <= REVEAL, max(opens['facts']) >= dur * 0.5
        out.append((early and late, 'fact spread', f'first {min(opens["facts"]):.1f} s (by {REVEAL:.0f}), last {max(opens["facts"]):.1f} s (past the middle)'))
    marks = [0.0, dur] + [t for v in opens.values() for t in v]
    for phrase in ((S.get('hook') or {}).get('payoff'), E.get('reveal'), E.get('question')):
        a = find(tokens, phrase) if phrase else None
        if a: marks.append(a[0])
    marks.sort()
    gap, at0 = max((b - a, a) for a, b in zip(marks, marks[1:]))
    out.append((gap <= GAP, 'beat gaps', f'longest stretch without a new beat {gap:.1f} s from {at0:.1f} s (limit {GAP:.0f})'))

    B = S.get('publish') or {}
    title, tags = (B.get('title') or '').strip(), B.get('hashtags') or []
    good = bool(title) and len(title) <= TITLE and '#' not in title
    out.append((good, 'title', f'{len(title)} characters, no hashtags' if good else
                f'set "publish": {{"title": "..."}}: {TITLE} characters or fewer, no hashtags (now "{title}")'))
    narration = {t[0] for t in tokens}
    odd = [t for t in tags if t.lstrip('#').lower() in UNRELATED and t.lstrip('#').lower() not in narration
           and S.get('video_type') != 'gaming']
    good = 2 <= len(tags) <= 3 and not odd
    out.append((good, 'hashtags', ' '.join(tags) if good else
                (f'unrelated: {" ".join(odd)}' if odd else f'{len(tags)} set in "publish" (use 2-3 that describe the video)')))
    return out
