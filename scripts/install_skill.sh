#!/bin/bash
# Installs / refreshes this skill (and the style-builder skill) into ~/.claude/skills so Claude Code finds them in every session.
#   bash SKILL/scripts/install_skill.sh
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; DST="$HOME/.claude/skills"
mkdir -p "$DST/animated-video-skill" "$DST/create-video-style"
# main skill (everything except local junk)
( cd "$SKILL" && tar --exclude='.git' --exclude='__pycache__' --exclude='review' --exclude='renders' --exclude='node_modules' --exclude='.venv' -cf - . ) | ( cd "$DST/animated-video-skill" && tar -xf - )
# where export.sh delivers: output/ beside this source repo
echo "$(dirname "$SKILL")/output" > "$DST/animated-video-skill/.output-dir"
cp "$SKILL/references/create-video-style.SKILL.md" "$DST/create-video-style/SKILL.md"
echo "installed: $DST/animated-video-skill  and  $DST/create-video-style"
echo "(source of truth: $SKILL; run this script again after any change)"
