"""Turn rendered PNGs + a spec into the weekly publishing pack.

    python3 -m social_kit.pack specs/2026-11-02.json                     # pack, zip, review page
    python3 -m social_kit.pack specs/2026-11-02.json --page-url URL      # also write Drive doc + email text

Outputs under social/out/<week_start>/:
  pack/<platform>/<slug>_<platform>_<WxH>.png, pack/captions.md
  univelcity-social-<week_start>.zip
  site/index.html + site/img/*      (publish this folder as the review page)
  report.json                        (lint results)
  drive_doc.md, email.md             (only with --page-url)
"""
from __future__ import annotations

import argparse
import datetime as dt
import html
import json
import re
import shutil
import zipfile

from .build import load, out_dir
from .lint import check

PLAT = [  # key, label, art format, size
    ("instagram", "Instagram", "f45", "1080 × 1350"),
    ("facebook", "Facebook", "f45", "1080 × 1350"),
    ("x", "X", "f169", "1600 × 900"),
    ("tiktok", "TikTok", "f916", "1080 × 1920"),
]


def link(post, spec, src):
    base = post.get("url", "https://univelcity.com/courses")
    return f"{base}?utm_source={src}&utm_medium=social&utm_campaign={spec['campaign']}&utm_content={post['slug']}"


def day_label(d):
    return dt.date.fromisoformat(d).strftime("%a %-d %b")


def x_len(text):
    return len(re.sub(r"https?://\S+", "x" * 23, text))


def build_pack(spec):
    d = out_dir(spec); rd = d / "renders"
    pack, site = d / "pack", d / "site"
    for p in (pack, site): shutil.rmtree(p, ignore_errors=True); p.mkdir()
    (site / "img").mkdir()
    missing = [f"{p['slug']}_{f}" for p in spec["posts"] for f in ("f45", "f916", "f169") if not (rd / f"{p['slug']}_{f}.png").exists()]
    if missing:
        raise SystemExit(f"Missing renders, run build first: {missing}")

    for p in spec["posts"]:
        p["_caps"], p["_files"] = {}, {}
        for key, label, fmt, size in PLAT:
            name = f"{p['slug']}_{key}_{size.replace(' × ', 'x')}.png"
            (pack / key).mkdir(exist_ok=True)
            shutil.copy(rd / f"{p['slug']}_{fmt}.png", pack / key / name)
            p["_files"][key] = f"{key}/{name}"
            p["_caps"][key] = p["captions"][key].replace("{link}", link(p, spec, key))
        for fmt in ("f45", "f169", "f916"):
            shutil.copy(rd / f"{p['slug']}_{fmt}.png", site / "img" / f"{p['slug']}_{fmt}.png")

    report = check(spec)
    (d / "report.json").write_text(json.dumps(report, indent=2))

    md = [f"# Univelcity social posts: week of {spec['week_start']}", "",
          f"Theme: {spec['theme'].replace('[', '').replace(']', '')}. Source: Meta content calendar, Calendar tab.", ""]
    for p in spec["posts"]:
        md += [f"## {day_label(p['date'])}: {p['title']}", ""]
        for key, label, fmt, size in PLAT:
            md += [f"### {label} ({size})", f"Image: {p['_files'][key]}", "", p["_caps"][key], ""]
    (pack / "captions.md").write_text("\n".join(md))
    clean = {**spec, "posts": [{k: v for k, v in q.items() if not k.startswith("_")} for q in spec["posts"]]}
    (pack / "spec.json").write_text(json.dumps(clean, indent=2, ensure_ascii=False))

    zp = d / f"univelcity-social-{spec['week_start']}.zip"
    with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(pack.rglob("*")):
            if f.is_file(): z.write(f, f.relative_to(pack))

    (site / "index.html").write_text(review_page(spec, report))
    errors = [r for r in report if r["level"] == "error"]
    print(f"pack: {pack}\nzip: {zp}\nsite: {site}\nlint: {len(errors)} error(s), {len(report) - len(errors)} other")
    return d


