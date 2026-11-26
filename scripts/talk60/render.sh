#!/usr/bin/env bash
# talk60 end-to-end: render.sh <video> <words.json> <edit.json> <bg particles|vintage> <ratio 9x16|16x9|both> <outdir>
set -euo pipefail
V=$1; WJ=$2; EJ=$3; BG=${4:-particles}; RATIO=${5:-both}; OUT=${6:-out/talk60}
mkdir -p "$OUT" public/talk60_in
cp "$V" public/talk60_in/video.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
node scripts/talk60/prep.mjs --words "$WJ" --edit "$EJ" --dur "$DUR" --video talk60_in/video.mp4 --bg "$BG" --out "$OUT/props.json"
node scripts/talk60/audio.mjs --props "$OUT/props.json" --video "$V" --out "$OUT/audio.m4a"
BX=()
[ -n "${BROWSER_EXEC:-}" ] && BX=(--browser-executable="$BROWSER_EXEC")
for R in 9x16 16x9; do
  if [ "$RATIO" = both ] || [ "$RATIO" = "$R" ]; then
    npx remotion render src/talk60/index.ts "Talk60-$R" "$OUT/video_$R.mp4" --props="$OUT/props.json" --muted --gl=swangle --log=error "${BX[@]}"
    ffmpeg -y -v error -i "$OUT/video_$R.mp4" -i "$OUT/audio.m4a" -c:v copy -c:a copy -shortest "$OUT/talk60_$R.mp4"
    rm "$OUT/video_$R.mp4"
  fi
done
ls -la "$OUT"
