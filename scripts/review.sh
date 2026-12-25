#!/usr/bin/env bash
# ONE small review image instead of many frames (keeps image tokens low).
#   bash review.sh <project>              library film: a still from the middle of each caption line half -> review/sheet.jpg
#   bash review.sh <project> 4.2,9.8      only these seconds (re-check after a fix)
#   bash review.sh <project> --final      from the finished MP4 (every 3 s) + the thumbnails -> review/sheet.jpg
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; source "$SKILL/scripts/winpath.sh"
P="$(cd "${1:?usage: review.sh <project> [seconds | --final]}" && pwd)"; command -v cygpath >/dev/null && P="$(cygpath -m "$P")"
source "$SKILL/scripts/projects.sh"; deny_old "$P"
R="$P/review"; mkdir -p "$R/f"; rm -f "$R"/f/*.jpg
[[ -n "${2:-}" ]] || "$SKILL/scripts/py" "$SKILL/scripts/hook_check.py" "$P" || echo "WARN: hook check failed to run"
if [[ "${2:-}" == --final ]]; then
  V="$P/renders/$(basename "$P").mp4"; D=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$V" | tr -d '\r')
  N=$(node -e "console.log(Math.ceil($D/3))" | tr -d '\r')
  ffmpeg -v error -y -i "$V" -vf "fps=1/3,scale=216:384,tile=6x$(( (N + 5) / 6 )):padding=4" -frames:v 1 "$R/sheet.jpg"
  A=(); F=""; for k in 1 2 3 4 5; do A+=(-i "$P/renders/thumbnail_$k.png"); done
  for k in 0 1 2 3 4; do F+="[$k]scale=360:640[a$k];"; done
  ffmpeg -v error -y "${A[@]}" -filter_complex "$F[a0][a1][a2][a3][a4]hstack=5" -frames:v 1 "$R/thumbs.jpg"
  echo "$R/sheet.jpg  $R/thumbs.jpg"; exit 0
fi
if [[ -n "${2:-}" ]]; then T="${2//,/ }"; else
  T=$(node -e "const L=require('$P/data/lines.json').lines;console.log(L.flatMap(l=>[.4,.9].map(k=>(l.start+(l.end-l.start)*k).toFixed(2))).join(' '))" | tr -d '\r'); fi
bash "$SKILL/scripts/library.sh" run node core/render/still.mjs "$P" $T --size 1080x1920 --out "$R/f" >/dev/null
i=0; for t in $T; do i=$((i + 1)); mv "$R/f/t_$t.jpg" "$R/f/$(printf '%03d' $i).jpg"; done
C=$(( i < 6 ? i : 6 ))
ffmpeg -v error -y -i "$R/f/%03d.jpg" -vf "scale=216:384,tile=${C}x$(( (i + C - 1) / C )):padding=4" -frames:v 1 "$R/sheet.jpg"
echo "$R/sheet.jpg  (left to right: $T)"
