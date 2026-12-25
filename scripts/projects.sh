#!/usr/bin/env bash
# source this: sets PROJECTS (where working projects live) and deny_old (guards the folder the skill must not touch).
# OWNER RULE (2026-11-29): the skill never saves or deletes anything in ~/animated-video-skill. Reading it is fine.
#   PROJECTS = <Windows Temp>/animated-video-skill   (Mac/Linux: $TMPDIR or /tmp); override with ANIMATED_VIDEO_PROJECTS.
# Temp folders can be cleaned by the system: finished videos are safe in the delivery folder, working files may not be.
OLD_PROJECTS="$HOME/animated-video-skill"
if [ -n "${LOCALAPPDATA:-}" ] && command -v cygpath >/dev/null 2>&1; then _TMP="$(cygpath -m "$LOCALAPPDATA")/Temp"; else _TMP="${TMPDIR:-/tmp}"; fi
export PROJECTS="${ANIMATED_VIDEO_PROJECTS:-${_TMP%/}/animated-video-skill}"
_full() {   # absolute, normalised, lower case (Windows paths ignore case)
  if command -v cygpath >/dev/null 2>&1; then cygpath -alm -- "$1" 2>/dev/null || cygpath -am -- "$1"
  else case "$1" in /*) echo "$1" ;; *) echo "$PWD/$1" ;; esac; fi | tr '[:upper:]' '[:lower:]' | sed 's:/*$::'
}
# deny_old <path>...   exits with code 2 if any path is the protected folder or inside it
deny_old() {
  local old p a
  old="$(_full "$OLD_PROJECTS")"
  for a in "$@"; do
    [ -n "$a" ] || continue
    p="$(_full "$a")"
    case "$p/" in "$old"/*)
      echo "REFUSED: $a is inside $OLD_PROJECTS, where the skill never saves or deletes anything." >&2
      echo "Copy the project to $PROJECTS/<name> and work on the copy." >&2
      exit 2 ;;
    esac
  done
}
