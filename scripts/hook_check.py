"""Measured checks on the 5-second hook (references/HOOK.md). Warnings only: it cannot judge catchiness or truth.

  scripts/py scripts/hook_check.py <project>        needs script.json and data/words.json (qa.py also runs these)
"""
import json, re, sys
from pathlib import Path

from engage_check import engagement_checks

LIMIT = 5.0
FILLERS = ('hey', 'hi', 'hello', 'welcome', 'today', 'so today', 'in this video', 'in todays video', 'have you ever',
           'did you ever', 'lets talk', 'guys')


def norm(text):
    return [w for w in (re.sub(r'[^a-z0-9]+', '', t.lower()) for t in re.split(r'[\s\-]+', text)) if w]


def find(tokens, phrase):
    """(start, end) seconds of the first place the phrase is spoken, else None. tokens: [(word, s, e)]"""
    p = norm(phrase)
    for i in range(len(tokens) - len(p) + 1):
        if p and [t[0] for t in tokens[i:i + len(p)]] == p:
            return tokens[i][1], tokens[i + len(p) - 1][2]
    return None


def hook_checks(project):
    """-> [(ok, name, detail)]"""
    P = Path(project)
    S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    wf = P / 'data/words.json'
    if not S.get('lines') or not wf.exists():
        return [(False, 'hook', 'not checked: script.json lines or data/words.json missing')]
    words = json.loads(wf.read_text(encoding='utf-8'))
    tokens = [(n, w['s'], w['e']) for w in words for n in norm(w['w'])]
    if not tokens:
        return [(False, 'hook', 'not checked: no words')]
    end = tokens[-1][2]
    out = [(tokens[0][1] <= 0.5, 'hook starts', f'first word at {tokens[0][1]:.2f} s (limit 0.5)')]
    first = S['lines'][0]['text']
    n = len(first.split())
    out.append((n <= 10, 'hook length', f'line 0 has {n} words (limit 10)'))
    opening = ' '.join(norm(first))
    bad = next((f for f in FILLERS if (opening + ' ').startswith(f + ' ')), None)
    out.append((not bad, 'hook opener', f'starts with filler "{bad}"' if bad else 'no filler opener'))
    H = S.get('hook') or {}
    for key in ('tease', 'payoff'):
        phrase = H.get(key)
        if not phrase:
            out.append((False, f'hook {key}', f'add "hook": {{"{key}": "..."}} to script.json (references/HOOK.md)'))
            continue
        at = find(tokens, phrase)
        if not at:
            out.append((False, f'hook {key}', f'"{phrase}" is not in the narration'))
        elif key == 'tease':
            out.append((at[1] <= LIMIT, 'hook tease', f'spoken by {at[1]:.2f} s (limit {LIMIT:.1f})'))
        else:
            out.append((at[0] >= end / 2, 'hook payoff', f'starts at {at[0]:.2f} s of {end:.2f} s (second half)'))
    return out


if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit('usage: hook_check.py <project>')
    for ok, name, detail in hook_checks(sys.argv[1]) + engagement_checks(sys.argv[1]):
        print(f"{'ok  ' if ok else 'WARN'}  {name:22s} {detail}".encode('ascii', 'replace').decode())