def review_page(spec, report):
    e = html.escape
    first = dt.date.fromisoformat(spec["week_start"])
    title = f"Univelcity Social {first.strftime('%-d %b')}"
    theme = re.sub(r"\[(.+?)\]", r"<em>\1</em>", e(spec["theme"]))
    last = dt.date.fromisoformat(spec["posts"][-1]["date"]) if spec["posts"] else first
    drafts = [p for p in spec["posts"] if p.get("row_status", "planned") != "ready"]
    notes = list(spec.get("notes", []))
    if drafts:
        notes.insert(0, f"{len(drafts)} of {len(spec['posts'])} posts are drafts: their calendar rows are not marked ready yet. Approve before scheduling.")
    warn = [r for r in report if r["level"] == "warn"]
    if warn:
        notes.append("Lint warnings: " + "; ".join(f"{r['slug']}: {r['msg']}" for r in warn[:6]))
    cards = []
    for i, p in enumerate(spec["posts"]):
        tabs = "".join(f'<button class="tab" role="tab" aria-selected="{str(k == "instagram").lower()}" data-p="{i}" data-k="{k}">{l}</button>' for k, l, *_ in PLAT)
        panes = ""
        for key, label, fmt, size in PLAT:
            extra = f" · {x_len(p['_caps'][key])}/280" if key == "x" else ""
            panes += (f'<div class="pane" data-p="{i}" data-k="{key}"{"" if key == "instagram" else " hidden"}>'
                      f'<div class="art"><img src="img/{p["slug"]}_{fmt}.png" alt="{e(p["title"])}, {label} artwork" loading="lazy"></div>'
                      f'<div class="copy"><div class="meta"><span>{label} · {size}{extra}</span>'
                      f'<button class="cp" type="button">Copy caption</button></div>'
                      f'<pre>{e(p["_caps"][key])}</pre><p class="fname">{e(p["_files"][key])}</p></div></div>')
        chip = '<span class="draft">Draft</span>' if p in drafts else ""
        cards.append(f'<article class="post"><header><span class="day">{day_label(p["date"])}</span><h2>{e(p["title"])}</h2>{chip}</header>'
                     f'<div class="tabs" role="tablist">{tabs}</div>{panes}</article>')
    notes_html = "".join(f"<li>{e(n)}</li>" for n in notes)
    return f"""<title>{title}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Sans:wght@700;800;900&family=Mulish:wght@500;600;700;800&display=swap">
<style>
/* Layout: one column of post cards; each pairs artwork with copy-ready captions, tabbed by platform. */
:root{{--bg:#F1F3F8;--surface:#FFFFFF;--fg:#0A0F1E;--muted:#64708A;--line:#E3E7EF;--accent:#60C26A;--accent-ink:#0A0F1E;--pill:#0A0F1E;--pill-fg:#FFFFFF;--warn:#FFF4DB;--warn-fg:#7A4B00;
 --display:"Fira Sans",system-ui,sans-serif;--body:"Mulish",system-ui,sans-serif}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#000C1D;--surface:#00132C;--fg:#F1F3F8;--muted:#96A0B5;--line:#1C2E4A;--pill:#60C26A;--pill-fg:#0A0F1E;--warn:#3A2A05;--warn-fg:#FFD98A;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#000C1D;--surface:#00132C;--fg:#F1F3F8;--muted:#96A0B5;--line:#1C2E4A;--pill:#60C26A;--pill-fg:#0A0F1E;--warn:#3A2A05;--warn-fg:#FFD98A;color-scheme:dark}}
body{{background:var(--bg);color:var(--fg);font-family:var(--body);font-size:16px}}
.wrap{{max-width:1120px;margin:0 auto;padding-block:48px 80px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:28px}}
.top h1{{font-family:var(--display);font-weight:900;letter-spacing:-.04em;line-height:.92;font-size:clamp(40px,7vw,76px);margin:0;text-wrap:balance}}
.top h1 em{{font-style:normal;color:var(--accent)}}
.top p{{color:var(--muted);font-weight:600;max-width:62ch;line-height:1.5;margin:14px 0 0}}
.notes{{background:var(--surface);border:2px solid var(--line);border-radius:20px;padding:20px 24px}}
.notes h3{{font-family:var(--display);font-weight:800;margin:0 0 10px;font-size:20px}}
.notes ul{{margin:0;padding-left:20px;line-height:1.55;font-weight:600}}
.notes li+li{{margin-top:6px}}
.post{{background:var(--surface);border:2px solid var(--line);border-radius:28px;padding:28px;display:flex;flex-direction:column;gap:18px}}
.post header{{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}}
.day{{font-family:var(--display);font-weight:800;background:var(--accent);color:var(--accent-ink);padding:6px 14px;border-radius:999px;font-size:15px}}
.draft{{font-family:var(--display);font-weight:800;background:var(--warn);color:var(--warn-fg);padding:6px 14px;border-radius:999px;font-size:14px}}
.post h2{{font-family:var(--display);font-weight:900;letter-spacing:-.035em;font-size:clamp(28px,4vw,40px);margin:0;line-height:1}}
.tabs{{display:flex;gap:8px;flex-wrap:wrap}}
.tab{{font:700 15px var(--display);border:2px solid var(--line);background:transparent;color:var(--fg);border-radius:999px;padding:9px 18px;cursor:pointer}}
.tab[aria-selected="true"]{{background:var(--pill);color:var(--pill-fg);border-color:var(--pill)}}
.tab:focus-visible,.cp:focus-visible{{outline:3px solid var(--accent);outline-offset:2px}}
.pane{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}}
.pane[hidden]{{display:none!important}}
.art{{display:flex;justify-content:center;background:var(--bg);border-radius:20px;padding:20px}}
.art img{{display:block;border-radius:10px;box-shadow:0 10px 30px rgba(10,15,30,.12);max-height:560px;width:auto;max-width:100%}}
.copy{{min-width:0;display:flex;flex-direction:column;gap:12px}}
.meta{{display:flex;justify-content:space-between;align-items:center;gap:12px;color:var(--muted);font-weight:700;font-size:14px;font-variant-numeric:tabular-nums}}
.cp{{font:700 14px var(--display);background:var(--pill);color:var(--pill-fg);border:0;border-radius:999px;padding:9px 16px;cursor:pointer;white-space:nowrap}}
pre{{white-space:pre-wrap;word-break:break-word;font:600 16px/1.55 var(--body);margin:0;background:var(--bg);border-radius:16px;padding:18px 20px}}
.fname{{margin:0;color:var(--muted);font-size:13px;font-weight:600;word-break:break-all}}
@media (max-width:760px){{.pane{{grid-template-columns:1fr}}.post{{padding:18px;border-radius:22px}}.art img{{max-height:440px}}}}
</style>
<div class="wrap">
<section class="top"><h1>{theme}</h1>
<p>{len(spec['posts'])} posts for {first.strftime('%-d %b')} to {last.strftime('%-d %b')}, from the Meta content calendar. Each has artwork sized per platform and a caption ready to paste. The image files are in the weekly zip.</p></section>
<section class="notes" aria-label="Before you post"><h3>Before you post</h3><ul>{notes_html}</ul></section>
{''.join(cards)}
</div>
<script>
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{{
  const p=t.dataset.p,k=t.dataset.k;
  document.querySelectorAll(`.tab[data-p="${{p}}"]`).forEach(b=>b.setAttribute('aria-selected',String(b===t)));
  document.querySelectorAll(`.pane[data-p="${{p}}"]`).forEach(x=>x.hidden=x.dataset.k!==k);
}}));
document.querySelectorAll('.cp').forEach(b=>b.addEventListener('click',()=>{{
  const pre=b.closest('.copy').querySelector('pre');
  const done=()=>{{b.textContent='Copied';setTimeout(()=>b.textContent='Copy caption',1600)}};
  const sel=()=>{{const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected: press copy'}};
  try{{navigator.clipboard.writeText(pre.textContent).then(done,sel)}}catch(e){{sel()}}
}}));
</script>
"""


