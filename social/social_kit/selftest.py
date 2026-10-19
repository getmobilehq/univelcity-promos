"""Regression test. Run before committing any change to social_kit/.

    python3 -m social_kit.selftest            # renders both golden weeks, compares with fixtures/golden
    python3 -m social_kit.selftest --update   # accept current renders as the new baseline (only after a reviewed, intended change)

Checks:
  1. Both golden specs lint with zero errors.
  2. Lint catches a planted banned word, em dash, vendor name, geography and an over-long X post.
  3. Every golden render matches its baseline within tolerance (fonts and Chromium are vendored or pinned,
     so a real diff means the layout changed).
  4. The stress fixture builds with no WARN lines.
"""
from __future__ import annotations

import argparse
import contextlib
import copy
import io
import pathlib
import shutil
import sys

from PIL import Image, ImageChops

from .build import load, render
from .kit import SOCIAL
from .lint import check

GOLDEN_SPECS = ["specs/2026-10-19.json", "specs/2026-10-26.json"]
BASE = SOCIAL / "fixtures" / "golden"
# Share of pixels allowed to differ by more than 40/255. The baselines came from the cloud image's
# Chromium; GitHub's ubuntu-latest with Playwright 1.64 (Chrome 156) differs by up to 1.52% through
# glyph anti-aliasing alone (check_f45), so 0.2% became 1.6%. Still catches an 8px block shift (>2%).
TOLERANCE = 0.016


def diff_ratio(a: pathlib.Path, b: pathlib.Path) -> float:
    ia, ib = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    if ia.size != ib.size:
        return 1.0
    d = ImageChops.difference(ia, ib).convert("L").point(lambda v: 255 if v > 40 else 0)
    return d.histogram()[255] / (ia.size[0] * ia.size[1])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--update", action="store_true"); a = ap.parse_args()
    fails = []

    # 1 + 2: lint
    for sp in GOLDEN_SPECS:
        errs = [r for r in check(load(str(SOCIAL / sp))) if r["level"] == "error"]
        if errs: fails.append(f"{sp}: {len(errs)} lint error(s)")
    planted = copy.deepcopy(load(str(SOCIAL / GOLDEN_SPECS[0])))
    cap = planted["posts"][0]["captions"]
    cap["instagram"] += " Start your journey — with ChatGPT in Lagos."
    cap["x"] = "x" * 300 + " {link}"
    rules = {r["rule"] for r in check(planted) if r["level"] == "error"}
    for want in ("banned-word", "em-dash", "vendor-name", "geography", "length"):
        if want not in rules: fails.append(f"lint missed planted '{want}'")

    # 3: golden renders
    for sp in GOLDEN_SPECS:
        spec = load(str(SOCIAL / sp))
        with contextlib.redirect_stdout(io.StringIO()) as buf:
            d = render(spec)
        warns = [l for l in buf.getvalue().splitlines() if l.startswith("WARN")]
        if warns: fails += [f"{sp}: {w}" for w in warns]
        for png in sorted((d / "renders").glob("*.png")):
            ref = BASE / png.name
            if a.update:
                BASE.mkdir(parents=True, exist_ok=True); shutil.copy(png, ref); continue
            if not ref.exists():
                fails.append(f"no baseline for {png.name} (run --update after review)"); continue
            r = diff_ratio(png, ref)
            if r > TOLERANCE: fails.append(f"{png.name}: {r:.2%} of pixels differ from baseline")

    # 4: stress fixture
    with contextlib.redirect_stdout(io.StringIO()) as buf:
        render(load(str(SOCIAL / "fixtures/stress.json")))
    fails += [f"stress: {l}" for l in buf.getvalue().splitlines() if l.startswith("WARN")]

    if a.update:
        print(f"baseline updated in {BASE}")
    if fails:
        print("FAIL\n  " + "\n  ".join(fails)); sys.exit(1)
    print("PASS: lint, planted-error detection, 24 golden renders, stress fixture")


if __name__ == "__main__":
    main()
