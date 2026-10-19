"""Layout archetypes. Each turns a post's `art` block into the body HTML for one format.

A spec picks an archetype and fills its fields. Every archetype has tuned defaults per format
(DEFAULTS). After a render, fix problems by adding `art.tune.<fmt>` overrides in the spec
(e.g. {"hl": 120, "shapes": [...]}) rather than editing this file.

Shared fields on every art block:
  archetype   one of ARCHETYPES
  bg          navy | white | green
  headline    on-image headline; wrap one or two words in [brackets] for the accent colour
  sub         optional supporting line
  tune        optional {fmt: {param: value}} overrides
"""
from __future__ import annotations

from .kit import FMT, esc, headline, icon, shapes, sticker

# ------------------------------------------------------------------------------------------ frame

def _sub(art, size, mt):
    return f'<p class="sub" style="font-size:{size}px;margin-top:{mt}px">{esc(art["sub"])}</p>' if art.get("sub") else ""


def compose(fmt, bg, art, p, main, pre="", post="", side="", extra=""):
    P = FMT[fmt]["pad"]
    h1 = f'<h1 class="hd" style="font-size:{p["hl"]}px;width:{p["hlw"]}px">{headline(art["headline"], bg)}</h1>'
    sub_pos = p.get("sub")
    sub = _sub(art, p.get("sub_size", 36), p.get("sub_mt", 36)) if sub_pos else ""
    out = shapes(p.get("shapes"))
    if fmt == "f169" and p.get("mode") != "stacked":
        out += (f'<div class="stack" style="left:{P}px;top:{p["top"]}px;width:{p["hlw"]}px">{h1}{sub}'
                + (f'<div style="margin-top:{p.get("side_mt", 44)}px">{side}</div>' if side else "") + "</div>")
        out += f'<div class="abs" style="left:{p["bx"]}px;top:{p["by"]}px">{main}</div>'
    elif fmt == "f169":  # stacked: headline across the top, body placed below
        out += f'<div class="stack" style="left:{P}px;top:{p["top"]}px">{h1}{sub if sub_pos == "before" else ""}</div>'
        out += f'<div class="abs" style="left:{p["bx"]}px;top:{p["by"]}px">{main}</div>'
    else:
        parts = [h1]
        if sub_pos == "before": parts.append(sub)
        if pre: parts.append(f'<div style="margin-top:{p.get("pre_mt", 50)}px">{pre}</div>')
        if main: parts.append(f'<div style="margin-top:{p["mt"]}px">{main}</div>')
        if sub_pos == "after": parts.append(sub)
        if post: parts.append(f'<div style="margin-top:{p.get("post_mt", 44)}px">{post}</div>')
        out += f'<div class="stack" style="left:{P}px;top:{p["top"]}px">{"".join(parts)}</div>'
    return out + extra


def _arrow(sz, colour, direction="down"):
    return f'<div style="display:flex;justify-content:center;color:{colour};font-size:{sz}px;line-height:0">{icon("arrow-" + direction)}</div>'

# ------------------------------------------------------------------------------------------ compare
# Two cards side by side. Fields: left{icon,title,line,detail?}, right{...}. Right card takes the accent.

def compare(art, fmt, p, bg):
    def card(c, accent):
        cbg = ("var(--navy)" if bg == "green" else "var(--green)") if accent else "#fff"
        fg = "#fff" if (accent and bg == "green") else "var(--ink)"
        det = (f'<div class="sub" style="font-size:{p["small"]}px;font-weight:600;opacity:.8;margin-top:10px">{esc(c["detail"])}</div>'
               if c.get("detail") and p["small"] else "")
        return (f'<div class="card" style="flex:1;height:{p["h"]}px;background:{cbg};color:{fg};border-color:{cbg};padding:40px 36px;display:flex;flex-direction:column">'
                f'<div style="font-size:{int(p["title"]*1.15)}px;margin-bottom:auto">{icon(c["icon"])}</div>'
                f'<div class="hd" style="font-size:{p["title"]}px;margin-bottom:16px">{esc(c["title"])}</div>'
                f'<div class="sub" style="font-size:{p["line"]}px;font-weight:800">{esc(c["line"])}</div>{det}</div>')
    main = f'<div style="display:flex;gap:{p["gap"]}px;width:{p["w"]}px">{card(art["left"], False)}{card(art["right"], True)}</div>'
    return compose(fmt, bg, art, p, main)

