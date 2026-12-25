#!/bin/bash
# One command from a finished script.json + src/shots.js to an MP4 (everything after "write the shots"):
#   bash SKILL/scripts/make_video.sh <project-folder> [--sheet-only] [--no-voice]
# voice -> word timing -> check -> cues -> sound effects (optional source) -> mix -> contact sheet (review/all.jpg)
# -> video (renders/<folder-name>.mp4) -> thumbnails -> watermark -> loudness master -> QA -> delivery folder
# Stops at the first failure. --sheet-only stops after the contact sheet so you can QA before the long render.
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; export SKILL_DIR="$SKILL"; source "$SKILL/scripts/winpath.sh"; PY="$SKILL/scripts/py"
P="${1:?usage: make_video.sh <project-folder> [--sheet-only] [--no-voice]}"; shift || true
source "$SKILL/scripts/projects.sh"; deny_old "$P"
cd "$P"; mkdir -p renders review; NAME="$(basename "$(pwd)")"
if [[ " $* " == *" --no-voice "* ]]; then "$PY" "$SKILL/scripts/estimate.py" .; else "$PY" "$SKILL/scripts/voice.py" . && "$PY" "$SKILL/scripts/words.py" .; fi
"$PY" "$SKILL/scripts/hook_check.py" . || echo "WARN: hook check failed to run"
node tools/capture.mjs check | tee review/check.txt | tail -3; grep -q "CHECK OK" review/check.txt
node tools/capture.mjs cues
"$PY" "$SKILL/scripts/real_sfx.py" . || echo "WARN: sound effects step failed, using the built-in ones"
"$PY" tools/mix.py .
node tools/capture.mjs sheet review/all.jpg 1 10
[[ " $* " == *" --sheet-only "* ]] && { echo "contact sheet: $(pwd)/review/all.jpg (read it, fix, then run again without --sheet-only)"; exit 0; }
node tools/capture.mjs video "renders/$NAME.mp4"
node "$SKILL/scripts/make_thumbs.mjs" . || echo "WARN: thumbnails failed"   # 5 thumbnails, always (from the clean video)
bash "$SKILL/scripts/watermark.sh" . || echo "WARN: watermark failed"   # small logo, bottom-right, always
bash "$SKILL/scripts/master.sh" . || echo "WARN: loudness master failed, the sound is unmastered"   # -14 LUFS
"$PY" "$SKILL/scripts/qa.py" . || echo "WARN: QA FAILED: fix what renders/QA.txt lists before reporting"
bash "$SKILL/scripts/export.sh" "$(pwd)" || echo "WARN: export to the delivery folder failed"   # final video + thumbnails only
echo "DONE: $(pwd)/renders/$NAME.mp4"
