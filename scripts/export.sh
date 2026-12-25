#!/usr/bin/env bash
# Delivery folder: copies the FINAL video and thumbnails (nothing else) of a project to
#   <output root>/<date>-<video-name>/video/<video-name>.mp4
#   <output root>/<date>-<video-name>/thumbnails/thumbnail_*.png + poster_*.png
# <date> = DDMonYYYY (e.g. 29Nov2026) of the video's first export, kept in <project>/.created so later exports reuse the same folder.
#   bash export.sh <project-folder> [video-name]      (make_video.sh runs it; run it again after changing thumbnails)
# Output root: output/ beside the source repo, recorded by install_skill.sh (override with ANIMATED_VIDEO_OUTPUT).
# In the project folder only .created is written; everything else is only read.
set -euo pipefail
SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
P="${1:?usage: export.sh <project-folder> [video-name]}"; cd "$P"
SRC="$(basename "$(pwd)")"; NAME="${2:-$SRC}"
SKILL="$(dirname "$(dirname "$SELF")")"
ROOT="${ANIMATED_VIDEO_OUTPUT:-$(cat "$SKILL/.output-dir" 2>/dev/null || echo "$(dirname "$SKILL")/output")}"
case "$NAME" in AnimatedVideoSkill|.|..|*/*) echo "export: '$NAME' is not allowed as a video name" >&2; exit 2 ;; esac
V="renders/$SRC.mp4"; [[ -f "$V" ]] || { echo "export: no video: $(pwd)/$V" >&2; exit 1; }
source "$(cd "$(dirname "$SELF")" && pwd)/projects.sh"
D=""; [[ -f .created ]] && D="$(head -n 1 .created | tr -d '[:space:]')"
NEW_DATE=""; [[ "$D" =~ ^[0-9]{2}[A-Z][a-z]{2}[0-9]{4}$ ]] || { D="$(LC_ALL=C date +%d%b%Y)"; NEW_DATE=1; }
FOLDER="$D-$NAME"; [[ "$NAME" =~ ^[0-9]{2}[A-Z][a-z]{2}[0-9]{4}- ]] && FOLDER="$NAME"    # name already dated
OUT="$ROOT/$FOLDER"; deny_old "$OUT"
if [[ -n "$NEW_DATE" ]]; then deny_old "$(pwd)"; echo "$D" > .created; fi
mkdir -p "$OUT/video" "$OUT/thumbnails"
cp -f "$V" "$OUT/video/$NAME.mp4"
# drop thumbnails from an earlier export so the folder matches the project (only these two name patterns)
find "$OUT/thumbnails" -maxdepth 1 -type f \( -name 'thumbnail_*.png' -o -name 'poster_*.png' \) -delete
N=0
for f in renders/thumbnail_*.png renders/posters/poster_*.png; do [[ -f "$f" && "$f" != *_4x5.png && "$f" != *_16x9.png ]] && { cp -f "$f" "$OUT/thumbnails/"; N=$((N + 1)); }; done
echo "exported: $OUT/video/$NAME.mp4  +  $N thumbnail files in $OUT/thumbnails"