# ------------------------------------------------------------------------------------------ blocks
# A vertical set of parts. Fields: items[{icon,title,note}], style numbered|flow,
# highlight (index, flow style), chip (text inside the highlighted block), badge{icon,text} (numbered style).

def blocks(art, fmt, p, bg):
    items, style = art["items"], art.get("style", "numbered")
    border = "#fff" if bg == "navy" else "var(--ink)"
    rows = []
    for i, it in enumerate(items):
        if style == "numbered":
            d = p["h"] - 36
            rows.append(f'<div class="card" style="width:{p["w"]}px;height:{p["h"]}px;border-color:{border};display:flex;align-items:center;gap:28px;padding:0 36px">'
                        f'<div style="width:{d}px;height:{d}px;border-radius:50%;background:var(--navy);color:#fff;display:flex;align-items:center;justify-content:center;font-size:{int(d*.5)}px;flex-shrink:0">{icon(it["icon"])}</div>'
                        f'<div><div class="hd" style="font-size:{p["t"]}px;letter-spacing:-.03em">{esc(it["title"])}</div>'
                        f'<div class="sub" style="font-size:{p["s"]}px;color:var(--slate);margin-top:6px">{esc(it.get("note", ""))}</div></div>'
                        f'<div class="hd" style="margin-left:auto;font-size:{p["t"]}px;color:var(--line)">{i + 1}</div></div>')
        else:
            hi = art.get("highlight") == i
            cbg = ("var(--yellow)" if bg == "green" else "var(--green)") if hi else "#fff"
            sz = p["sz"]
            if hi and art.get("chip"):
                right = (f'<div style="margin-left:auto;background:#fff;border:3px solid var(--ink);border-radius:999px;padding:{int(sz*.28)}px {int(sz*.55)}px;font-family:Mulish;font-weight:800;font-size:{int(sz*.62)}px;white-space:nowrap">'
                         f'{esc(art["chip"])}<span style="display:inline-block;width:3px;height:1em;background:var(--ink);margin-left:6px;vertical-align:-3px"></span></div>')
            else:
                right = f'<div class="sub" style="margin-left:auto;font-size:{int(sz*.62)}px;color:var(--slate);text-align:right">{esc(it.get("note", ""))}</div>'
            rows.append(f'<div class="card" style="width:{p["w"]}px;height:{p["h"]}px;background:{cbg};border-color:{cbg if hi else border};display:flex;align-items:center;gap:{int(sz*.5)}px;padding:0 {int(sz*.75)}px">'
                        f'<span style="font-size:{int(sz*1.05)}px;display:flex;color:var(--navy)">{icon(it["icon"])}</span>'
                        f'<span class="hd" style="font-size:{sz}px;letter-spacing:-.03em">{esc(it["title"])}</span>{right}</div>')
            if i < len(items) - 1:
                rows.append(_arrow(p["arrow"], "#fff" if bg == "navy" else "var(--ink)"))
    main = f'<div style="display:flex;flex-direction:column;gap:{p["gap"]}px;align-items:center">{"".join(rows)}</div>'
    badge = ""
    if art.get("badge"):
        b = art["badge"]
        badge = sticker(b["text"], p["badge"], -4, bg="var(--green)" if bg != "green" else "#fff", icon_name=b.get("icon"))
    if fmt == "f169":
        return compose(fmt, bg, art, p, main, side=badge)
    return compose(fmt, bg, art, p, main, post=badge)

# ------------------------------------------------------------------------------------------ checklist
# A card of checks. Fields: title, items[], stickers[] (optional pills shown above the card).

