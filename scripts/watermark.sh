#!/usr/bin/env bash
# Small channel watermark on the bottom-RIGHT of every generated video (always applied by make_video.sh).
#   bash watermark.sh <project-folder> [video.mp4]
# Logo used: brand/watermark.png, else brand/logo_square.png, else any brand/*square*.png, brand/logo.png, brand/*logo*.png (all in the project).
# No logo in the project -> the channel's own templates/brand/watermark.png from the skill folder.
# Position/size: 130 px wide, 70% opacity, bottom-RIGHT but INSIDE the Reels/Shorts safe zone (150 px from the right edge, 360 px from the bottom) so the Instagram / YouTube Shorts buttons and caption never cover it; just below the captions (y 1340). Output stays H.264 High yuv420p BT.709 (an earlier version produced yuvj420p, which is wrong for uploads).
# The picture is capped at 16 Mb/s (about 2 MB per second at most) so grainy or noisy films do not export huge files. This is the last picture encode.
set -euo pipefail
P="${1:?usage: watermark.sh <project-folder> [video.mp4]}"
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
source "$SKILL/scripts/projects.sh"; deny_old "$P"
cd "$P"; NAME="$(basename "$(pwd)")"; V="${2:-renders/$NAME.mp4}"
deny_old "$V"
[[ -f "$V" ]] || { echo "no video: $V"; exit 1; }
WM=""; for f in brand/watermark.png brand/logo_square.png brand/*square*.png brand/logo.png brand/*logo*.png; do [[ -f "$f" ]] && { WM="$f"; break; }; done
WM="${WM:-$SKILL/templates/brand/watermark.png}"
ffmpeg -v error -y -i "$V" -i "$WM" -filter_complex "[1:v]scale=130:-1,format=rgba,colorchannelmixer=aa=0.7[w];[0:v][w]overlay=W-w-150:H-h-360,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 17 -maxrate 16M -bufsize 32M -profile:v high -level 4.2 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "renders/_wm.mp4"
mv -f "renders/_wm.mp4" "$V"; echo "watermark applied (bottom-right) with $WM: $V"
