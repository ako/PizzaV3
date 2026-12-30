#!/usr/bin/env python3
"""Puts expected, actual and difference of every failed pixel comparison side by side in one picture.

usage: tools/visual-diff.py [word ...]    only comparisons whose file name contains one of the words
Needs Pillow. Writes .mxcli/visual-diff.png.
"""
import pathlib
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent / ".mxcli"
GAP = 8

rows = []
for expected in sorted((ROOT / "e2e-results").glob("**/*-expected.png")):
    if len(sys.argv) > 1 and not any(word in str(expected) for word in sys.argv[1:]):
        continue
    parts = [expected.with_name(expected.name.replace("-expected.png", f"-{kind}.png")) for kind in ("expected", "actual", "diff")]
    rows.append([Image.open(part).convert("RGB") for part in parts if part.exists()])
    print(expected.name, *(image.size for image in rows[-1]))
if not rows:
    sys.exit("no failed comparison found")

width = max(image.width for row in rows for image in row) + GAP
sheet = Image.new("RGB", (width * 3, sum(max(image.height for image in row) + GAP for row in rows)), "white")
top = 0
for row in rows:
    for column, image in enumerate(row):
        sheet.paste(image, (column * width, top))
    top += max(image.height for image in row) + GAP
sheet.save(ROOT / "visual-diff.png")
print("written: .mxcli/visual-diff.png", sheet.size)
