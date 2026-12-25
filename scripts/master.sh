#!/usr/bin/env bash
# Loudness master: brings the sound of the finished video to -14 LUFS (what the platforms play at).
#   bash master.sh <project-folder> [video.mp4]
# One fixed gain for the whole mix plus a peak limiter, so the level never pumps and a seamless loop stays seamless.
# The sound is taken from data/mix.wav (encoded once); the picture is copied untouched.
# A mix that ends a few hundredths of a second early is padded with silence, then cut to exactly the picture length (-t).
set -euo pipefail
P="${1:?usage: master.sh <project-folder> [video.mp4]}"
source "$(dirname "$0")/projects.sh"; deny_old "$P"
cd "$P"; NAME="$(basename "$(pwd)")"; V="${2:-renders/$NAME.mp4}"
deny_old "$V"
A=data/mix.wav; [[ -f "$V" && -f "$A" ]] || { echo "master: need $V and $A" >&2; exit 1; }
TARGET=-14; CEIL=0.794     # limiter ceiling -2 dBFS: leaves room for the peaks AAC encoding adds
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of default=nw=1:nk=1 "$V" | tr -d '\r' | head -1)
lufs() { ffmpeg -hide_banner -nostats -i "$1" -af "${2:-anull},ebur128" -vn -f null - 2>&1 | awk '/Integrated loudness/{s=1} s && $1=="I:"{v=$2} END{print v}'; }
IN=$(lufs "$A"); GAIN=$(awk -v t=$TARGET -v i="$IN" 'BEGIN{printf "%.2f", t - i}')
limit() { echo "volume=${1}dB,alimiter=limit=$CEIL:attack=5:release=60:level=0:latency=1"; }
# the limiter takes a little loudness away: measure once and add it back
GOT=$(lufs "$A" "$(limit "$GAIN")"); GAIN=$(awk -v g="$GAIN" -v t=$TARGET -v o="$GOT" 'BEGIN{printf "%.2f", g + t - o}')
ffmpeg -v error -y -i "$V" -i "$A" -map 0:v:0 -map 1:a:0 -c:v copy -af "$(limit "$GAIN"),aresample=48000,apad" -c:a aac -b:a 192k -t "$D" -movflags +faststart renders/_master.mp4
mv -f renders/_master.mp4 "$V"
echo "master: $IN LUFS -> $(lufs "$V") LUFS (gain ${GAIN} dB): $V"