def notify_texts(spec, page_url):
    d = out_dir(spec)
    first = dt.date.fromisoformat(spec["week_start"])
    drafts = [p for p in spec["posts"] if p.get("row_status", "planned") != "ready"]
    flags = list(spec.get("notes", []))
    doc = [f"Univelcity social posts: week of {first.strftime('%-d %B %Y')}", "",
           f"Review page with artwork: {page_url}", f"Theme: {spec['theme'].replace('[', '').replace(']', '')}", ""]
    if drafts:
        doc += [f"{len(drafts)} of {len(spec['posts'])} posts are drafts until their calendar rows are marked ready.", ""]
    if flags:
        doc += ["Flags"] + [f"- {f}" for f in flags] + [""]
    for p in spec["posts"]:
        doc += [f"{day_label(p['date'])}: {p['title']}", ""]
        for key, label, fmt, size in PLAT:
            doc += [f"{label}", p["captions"][key].replace("{link}", link(p, spec, key)), ""]
    (d / "drive_doc.md").write_text("\n".join(doc))
    email = [f"Subject: Social posts ready for review: week of {first.strftime('%-d %b')}", "",
             f"{len(spec['posts'])} posts for the week of {first.strftime('%-d %b')} are built for Instagram, Facebook, X and TikTok.", "",
             f"Review page: {page_url}", ""]
    email += [f"- {day_label(p['date'])}: {p['title']}" + (" (draft)" if p in drafts else "") for p in spec["posts"]]
    if flags:
        email += ["", "Needs your decision:"] + [f"- {f}" for f in flags]
    (d / "email.md").write_text("\n".join(email))
    print(f"drive doc: {d / 'drive_doc.md'}\nemail: {d / 'email.md'}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("spec"); ap.add_argument("--page-url")
    a = ap.parse_args()
    spec = load(a.spec)
    build_pack(spec)
    if a.page_url:
        notify_texts(load(a.spec), a.page_url)
