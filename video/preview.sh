#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node video/render.mjs cover
dest="$PWD/docs/images/merchant-tools.gif"
cd qa/results/launch
# Hold on the order, then let the quantities, payment and receipt land in turn.
for pair in 0:1.04 1:0.44 2:0.44 3:1.2 4:1.28 5:1.12 6:1.48; do
  printf "file 'cover-%s.png'\nduration %s\n" "${pair%:*}" "${pair#*:}"
done > preview.txt
ffmpeg -v error -y -f concat -safe 0 -i preview.txt -filter_complex \
  'scale=1080:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle' \
  -fps_mode passthrough -loop 0 -final_delay 148 "$dest"
