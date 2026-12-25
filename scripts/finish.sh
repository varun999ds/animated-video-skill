#!/usr/bin/env bash
# Finishes a film made with a LIBRARY style the same way make_video.sh finishes a native one.
#   bash finish.sh <project-folder> <film.mp4>       (film path: absolute, or relative to the project)
# -> renders/<folder-name>.mp4 (1080x1920, 30 fps, BT.709) -> 5 thumbnails -> watermark -> -14 LUFS -> QA -> delivery folder
# The project needs script.json: {"title": "...", "thumb": {"hooks": [...], "frames": [t1, t2]}, "sources": [...], "loop": true}
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; source "$SKILL/scripts/winpath.sh"; PY="$SKILL/scripts/py"
P="${1:?usage: finish.sh <project-folder> <film.mp4>}"; F="${2:?usage: finish.sh <project-folder> <film.mp4>}"
source "$SKILL/scripts/projects.sh"; deny_old "$P"
cd "$P"; NAME="$(basename "$(pwd)")"; OUT="renders/$NAME.mp4"
[[ -f "$F" ]] || { echo "finish: no film: $F" >&2; exit 1; }
[[ -f tools/capture.mjs ]] && { echo "finish: this is a native-style project: use make_video.sh" >&2; exit 2; }
[[ -f script.json ]] || { echo "finish: script.json is missing (title, thumb, sources: see references/LIBRARY_STYLES.md)" >&2; exit 2; }
[[ "$F" -ef "$OUT" ]] && { echo "finish: the film must not be $OUT itself (keep the source render elsewhere, e.g. out/)" >&2; exit 2; }
probe() { ffprobe -v error -select_streams "$1" -show_entries "stream=$2" -of default=nw=1:nk=1 "$F" | tr -d '\r' | head -1; }
W=$(probe v:0 width); H=$(probe v:0 height); R=$(probe v:0 r_frame_rate)
(( W * 16 == H * 9 )) || { echo "finish: the film is ${W}x${H}, not 9:16: render it again with --size 1080x1920 (nothing is cropped for you)" >&2; exit 2; }
[[ -n "$(probe a:0 codec_name)" ]] || { echo "finish: the film has no sound" >&2; exit 2; }
[[ "$R" == "30/1" ]] || echo "WARN: the film is $R fps and will be converted to 30: render with --fps 30 for smooth motion"
mkdir -p renders data
ffmpeg -v error -y -i "$F" -vn -ar 48000 -ac 2 data/mix.wav
ffmpeg -v error -y -i "$F" -vf "scale=1080:1920:out_color_matrix=bt709:out_range=tv,fps=30,format=yuv420p" -c:v libx264 -preset medium -crf 17 -maxrate 16M -bufsize 32M -profile:v high -level 4.2 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
node "$SKILL/scripts/make_thumbs.mjs" . || echo "WARN: thumbnails failed"
bash "$SKILL/scripts/watermark.sh" . || echo "WARN: watermark failed"
bash "$SKILL/scripts/master.sh" . || echo "WARN: loudness master failed, the sound is unmastered"
QA=0; "$PY" "$SKILL/scripts/qa.py" . || QA=1
(( QA )) && echo "WARN: QA FAILED: fix what renders/QA.txt lists before reporting"
bash "$SKILL/scripts/export.sh" "$(pwd)" || echo "WARN: export to the delivery folder failed"
echo "DONE: $(pwd)/$OUT"
