#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dest=qa/results/launch
mkdir -p "$dest"
times='0 4 8 10 13 15 18 22 25 30 32 35 38 42 46 50 52 56 60'
prev=''
: > "$dest/parts.txt"
for t in $times; do
  if [ -n "$prev" ]; then
    echo "file 'part-$prev.mp4'" >> "$dest/parts.txt"
    echo "$prev $t"
  fi
  prev="$t"
done > "$dest/segments"
xargs -n 2 -P "${JOBS:-4}" node video/render.mjs movie < "$dest/segments"
ffmpeg -v error -y -f concat -safe 0 -i "$dest/parts.txt" -c copy "$dest/picture.mp4"