def checklist(art, fmt, p, bg):
    sz = p["sz"]
    rows = "".join(f'<div style="display:flex;align-items:center;gap:22px;font-size:{sz}px">'
                   f'<span style="color:var(--green);font-size:{int(sz*1.25)}px;display:flex">{icon("check-circle", "fill")}</span>'
                   f'<span class="sub" style="font-weight:800">{esc(c)}</span></div>' for c in art["items"])
    main = (f'<div class="card" style="width:{p["w"]}px;padding:{p["pad"]}px;display:flex;flex-direction:column;gap:{p["gap"]}px;box-shadow:12px 12px 0 var(--ink)">'
            f'<div class="hd" style="font-size:{int(sz*1.3)}px;letter-spacing:-.03em;margin-bottom:6px">{esc(art.get("title", ""))}</div>{rows}</div>')
    pills = ""
    if art.get("stickers"):
        tilts, shadows = [-5, 3, -2, 4], ["var(--pink)", "var(--blue)"]
        pills = (f'<div style="display:flex;gap:{int(p["stk"]*.5)}px;flex-wrap:wrap">' +
                 "".join(sticker(t, p["stk"], tilts[i % 4], shadow=shadows[i % 2]) for i, t in enumerate(art["stickers"])) + "</div>")
    if fmt == "f169":
        return compose(fmt, bg, art, p, main, side=pills)
    return compose(fmt, bg, art, p, main, pre=pills)

# ------------------------------------------------------------------------------------------ ab
# Spot the difference: two flat scenes, one with a wrong shadow. Fields: odd (A|B), prompt, checks[{icon,text}].

def _scene(s, label, wrong):
    sx = .52 if wrong else .18
    return (f'<div style="position:relative;width:{s}px;height:{s}px;border-radius:28px;overflow:hidden;background:#EDF2FA;border:4px solid #fff">'
            f'<div class="abs" style="left:{s*.62}px;top:{s*.12}px;width:{s*.22}px;height:{s*.22}px;border-radius:50%;background:var(--yellow)"></div>'
            f'<div class="abs" style="left:-{s*.2}px;top:{s*.66}px;width:{s*1.4}px;height:{s*.9}px;border-radius:50%;background:var(--green)"></div>'
            f'<div class="abs" style="left:{s*sx}px;top:{s*.70}px;width:{s*.30}px;height:{s*.07}px;border-radius:50%;background:rgba(10,15,30,.28)"></div>'
            f'<div class="abs" style="left:{s*.44}px;top:{s*.46}px;width:{s*.06}px;height:{s*.28}px;background:var(--ink);border-radius:6px"></div>'
            f'<div class="abs" style="left:{s*.33}px;top:{s*.28}px;width:{s*.28}px;height:{s*.28}px;border-radius:50%;background:#256C2D"></div>'
            f'<div class="abs hd" style="left:{s*.07}px;top:{s*.06}px;width:{s*.2}px;height:{s*.2}px;border-radius:50%;background:#fff;color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:{s*.12}px;letter-spacing:0">{label}</div></div>')


def ab(art, fmt, p, bg):
    odd = art.get("odd", "B")
    tiles = f'<div style="display:flex;gap:{p["tgap"]}px">{_scene(p["s"], "A", odd == "A")}{_scene(p["s"], "B", odd == "B")}</div>'
    pills = "".join(sticker(c["text"], p["csz"], 0, border="#fff" if bg == "navy" else "var(--ink)", icon_name=c.get("icon"), flat=True) for c in art.get("checks", []))
    col = "#fff" if bg == "navy" else "var(--ink)"
    checks = (f'<p class="sub" style="font-size:{p["psz"]}px;color:{col};margin-bottom:{p["pmb"]}px">{esc(art.get("prompt", ""))}</p>'
              f'<div style="display:flex;gap:{p["cgap"]}px;flex-wrap:wrap">{pills}</div>')
    if fmt == "f169":
        return compose(fmt, bg, art, p, tiles, side=checks)
    return compose(fmt, bg, art, p, tiles, post=checks)

# ------------------------------------------------------------------------------------------ focus
# One thing centre stage, one thing set aside. Fields: main{sticker,icon,title,note}, aside{icon,title,note}.

