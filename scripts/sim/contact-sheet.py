#!/usr/bin/env python3
"""Put a run's named screenshots on contact sheets, eight to a sheet.

    python3 scripts/sim/contact-sheet.py <SIM_OUTPUT_DIR>/sim-results/<platform>-<mode>

A flow that passes does not see a clipped label or a wrong figure. A person
(or a model) reads the sheets: <results>/sheets/sheet-NN.png. The newest
copy of each screenshot name is used. Needs Pillow (pip install pillow).
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

results = Path(sys.argv[1])
newest = {}
for png in results.glob("*/.maestro/tests/*/*/takeScreenshot/*.png"):
    key = f"{png.parts[-3]}/{png.stem}"          # flow/name
    if key not in newest or png.stat().st_mtime > newest[key].stat().st_mtime:
        newest[key] = png
if not newest:
    sys.exit(f"No screenshots under {results}")

COLS, ROWS, W, PAD, LABEL = 4, 2, 380, 12, 26
out = results / "sheets"
out.mkdir(exist_ok=True)
for old in out.glob("sheet-*.png"):
    old.unlink()
keys = sorted(newest)
for n in range(0, len(keys), COLS * ROWS):
    thumbs = []
    for key in keys[n:n + COLS * ROWS]:
        im = Image.open(newest[key]).convert("RGB")
        thumbs.append((key, im.resize((W, round(im.height * W / im.width)))))
    H = max(t.height for _, t in thumbs)
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, ROWS * (H + LABEL + PAD) + PAD), "#202020")
    draw = ImageDraw.Draw(sheet)
    for i, (key, t) in enumerate(thumbs):
        x = PAD + (i % COLS) * (W + PAD)
        y = PAD + (i // COLS) * (H + LABEL + PAD)
        draw.text((x, y + 4), key, fill="white")
        sheet.paste(t, (x, y + LABEL))
    sheet.save(out / f"sheet-{n // (COLS * ROWS) + 1:02d}.png")
print(f"{len(keys)} screenshots on {len(list(out.glob('sheet-*.png')))} sheets: {out}")
