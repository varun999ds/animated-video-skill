#!/usr/bin/env bash
# Start a library-style film from the shared template, so only script.json and film.js have to be written.
#   bash new_library_video.sh <style-slug> <short-name> [--dir <parent>]
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
USAGE="usage: new_library_video.sh <style-slug> <short-name> [--dir <parent>]   (slugs: references/STYLE_INDEX.md)"
STYLE="${1:?$USAGE}"; NAME="${2:?$USAGE}"; source "$SKILL/scripts/projects.sh"; PARENT="$PROJECTS"
[[ "${3:-}" == --dir ]] && PARENT="${4:?$USAGE}"
[[ -f "$SKILL/library/styles/$STYLE/STYLE.md" ]] || { echo "no library style '$STYLE'. $USAGE" >&2; exit 2; }
DST="$PARENT/$NAME"
deny_old "$DST"
[[ -e "$DST" ]] && { echo "$DST already exists: pick another name" >&2; exit 2; }
mkdir -p "$DST/brand" "$DST/data" "$DST/out"
cp -R "$SKILL/templates/library-film/." "$DST/"
[[ -f "$DST/kits/$STYLE.js" ]] || rm -rf "$DST/kits"
find "$DST/kits" -type f ! -name "$STYLE.js" -delete 2>/dev/null || true
echo "$STYLE" > "$DST/.library-style"
cp "$SKILL/library/styles/$STYLE/STYLE.md" "$DST/STYLE.md"      # read this copy: nothing under library/ needs opening
# the channel logo from the most recent project that has one
LOGO="$(ls -t "$PROJECTS"/*/brand/*square*.png "$OLD_PROJECTS"/*/brand/*square*.png 2>/dev/null | head -1 || true)"   # the old folder is only read
[[ -n "$LOGO" ]] && cp "$LOGO" "$DST/brand/"
echo "$DST"
echo "style notes: $DST/STYLE.md   kit: $([[ -d $DST/kits ]] && echo "kits/$STYLE.js" || echo none)"
echo "write script.json + film.js only, then: voice.py, words.py, review.sh, build.sh"