def focus(art, fmt, p, bg):
    m, a, sz = art["main"], art["aside"], p["sz"]
    main = (f'<div class="card" style="width:{p["w"]}px;padding:{int(sz*1.2)}px;box-shadow:14px 14px 0 var(--ink);position:relative">'
            + (f'<div style="position:absolute;top:-{int(sz*.9)}px;left:{int(sz*1.1)}px">{sticker(m["sticker"], int(sz*.8), -4, bg="var(--green)")}</div>' if m.get("sticker") else "")
            + f'<div style="font-size:{int(sz*1.5)}px;color:var(--navy);margin:{int(sz*.4)}px 0 {int(sz*.5)}px">{icon(m["icon"])}</div>'
            f'<div class="hd" style="font-size:{int(sz*1.35)}px;letter-spacing:-.035em;line-height:1">{esc(m["title"])}</div>'
            f'<div class="sub" style="font-size:{int(sz*.85)}px;color:var(--slate);margin-top:{int(sz*.45)}px">{esc(m.get("note", ""))}</div></div>')
    asz = p["asz"]
    aside = (f'<div style="width:{p["aw"]}px;padding:{int(asz*.9)}px {int(asz*1.1)}px;border-radius:24px;border:3px dashed #96A0B5;color:#64708A;background:#F7F8FB;transform:rotate({p["atilt"]}deg);display:flex;align-items:center;gap:{int(asz*.5)}px">'
             f'<span style="font-size:{int(asz*1.2)}px;display:flex">{icon(a["icon"])}</span>'
             f'<div><div class="hd" style="font-size:{asz}px;letter-spacing:-.03em;text-decoration:line-through;text-decoration-thickness:4px">{esc(a["title"])}</div>'
             f'<div class="sub" style="font-size:{int(asz*.8)}px;margin-top:4px">{esc(a.get("note", ""))}</div></div></div>')
    if "ax" in p:
        return compose(fmt, bg, art, p, main, extra=f'<div class="abs" style="left:{p["ax"]}px;top:{p["ay"]}px">{aside}</div>')
    return compose(fmt, bg, art, p, main, post=f'<div style="margin-left:{p.get("aml", 0)}px">{aside}</div>')

# ------------------------------------------------------------------------------------------ flow
# Three steps left to right. Fields: steps[{kind: note|screen|bubble|icon, text, label, icon?}].

def _step_art(st, s):
    k = st["kind"]
    if k == "note":
        return (f'<div style="width:{s}px;height:{s}px;background:var(--yellow);transform:rotate(-5deg);box-shadow:8px 8px 0 var(--ink);padding:{int(s*.12)}px;display:flex;flex-direction:column;justify-content:space-between">'
                f'<span style="font-size:{int(s*.2)}px;display:flex">{icon(st.get("icon", "note-pencil"))}</span>'
                f'<span class="hd" style="font-size:{int(s*.15)}px;letter-spacing:-.03em;line-height:1">{esc(st.get("text", ""))}</span></div>')
    if k == "screen":
        bar = lambda w, c="#C9D0DD", h=.055: f'<div style="height:{int(s*h)}px;width:{w}%;background:{c};border-radius:99px"></div>'
        return (f'<div style="width:{int(s*.62)}px;height:{s}px;border:5px solid var(--ink);border-radius:{int(s*.1)}px;background:#fff;padding:{int(s*.1)}px {int(s*.07)}px;display:flex;flex-direction:column;gap:{int(s*.05)}px">'
                + bar(60, "var(--ink)", .07) + bar(90) + bar(75) + f'<div style="margin-top:auto;height:{int(s*.13)}px;border-radius:99px;background:var(--blue)"></div></div>')
    if k == "bubble":
        return (f'<div style="width:{s}px;height:{s}px;display:flex;align-items:center;justify-content:center">'
                f'<div style="width:100%;background:#fff;border:4px solid var(--ink);border-radius:{int(s*.16)}px {int(s*.16)}px {int(s*.16)}px 6px;padding:{int(s*.1)}px {int(s*.11)}px;box-shadow:8px 8px 0 var(--pink)">'
                f'<div class="hd" style="font-size:{int(s*.14)}px;letter-spacing:-.03em;line-height:1">{esc(st.get("text", ""))}</div></div></div>')
    return (f'<div style="width:{s}px;height:{s}px;display:flex;align-items:center;justify-content:center">'
            f'<div style="width:{int(s*.8)}px;height:{int(s*.8)}px;border-radius:50%;background:#fff;border:4px solid var(--ink);display:flex;align-items:center;justify-content:center;font-size:{int(s*.38)}px;color:var(--navy)">{icon(st.get("icon", "sparkle"))}</div></div>')


def flow(art, fmt, p, bg):
    s, sz = p["s"], p["sz"]
    cells = [f'<div style="display:flex;flex-direction:column;align-items:center;width:{s + 20}px">{_step_art(st, s)}'
             f'<div class="hd" style="font-size:{sz}px;letter-spacing:-.03em;text-align:center;margin-top:{int(sz*.6)}px">{esc(st.get("label", ""))}</div></div>'
             for st in art["steps"]]
    arrow = f'<div style="align-self:center;margin-top:-{int(sz*1.5)}px">{_arrow(int(sz*1.3), "var(--ink)" if bg != "navy" else "#fff", "right")}</div>'
    main = f'<div style="display:flex;gap:{p["gap"]}px;align-items:flex-start">{arrow.join(cells)}</div>'
    return compose(fmt, bg, art, p, main)

