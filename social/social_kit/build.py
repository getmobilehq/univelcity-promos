"""Render a week spec to PNGs and contact sheets.

    python3 -m social_kit.build specs/2026-11-02.json            # all posts
    python3 -m social_kit.build specs/2026-11-02.json --only problem

Writes social/out/<week_start>/renders/<slug>_<fmt>.png and sheet_<fmt>.png (one row per format),
which is what you inspect. Run from the social/ folder.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys

from .archetypes import render_body
from .kit import FMT, SOCIAL, page

REQUIRED_POST = ("slug", "date", "art", "captions")
REQUIRED_ART = ("archetype", "bg", "headline")


def load(spec_path: str) -> dict:
    spec = json.loads(pathlib.Path(spec_path).read_text())
    errs = []
    for k in ("week_start", "theme", "campaign", "posts"):
        if k not in spec: errs.append(f"spec missing '{k}'")
    for i, p in enumerate(spec.get("posts", [])):
        for k in REQUIRED_POST:
            if k not in p: errs.append(f"post {i} missing '{k}'")
        for k in REQUIRED_ART:
            if k not in p.get("art", {}): errs.append(f"post {p.get('slug', i)} art missing '{k}'")
        for k in ("instagram", "facebook", "x", "tiktok"):
            if k not in p.get("captions", {}): errs.append(f"post {p.get('slug', i)} captions missing '{k}'")
    if errs:
        sys.exit("Spec invalid:\n  " + "\n  ".join(errs))
    return spec


def out_dir(spec: dict) -> pathlib.Path:
    d = SOCIAL / "out" / spec["week_start"]
    (d / "renders").mkdir(parents=True, exist_ok=True)
    return d


def render(spec: dict, only: str | None = None) -> pathlib.Path:
    from playwright.sync_api import sync_playwright
    d = out_dir(spec); rd = d / "renders"; hd = d / "html"; hd.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for post in spec["posts"]:
            if only and only not in post["slug"]:
                continue
            art = post["art"]
            url_text = post.get("url_text", "univelcity.com/courses")
            for fmt, g in FMT.items():
                html = hd / f"{post['slug']}_{fmt}.html"
                html.write_text(page(fmt, art.get("bg", "white"), render_body(art, fmt), url_text))
                pg = b.new_page(viewport={"width": g["W"], "height": g["H"]})
                pg.goto(f"file://{html}")
                pg.evaluate("document.fonts.ready")
                pg.wait_for_timeout(250)
                overflow = pg.evaluate("""() => { const W = innerWidth, H = innerHeight; const bad = [];
                  for (const el of document.querySelectorAll('.stack *, .abs *, .foot *')) {
                    if (el.closest('.dot,.cross')) continue;
                    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
                    if (r.right > W + 1 || r.bottom > H + 1 || r.left < -1) bad.push((el.textContent||el.tagName).trim().slice(0, 40)); }
                  return [...new Set(bad)].slice(0, 5); }""")
                if overflow:
                    print(f"WARN {post['slug']} {fmt}: content outside canvas: {overflow}")
                clash = pg.evaluate("""() => {
                  const shapes = [...document.querySelectorAll('.c > .dot, .c > .cross')].map(e => ({ r: e.getBoundingClientRect(), round: e.classList.contains('dot') }));
                  const targets = [];
                  // tight line boxes for every text node, plus solid objects (cards, stickers, logo)
                  const walker = document.createTreeWalker(document.querySelector('.c'), NodeFilter.SHOW_TEXT);
                  while (walker.nextNode()) { const n = walker.currentNode; if (!n.textContent.trim() || n.parentElement.closest('.dot,.cross,.card,.sticker')) continue;
                    const rg = document.createRange(); rg.selectNodeContents(n);
                    for (const r of rg.getClientRects()) targets.push({ r, label: n.textContent.trim().slice(0, 30) }); }
                  for (const e of document.querySelectorAll('.foot img')) targets.push({ r: e.getBoundingClientRect(), label: 'logo', hard: true });
                  // a shape whose centre sits under a card is hidden: it adds nothing
                  const cards = [...document.querySelectorAll('.card')].map(e => e.getBoundingClientRect());
                  const hits = (t, s, m) => {
                    if (!s.round) { const k = s.r.width * .12; return t.left < s.r.right - k - m && t.right > s.r.left + k + m && t.top < s.r.bottom - k - m && t.bottom > s.r.top + k + m; }
                    const cx = (s.r.left + s.r.right) / 2, cy = (s.r.top + s.r.bottom) / 2, rad = s.r.width / 2 - m;
                    const nx = Math.max(t.left, Math.min(cx, t.right)), ny = Math.max(t.top, Math.min(cy, t.bottom));
                    return (nx - cx) ** 2 + (ny - cy) ** 2 < rad ** 2; };
                  const bad = []; for (const t of targets) shapes.forEach((s, i) => { if (hits(t.r, s, t.hard ? 0 : 14)) bad.push(`shape ${i} over "${t.label}"`); });
                  shapes.forEach((s, i) => { const cx = (s.r.left + s.r.right) / 2, cy = (s.r.top + s.r.bottom) / 2;
                    if (cards.some(c => cx > c.left && cx < c.right && cy > c.top && cy < c.bottom)) bad.push(`shape ${i} hidden behind a card`); });
                  return [...new Set(bad)].slice(0, 5); }""")
                if clash:
                    print(f"WARN {post['slug']} {fmt}: decorative shape overlaps content: {clash}  (fix with art.tune.{fmt}.shapes)")
                pg.screenshot(path=str(rd / f"{post['slug']}_{fmt}.png"))
                pg.close()
        b.close()
    sheets(spec, d)
    return d


def sheets(spec: dict, d: pathlib.Path) -> None:
    from PIL import Image
    for fmt in FMT:
        ims = [Image.open(d / "renders" / f"{p['slug']}_{fmt}.png") for p in spec["posts"]
               if (d / "renders" / f"{p['slug']}_{fmt}.png").exists()]
        if not ims:
            continue
        s = Image.new("RGB", (sum(i.width for i in ims) + 30 * (len(ims) - 1), max(i.height for i in ims)), "#888")
        x = 0
        for i in ims:
            s.paste(i, (x, 0)); x += i.width + 30
        s.thumbnail((2400, 2400))
        s.save(d / f"sheet_{fmt}.png")
        print(f"sheet: {d / f'sheet_{fmt}.png'}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--only")
    a = ap.parse_args()
    render(load(a.spec), a.only)
