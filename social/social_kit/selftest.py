"""Regression test. Run before committing any change to social_kit/.

    python3 -m social_kit.selftest            # renders both golden weeks, compares with fixtures/golden
    python3 -m social_kit.selftest --update   # accept current renders as the new baseline (only after a reviewed, intended change)

Checks:
  1. Both golden specs lint with zero errors.
  2. Lint catches a planted banned word, em dash, vendor name, geography and an over-long X post.
  3. Every golden render matches its baseline within tolerance (fonts and Chromium are vendored or pinned,
     so a real diff means the layout changed).
  4. The stress fixture builds with no WARN lines.
  5. Calendar ingestion: parse finds each golden week's rows in fixtures/calendar_2026-10-19.txt, scaffold
     reproduces the golden slugs, dates, urls and titles, validate passes the golden specs and catches planted
     mismatches, and parse refuses a table the connector sampled.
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

from . import calendar as cal
from .build import load, render
from .kit import SOCIAL
from .lint import check

GOLDEN_SPECS = ["specs/2026-10-19.json", "specs/2026-10-26.json"]
BASE = SOCIAL / "fixtures" / "golden"
# Share of pixels allowed to differ by more than 40/255. The baselines came from the cloud image's
# Chromium; GitHub's ubuntu-latest with Playwright 1.64 (Chrome 156) differs by up to 1.52% through
# glyph anti-aliasing alone (check_f45), so 0.2% became 1.6%. Still catches an 8px block shift (>2%).
TOLERANCE = 0.016
CALENDAR = SOCIAL / "fixtures" / "calendar_2026-10-19.txt"


def calendar_checks() -> list[str]:
    fails, raw = [], CALENDAR.read_text()
    for sp in GOLDEN_SPECS:
        spec = load(str(SOCIAL / sp)); week = spec["week_start"]
        data = cal.parse(raw, week)
        if len(data["rows"]) != 4: fails.append(f"calendar parse {week}: {len(data['rows'])} rows, want 4")
        if errs := cal.validate(spec, data): fails += [f"calendar validate {sp}: {e}" for e in errs]
        sk = cal.scaffold(data)
        key = lambda p: (p["slug"], p["date"], p.get("url", cal.DEFAULT_URL), p["title"])
        if [key(p) for p in sk["posts"]] != [key(p) for p in spec["posts"]]:
            fails.append(f"calendar scaffold {week}: slugs, dates, urls or titles differ from {sp}")
        if week == "2026-10-26" and sk["campaign"] != spec["campaign"]: fails.append(f"calendar scaffold {week}: campaign {sk['campaign']}")
        if not any("cut off" in n for n in sk["notes"]): fails.append(f"calendar scaffold {week}: no note for cut-off cells")

    spec, data = load(str(SOCIAL / GOLDEN_SPECS[1])), cal.parse(raw, "2026-10-26")
    planted = {
        "row lost": lambda s: s["posts"].pop(),
        "row invented": lambda s: s["posts"].append({**s["posts"][0], "slug": "2026-10-31-extra"}),
        "date changed": lambda s: s["posts"][0].update(date="2026-10-25"),
        "url changed": lambda s: s["posts"][0].update(url="https://univelcity.com/courses/ai-evals"),
        "status changed": lambda s: s["posts"][0].update(row_status="ready"),
        "title changed without a note": lambda s: s["posts"][0].update(title="Find the problem"),
    }
    for name, mut in planted.items():
        s = copy.deepcopy(spec); mut(s)
        if not cal.validate(s, data): fails.append(f"calendar validate missed planted '{name}'")
    s = copy.deepcopy(spec); s["posts"][0]["title"] = "Find the problem"
    s["notes"].append("Monday's headline is shortened from 'Start with the problem' to fit the art.")
    if cal.validate(s, data): fails.append("calendar validate rejected a title change that has a note")

    sep = cal.parse(raw, "2026-09-28")   # holds a skip row and two sample rows, one a course
    if [r["slug"] for r in sep["rows"]] != ["2026-09-29-brand", "2026-09-30-vibe"]: fails.append("calendar parse kept a skip row")
    if (sep["rows"][1].get("course") or {}).get("duration") != "4 weeks": fails.append("calendar parse didn't join Courses")
    try:
        with contextlib.redirect_stderr(io.StringIO()):
            cal.parse(raw.replace("A1:R16", "A1:R40"), "2026-10-26")
        fails.append("calendar parse accepted a sampled Calendar table")
    except SystemExit:
        pass
    return fails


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

    # 5: calendar ingestion
    fails += calendar_checks()

    if a.update:
        print(f"baseline updated in {BASE}")
    if fails:
        print("FAIL\n  " + "\n  ".join(fails)); sys.exit(1)
    print("PASS: lint, planted-error detection, 24 golden renders, stress fixture, calendar parse/scaffold/validate")


if __name__ == "__main__":
    main()
