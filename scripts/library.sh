#!/usr/bin/env bash
# The style library that ships inside this skill (library/): its status, its packages, and running its tools.
#   bash library.sh                       status; prints LIB=<path>
#   bash library.sh deps [voice] [music]  install its packages into library/ (core ~350 MB; voice and music only if needed)
#   bash library.sh run <command...>      run a library tool from the library folder, e.g.
#                                         bash library.sh run node core/render/still.mjs "<project>" 1.5 --size 1080x1920
# Renders with the Google Chrome already on this computer when there is one (PLAYWRIGHT_CHROME overrides).
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; source "$SKILL/scripts/winpath.sh"
export LEMO_OPUSCAR_HOME="$SKILL/library"
if [[ -z "${PLAYWRIGHT_CHROME:-}" ]]; then
  for c in "C:/Program Files/Google/Chrome/Application/chrome.exe" "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe" \
           "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" /usr/bin/google-chrome; do
    [[ -f "$c" ]] && { export PLAYWRIGHT_CHROME="$c"; break; }
  done
fi
if [[ "${1:-}" == run ]]; then shift; source "$SKILL/scripts/projects.sh"; deny_old "$PWD" "$@"; cd "$LEMO_OPUSCAR_HOME"; exec "$@"; fi
exec sh "$LEMO_OPUSCAR_HOME/plugin/skills/lemo-opuscar/scripts/setup.sh" "$@"
