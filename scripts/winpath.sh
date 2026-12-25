#!/bin/bash
# source this (Git Bash on Windows): puts the winget-installed Node, ffmpeg and Python on PATH for this shell.
#   source SKILL/scripts/winpath.sh
# Safe on Mac/Linux (does nothing there). Needed because a shell started before the install doesn't see the new PATH.
if [ -n "${LOCALAPPDATA:-}" ]; then
  L="$(cygpath "$LOCALAPPDATA" 2>/dev/null)"; PK="$L/Microsoft/WinGet/Packages"
  for d in "$PK"/OpenJS.NodeJS*/node-v*-win-x64 "$PK"/Gyan.FFmpeg*/ffmpeg-*/bin "$L"/Programs/Python/Python3*/ "$L"/Programs/Python/Python3*/Scripts; do [ -d "$d" ] && PATH="$d:$PATH"; done
  export PATH
fi