# ------------------------------------------------------------------------------------------ chat
# A confident AI answer with one flagged detail. Fields: message (wrap the wrong bit in [brackets]),
# confidence (sticker text), correction, checks[] (numbered questions).

def chat(art, fmt, p, bg):
    sz, w = p["csz"], p["cw"]
    msg = esc(art["message"])
    import re
    msg = re.sub(r"\[(.+?)\]", r'<span style="background:var(--pink);color:#fff;border-radius:8px;padding:0 .2em">\1</span>', msg)
    conf = (f'<div style="position:absolute;right:20px;top:-{sz}px">{sticker(art["confidence"], int(sz*.7), 5, shadow="var(--blue)")}</div>'
            if art.get("confidence") else "")
    main = (f'<div style="width:{w}px;position:relative">{conf}'
            f'<div style="display:flex;gap:{int(sz*.5)}px;align-items:flex-end">'
            f'<div style="width:{int(sz*1.8)}px;height:{int(sz*1.8)}px;border-radius:50%;background:{"var(--green)" if bg == "navy" else "var(--navy)"};color:{"var(--ink)" if bg == "navy" else "#fff"};display:flex;align-items:center;justify-content:center;font-size:{int(sz*.95)}px;flex-shrink:0">{icon("sparkle")}</div>'
            f'<div style="flex:1;background:#EDF2FA;border-radius:28px 28px 28px 6px;padding:{int(sz*.75)}px {int(sz*.85)}px">'
            f'<div class="sub" style="font-size:{sz}px;font-weight:800;line-height:1.35;color:var(--ink)">{msg}</div></div></div>'
            + (f'<div style="display:flex;align-items:center;gap:10px;margin:{int(sz*.5)}px 0 0 {int(sz*2.3)}px;color:#E5364B;font-family:Mulish;font-weight:800;font-size:{int(sz*.85)}px">'
               f'<span style="display:flex;font-size:{int(sz*.9)}px">{icon("flag", "fill")}</span>{esc(art["correction"])}</div>' if art.get("correction") else "")
            + "</div>")
    q = p["qsz"]
    col = "#fff" if bg == "navy" else "var(--ink)"
    checks = (f'<div style="display:flex;flex-direction:column;gap:{p["qgap"]}px">' +
              "".join(f'<div style="display:flex;align-items:center;gap:{int(q*.55)}px">'
                      f'<span class="hd" style="width:{int(q*1.5)}px;height:{int(q*1.5)}px;border-radius:50%;background:var(--green);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:{int(q*.8)}px;letter-spacing:0;flex-shrink:0">{i}</span>'
                      f'<span class="sub" style="font-size:{q}px;font-weight:800;color:{col}">{esc(t)}</span></div>' for i, t in enumerate(art.get("checks", []), 1)) + "</div>")
    if fmt == "f169":
        return compose(fmt, bg, art, p, main, side=checks)
    return compose(fmt, bg, art, p, main, post=checks)

# ------------------------------------------------------------------------------------------ statement
# Fallback: a big headline, a supporting line and up to three stickers. Fields: stickers[].

def statement(art, fmt, p, bg):
    pills = ""
    if art.get("stickers"):
        tilts = [-4, 3, -2]
        pills = (f'<div style="display:flex;gap:{int(p["stk"]*.5)}px;flex-wrap:wrap">' +
                 "".join(sticker(t, p["stk"], tilts[i % 3]) for i, t in enumerate(art["stickers"][:3])) + "</div>")
    return compose(fmt, bg, art, p, pills)

# ------------------------------------------------------------------------------------------ defaults

ARCHETYPES = {"compare": compare, "blocks": blocks, "checklist": checklist, "ab": ab,
              "focus": focus, "flow": flow, "chat": chat, "statement": statement}

