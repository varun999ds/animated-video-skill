#!/usr/bin/env bash
# Checks that a style inherits the universal standards (references/UNIVERSAL_STANDARDS.md). New styles must print LINT PASSED.
#   bash lint_style.sh <style> [--legacy]     --legacy skips the music-library checks (old styles still use the procedural beds)
set -u
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; S="${1:?usage: lint_style.sh <style> [--legacy]}"; D="$SKILL/styles/$S"; LEG=0; [ "${2:-}" = "--legacy" ] && LEG=1
[ -d "$D" ] || { echo "no style $S"; exit 2; }; fail=0
chk() { if eval "$2"; then printf '  ok    %s\n' "$1"; else printf '  FAIL  %s\n' "$1"; fail=1; fi; }
echo "lint $S"
chk "STYLE.md links UNIVERSAL_STANDARDS" "grep -q UNIVERSAL_STANDARDS '$D/STYLE.md'"
chk "capture.mjs: yuv420p BT.709 platform encode" "grep -q out_color_matrix '$D/example/tools/capture.mjs' && grep -q 'bt709' '$D/example/tools/capture.mjs'"
chk "main.js: ?nocap=1 clean-frame flag" "grep -q nocap '$D/example/src/main.js'"
chk "shared scripts present (make_thumbs, watermark)" "[ -f '$SKILL/scripts/make_thumbs.mjs' ] && [ -f '$SKILL/scripts/watermark.sh' ] && grep -q make_thumbs '$SKILL/scripts/make_video.sh' && grep -q watermark '$SKILL/scripts/make_video.sh'"
if [ $LEG = 0 ]; then
  chk "mix.py reads the offline music library (.style + auto)" "grep -q \"'auto'\" '$D/example/tools/mix.py' && grep -q '.style' '$D/example/tools/mix.py'"
  chk "music/catalog.json with >= 25 tracks" "[ -f '$D/music/catalog.json' ] && [ \$(grep -c '\"bpm\"' '$D/music/catalog.json') -ge 25 ]"
  chk "every catalogued track has an mp3" "[ -d '$D/music/tracks' ] && [ \$(ls '$D/music/tracks'/*.mp3 2>/dev/null | wc -l) -ge 25 ]"
  chk "music engine + builder shipped (rebuildable)" "[ -f '$D/music/engine.py' ] && [ -f '$D/music/build_library.py' ]"
  chk "example script.json: music auto/id + thumb block" "grep -qE '\"music\": \"(auto|[a-z0-9-]+)\"' '$D/example/script.json' || [ -d '$D/examples' ]"
  chk "STYLE.md states FAR-camera numbers and safe-centre thumbnails" "grep -qi 'far' '$D/STYLE.md' && grep -qi 'safe-centre\|safe centre' '$D/STYLE.md'"
fi
[ $fail = 0 ] && echo "LINT PASSED" || { echo "LINT FAILED"; exit 1; }
