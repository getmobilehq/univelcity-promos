"""Shared primitives for Univelcity static social posts (Design System V3).

Everything visual comes from here: tokens, fonts, logos, icons, decorative shapes, the page
frame and the footer. Archetypes (archetypes.py) compose these; specs never write raw HTML.
"""
from __future__ import annotations

import html as _html
import pathlib
import re

SOCIAL = pathlib.Path(__file__).resolve().parents[1]
BRAND = SOCIAL / "brand"
ICONS = SOCIAL / "node_modules/@phosphor-icons/core/assets"

# ---------------------------------------------------------------- formats
# f45 serves Instagram + Facebook feed, f916 TikTok (and Reels/Stories cover), f169 X.
FMT = {
    "f45":  dict(W=1080, H=1350, pad=96),
    "f916": dict(W=1080, H=1920, pad=96),
    "f169": dict(W=1600, H=900,  pad=96),
}
# TikTok UI covers the bottom ~400px and a right strip ~150px wide; keep text out of both.
TIKTOK_SAFE = dict(bottom=1500, right=930)

# ---------------------------------------------------------------- tokens
NAVY, GREEN, INK = "#002859", "#60C26A", "#0A0F1E"
BLUE, YELLOW, PINK = "#1F5BFF", "#FFD23F", "#FF4F8B"
SLATE, LINE = "#64708A", "#E3E7EF"
BGS = {"navy": NAVY, "white": "#FFFFFF", "green": GREEN}
# Headline accent word colour per background (pop colours never sit as text on white except blue for display).
ACCENT = {"navy": "var(--green)", "white": "var(--blue)", "green": "#fff"}
SHAPE_COLOURS = {"blue": "var(--blue)", "yellow": "var(--yellow)", "pink": "var(--pink)",
                 "green": "var(--green)", "navy": "var(--navy)", "white": "#fff"}

FONT_CSS = "\n".join(
    f'@font-face{{font-family:"{fam}";src:url("file://{BRAND}/fonts/{f}");font-weight:{w};}}'
    for fam, f, w in [
        ("Fira Sans", "FiraSans-Bold.ttf", 700), ("Fira Sans", "FiraSans-ExtraBold.ttf", 800),
        ("Fira Sans", "FiraSans-Black.ttf", 900), ("Mulish", "Mulish-VariableFont_wght.ttf", "200 1000"),
    ]
)

BASE_CSS = """
:root{--navy:#002859;--green:#60C26A;--ink:#0A0F1E;--blue:#1F5BFF;--yellow:#FFD23F;--pink:#FF4F8B;--slate:#64708A;--line:#E3E7EF}
*{box-sizing:border-box;margin:0;padding:0}
body{width:var(--W);height:var(--H);overflow:hidden}
.c{position:relative;width:var(--W);height:var(--H);overflow:hidden;font-family:"Fira Sans";color:var(--ink)}
.bg-navy{background:var(--navy);color:#fff}.bg-white{background:#fff}.bg-green{background:var(--green)}
.abs{position:absolute}
.dot{position:absolute;border-radius:50%}
.cross{position:absolute}
.cross::before,.cross::after{content:"";position:absolute;background:var(--cc);border-radius:8px}
.cross::before{left:33%;top:0;width:34%;height:100%}.cross::after{top:33%;left:0;height:34%;width:100%}
.hd{font-weight:900;letter-spacing:-.045em;line-height:.9}
.sub{font-family:"Mulish";font-weight:700;line-height:1.3;letter-spacing:-.005em}
.sticker{display:inline-flex;align-items:center;gap:.4em;font-weight:800;letter-spacing:-.015em;line-height:1;
  padding:.55em 1.05em .6em;border-radius:999px;background:#fff;color:var(--ink);border:.1em solid var(--ink);
  box-shadow:.28em .3em 0 var(--pink);transform:rotate(var(--t,-3deg));white-space:nowrap}
.ic{width:1em;height:1em;flex-shrink:0}
.stack{position:absolute;display:flex;flex-direction:column}
.foot{position:absolute;display:flex;align-items:center;justify-content:space-between}
.foot img{display:block}
.url{font-family:"Mulish";font-weight:800;letter-spacing:-.01em}
.card{border-radius:28px;border:3px solid var(--ink);background:#fff;color:var(--ink)}
"""