D = {
 "compare": {
  "f45":  dict(top=150, hl=132, hlw=820, mt=64, w=888, title=60, line=34, small=30, gap=28, h=500, sub="after", sub_size=38, sub_mt=44,
               shapes=[["dot", 870, -170, 340, "blue"], ["cross", 860, 1000, 110, "yellow"]]),
  "f916": dict(top=200, hl=136, hlw=900, mt=70, w=828, title=56, line=34, small=30, gap=26, h=560, sub="after", sub_size=40, sub_mt=48,
               shapes=[["dot", 830, -210, 400, "blue"], ["cross", 860, 1250, 120, "yellow"], ["dot", -160, 1620, 460, "green"]]),
  "f169": dict(top=110, hl=100, hlw=670, bx=780, by=150, w=724, title=54, line=28, small=0, gap=24, h=600, sub="before", sub_size=36, sub_mt=36,
               shapes=[["dot", 1420, 780, 280, "blue"], ["cross", 560, 560, 90, "yellow"]]),
 },
 "blocks:numbered": {
  "f45":  dict(top=120, hl=118, hlw=860, mt=52, w=888, h=132, t=50, s=30, gap=18, badge=44, post_mt=44,
               shapes=[["dot", 900, 40, 120, "pink"], ["cross", 880, 1040, 120, "yellow"]]),
  "f916": dict(top=200, hl=136, hlw=800, mt=60, w=828, h=150, t=54, s=32, gap=20, badge=46, post_mt=50,
               shapes=[["dot", 840, 110, 150, "pink"], ["cross", 880, 1230, 130, "yellow"], ["dot", 560, 1640, 520, "blue"]]),
  "f169": dict(top=130, hl=104, hlw=660, bx=780, by=110, w=724, h=150, t=50, s=30, gap=20, badge=38, side_mt=44,
               shapes=[["dot", 520, -80, 200, "pink"], ["cross", 560, 680, 90, "yellow", 10]]),
 },
 "blocks:flow": {
  "f45":  dict(top=130, hl=132, hlw=800, mt=54, w=888, h=118, sz=48, gap=8, arrow=40,
               shapes=[["dot", 860, -100, 260, "blue"], ["cross", 40, 1060, 100, "yellow"]]),
  "f916": dict(top=210, hl=146, hlw=800, mt=64, w=828, h=132, sz=48, gap=10, arrow=44,
               shapes=[["dot", 820, -120, 320, "blue"], ["cross", 880, 1280, 110, "yellow"], ["dot", 520, 1620, 520, "pink"]]),
  "f169": dict(top=130, hl=112, hlw=620, bx=780, by=70, w=724, h=128, sz=44, gap=6, arrow=38, sub="before", sub_size=34, sub_mt=36,
               shapes=[["dot", 1430, 770, 260, "blue"], ["cross", 600, 600, 90, "yellow"]]),
 },
 "checklist": {
  "f45":  dict(top=140, hl=136, hlw=780, pre_mt=50, mt=64, w=876, sz=38, gap=26, pad=48, stk=42,
               shapes=[["dot", 860, -230, 400, "blue"], ["dot", 900, 1060, 90, "pink"]]),
  "f916": dict(top=220, hl=150, hlw=760, pre_mt=60, mt=76, w=816, sz=38, gap=28, pad=52, stk=46,
               shapes=[["dot", 760, -180, 460, "blue"], ["dot", 900, 1290, 90, "pink"], ["dot", -200, 1600, 520, "navy"]]),
  "f169": dict(top=120, hl=118, hlw=620, bx=800, by=150, w=690, sz=36, gap=26, pad=48, stk=38, side_mt=44,
               shapes=[["dot", 1400, -140, 320, "blue"], ["dot", 660, 760, 80, "pink"]]),
 },
 "ab": {
  "f45":  dict(top=130, hl=132, hlw=820, mt=60, s=420, tgap=48, post_mt=48, psz=36, pmb=22, csz=38, cgap=18,
               shapes=[["cross", 880, 70, 110, "yellow"], ["dot", -120, 1060, 180, "pink"]]),
  "f916": dict(top=210, hl=136, hlw=900, mt=70, s=400, tgap=36, post_mt=56, psz=38, pmb=24, csz=40, cgap=18,
               shapes=[["cross", 880, 90, 120, "yellow"], ["dot", 700, 1580, 520, "pink"]]),
  "f169": dict(top=120, hl=102, hlw=680, bx=820, by=270, s=330, tgap=36, side_mt=40, psz=32, pmb=20, csz=30, cgap=12,
               shapes=[["cross", 660, 60, 90, "yellow"], ["dot", 1440, 720, 220, "pink"]]),
 },
 "focus": {
  "f45":  dict(top=130, hl=132, hlw=820, mt=96, w=874, sz=46, ax=400, ay=960, aw=560, asz=40, atilt=-5,
               shapes=[["dot", 840, -110, 300, "yellow"], ["cross", 60, 1040, 110, "pink", 12]]),
  "f916": dict(top=200, hl=146, hlw=820, mt=110, w=814, sz=42, post_mt=70, aml=120, aw=560, asz=38, atilt=-5,
               shapes=[["dot", 800, -120, 360, "yellow"], ["cross", 860, 1250, 120, "pink", 12], ["dot", -180, 1600, 520, "blue"]]),
  "f169": dict(top=130, hl=112, hlw=640, bx=800, by=170, w=680, sz=34, ax=1000, ay=640, aw=470, asz=32, atilt=4, sub="before", sub_size=34, sub_mt=36,
               shapes=[["dot", 1380, -140, 300, "yellow"], ["cross", 560, 650, 90, "pink", 12]]),
 },
 "flow": {
  "f45":  dict(top=130, hl=132, hlw=840, mt=150, s=244, sz=36, gap=6, sub="before", sub_size=38, sub_mt=36,
               shapes=[["dot", 820, -160, 380, "blue"], ["dot", -100, 900, 160, "pink"]]),
  "f916": dict(top=220, hl=136, hlw=900, mt=150, s=220, sz=36, gap=6, sub="before", sub_size=40, sub_mt=40,
               shapes=[["dot", 780, -180, 440, "blue"], ["dot", 820, 1640, 460, "navy"]]),
  "f169": dict(mode="stacked", top=120, hl=100, hlw=1400, bx=330, by=330, s=230, sz=32, gap=22,
               shapes=[["dot", 1400, -160, 340, "blue"], ["dot", 1440, 720, 200, "pink"]]),
 },
 "chat": {
  "f45":  dict(top=130, hl=132, hlw=800, mt=110, cw=888, csz=38, post_mt=64, qsz=38, qgap=22,
               shapes=[["cross", 880, 60, 110, "yellow"], ["dot", 880, 1000, 120, "pink"]]),
  "f916": dict(top=210, hl=146, hlw=820, mt=130, cw=828, csz=40, post_mt=80, qsz=40, qgap=26,
               shapes=[["cross", 880, 80, 120, "yellow"], ["dot", -160, 1620, 500, "blue"]]),
  "f169": dict(top=120, hl=104, hlw=620, bx=790, by=260, cw=720, csz=36, side_mt=48, qsz=32, qgap=20,
               shapes=[["cross", 730, 36, 80, "yellow"], ["dot", 1440, 720, 220, "pink"]]),
 },
 "statement": {
  "f45":  dict(top=300, hl=150, hlw=860, mt=64, stk=44, sub="before", sub_size=44, sub_mt=44,
               shapes=[["dot", 780, -160, 420, "blue"], ["cross", 860, 1000, 120, "yellow"]]),
  "f916": dict(top=380, hl=160, hlw=860, mt=80, stk=46, sub="before", sub_size=46, sub_mt=50,
               shapes=[["dot", 760, -180, 460, "blue"], ["cross", 860, 1250, 120, "yellow"], ["dot", -180, 1620, 480, "pink"]]),
  "f169": dict(top=200, hl=130, hlw=1200, bx=96, by=600, stk=38, sub="before", sub_size=40, sub_mt=40, mode="stacked",
               shapes=[["dot", 1360, -140, 360, "blue"], ["cross", 1400, 700, 110, "yellow"]]),
 },
}


def params(art: dict, fmt: str) -> dict:
    key = art["archetype"]
    if key == "blocks":
        key = f"blocks:{art.get('style', 'numbered')}"
    p = dict(D[key][fmt])
    p.update((art.get("tune") or {}).get(fmt, {}))
    return p


def render_body(art: dict, fmt: str) -> str:
    if art["archetype"] not in ARCHETYPES:
        raise ValueError(f"Unknown archetype '{art['archetype']}'. Use one of: {', '.join(ARCHETYPES)}")
    return ARCHETYPES[art["archetype"]](art, fmt, params(art, fmt), art.get("bg", "white"))
