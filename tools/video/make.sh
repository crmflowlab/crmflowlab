#!/usr/bin/env bash
# Build the site videos. Usage: ./make.sh <folder with the Kokoro model> <work folder> [demo|services]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); models=$1; work=$2; only=${3:-"demo services"}
out="$here/../../videos"; mkdir -p "$work" "$out"
for v in $only; do [ -f "$work/$v-voice.wav" ] || python3 "$here/voice.py" "$models" "$work" "$v"; done
declare -A file=([demo]=crm-flow-lab-demo [services]=crm-flow-lab-services)
for v in $only; do
  [ -f "$work/$v-part1.mp4" ] || node "$here/film.mjs" "$v" "$work"
  python3 "$here/sound.py" "$v" "$work"
  printf "file '%s'\nfile '%s'\n" "$work/$v-part0.mp4" "$work/$v-part1.mp4" > "$work/$v.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$work/$v.txt" -i "$work/$v-mix.wav" -map 0:v -map 1:a -c:v copy \
    -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 128k -shortest -movflags +faststart "$out/${file[$v]}.mp4"
  ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$out/${file[$v]}.mp4"
done
