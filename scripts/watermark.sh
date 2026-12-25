#!/usr/bin/env bash
# Small channel watermark on the bottom-RIGHT of every generated video (always applied by make_video.sh).
#   bash watermark.sh <project-folder> [video.mp4]
# Logo used: brand/watermark.png, else brand/logo_square.png, else any brand/*square*.png, brand/logo.png, brand/*logo*.png.
# No logo at all -> a text badge of script.json "title" is rendered with headless Chrome (ffmpeg drawtext crashes without fontconfig on Windows).
# Position/size: 130 px wide, 70% opacity, bottom-RIGHT but INSIDE the Reels/Shorts safe zone (150 px from the right edge, 360 px from the bottom) so the Instagram / YouTube Shorts buttons and caption never cover it; just below the captions (y 1340). Output stays H.264 High yuv420p BT.709 (an earlier version produced yuvj420p, which is wrong for uploads).
# The picture is capped at 16 Mb/s (about 2 MB per second at most) so grainy or noisy films do not export huge files. This is the last picture encode.
set -euo pipefail
P="${1:?usage: watermark.sh <project-folder> [video.mp4]}"
source "$(dirname "$0")/projects.sh"; deny_old "$P"
cd "$P"; NAME="$(basename "$(pwd)")"; V="${2:-renders/$NAME.mp4}"
deny_old "$V"
[[ -f "$V" ]] || { echo "no video: $V"; exit 1; }
WM=""; for f in brand/watermark.png brand/logo_square.png brand/*square*.png brand/logo.png brand/*logo*.png; do [[ -f "$f" ]] && { WM="$f"; break; }; done
if [[ -z "$WM" ]]; then
  mkdir -p brand
  TITLE="$(node -e "console.log((JSON.parse(require('fs').readFileSync('script.json','utf8')).title||'').split('(')[0].trim().toUpperCase())")"
  echo "<body style=\"margin:0;background:transparent\"><div style=\"display:inline-block;padding:14px 26px;font:900 54px Arial Black;color:#fff;background:#4A12C8;border:6px solid #FFE14D;border-radius:22px\">$TITLE</div>" > brand/_wm.html
  CH="${CHROME:-C:/Program Files/Google/Chrome/Application/chrome.exe}"; [[ -f "$CH" ]] || CH="C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"
  "$CH" --headless=new --disable-gpu --default-background-color=00000000 --window-size=900,120 --screenshot="$(cygpath -w "$PWD")\\brand\\watermark.png" "file:///$(cygpath -m "$PWD")/brand/_wm.html" >/dev/null 2>&1
  WM=brand/watermark.png
fi
ffmpeg -v error -y -i "$V" -i "$WM" -filter_complex "[1:v]scale=130:-1,format=rgba,colorchannelmixer=aa=0.7[w];[0:v][w]overlay=W-w-150:H-h-360,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 17 -maxrate 16M -bufsize 32M -profile:v high -level 4.2 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "renders/_wm.mp4"
mv -f "renders/_wm.mp4" "$V"; echo "watermark applied (bottom-right) with $WM: $V"