def esc(s: str) -> str:
    return _html.escape(s or "", quote=True)


def headline(text: str, bg: str) -> str:
    """Escape text and turn [word] into the accent colour for this background."""
    out = esc(text)
    return re.sub(r"\[(.+?)\]", lambda m: f'<span style="color:{ACCENT[bg]}">{m.group(1)}</span>', out)


def icon(name: str, weight: str = "bold") -> str:
    path = ICONS / weight / f"{name}-{weight}.svg"
    if not path.exists():
        if not ICONS.exists():
            raise FileNotFoundError("Phosphor icons missing. Run: npm --prefix social install")
        raise FileNotFoundError(f"Unknown icon '{name}' ({weight}). Pick a name from phosphoricons.com.")
    return re.sub(r"<svg ", '<svg class="ic" fill="currentColor" ', path.read_text(), count=1)


def dot(x, y, s, c):
    return f'<div class="dot" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;background:{SHAPE_COLOURS.get(c, c)}"></div>'


def cross(x, y, s, c, r=18):
    return f'<div class="cross" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;--cc:{SHAPE_COLOURS.get(c, c)};transform:rotate({r}deg)"></div>'


def shapes(items) -> str:
    """items: [["dot", x, y, size, colour], ["cross", x, y, size, colour, rotation?]]"""
    out = []
    for it in items or []:
        kind, *args = it
        out.append(dot(*args) if kind == "dot" else cross(*args))
    return "".join(out)


def sticker(text, size, tilt=-3, bg="#fff", shadow="var(--pink)", border="var(--ink)", icon_name=None, flat=False):
    ic = icon(icon_name) + " " if icon_name else ""
    sh = "none" if flat else f".28em .3em 0 {shadow}"
    return (f'<span class="sticker" style="font-size:{size}px;--t:{tilt}deg;background:{bg};border-color:{border};box-shadow:{sh}">'
            f'{ic}{esc(text)}</span>')


def logo_for(bg: str) -> str:
    name = {"navy": "Univelcity_White.svg", "green": "Univelcity_MonoNavy.svg"}.get(bg, "Univelcity_Primary.svg")
    return f"file://{BRAND}/logos/{name}"


def footer(fmt: str, bg: str, url_text: str = "univelcity.com/courses") -> str:
    g = FMT[fmt]; logo = logo_for(bg); col = "#fff" if bg == "navy" else "var(--ink)"
    if fmt == "f916":   # above the TikTok caption/UI zone
        return (f'<div class="foot" style="left:{g["pad"]}px;top:1430px;width:{g["W"]-2*g["pad"]-60}px">'
                f'<img src="{logo}" style="height:68px"><span class="url" style="font-size:34px;color:{col}">{esc(url_text)}</span></div>')
    if fmt == "f169":
        return f'<div class="foot" style="left:{g["pad"]}px;bottom:84px"><img src="{logo}" style="height:60px"></div>'
    return (f'<div class="foot" style="left:{g["pad"]}px;bottom:84px;width:{g["W"]-2*g["pad"]}px">'
            f'<img src="{logo}" style="height:64px"><span class="url" style="font-size:32px;color:{col}">{esc(url_text)}</span></div>')


def page(fmt: str, bg: str, body: str, url_text: str) -> str:
    g = FMT[fmt]
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{FONT_CSS}{BASE_CSS}'
            f':root{{--W:{g["W"]}px;--H:{g["H"]}px}}</style></head><body>'
            f'<div class="c bg-{bg}">{body}{footer(fmt, bg, url_text)}</div></body></html>')
