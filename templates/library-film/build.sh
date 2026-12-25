#!/bin/sh
# usage: sh build.sh            full build (quiet: log in out/build.log)
# One command: events -> score and mix -> frames -> mux -> finish (watermark, thumbnails, loudness, QA, export)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); command -v cygpath >/dev/null && HERE=$(cygpath -m "$HERE")
SKILL="${SKILL:-$HOME/.claude/skills/animated-video-skill}"
LIBSH="$SKILL/scripts/library.sh"
export SKILL_DIR="$SKILL"
. "$SKILL/scripts/projects.sh"; deny_old "$HERE"
mkdir -p "$HERE/out"
{
bash "$LIBSH" run node core/render/events.mjs "$HERE"
bash "$SKILL/scripts/py" "$SKILL/scripts/real_sfx.py" "$HERE" || echo "WARN: sound step failed, using the built-in sounds"
bash "$LIBSH" run .venv/Scripts/python.exe "$HERE/mix.py"
bash "$LIBSH" run node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --out "$HERE/out/video.mp4"
bash "$LIBSH" run env LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/film.mp4" 30 0
# clean thumbnail backgrounds (no captions)
mkdir -p "$HERE/thumb"
i=1; for t in $(node -e "console.log(require('$HERE/script.json').thumb.frames.join(' '))" | tr -d '\r'); do
  bash "$LIBSH" run node core/render/still.mjs "$HERE" "$t" --size 1080x1920 --q nocap=1 --out "$HERE/thumb/clean" --prefix "c${i}_"
  ffmpeg -v error -y -i "$HERE/thumb/clean/c${i}_$t.jpg" -frames:v 1 -update 1 "$HERE/thumb/bg$i.png"; i=$((i+1))
done
KEEP_BG=1 bash "$SKILL/scripts/finish.sh" "$HERE" out/film.mp4
} > "$HERE/out/build.log" 2>&1 || { tail -25 "$HERE/out/build.log"; exit 1; }
grep -E "^(music|sound effects|FAIL|WARN|QA |exported|DONE)" "$HERE/out/build.log"
