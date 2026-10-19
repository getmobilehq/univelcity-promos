"""Deterministic calendar ingestion: connector text -> rows.json -> spec skeleton -> check.

    python3 -m social_kit.calendar parse out/2026-11-09/calendar.txt --week 2026-11-09   # -> out/<week>/rows.json
    python3 -m social_kit.calendar scaffold --week 2026-11-09                            # -> specs/<week>.json
    python3 -m social_kit.calendar validate specs/2026-11-09.json                        # exit 1 on mismatch

parse reads the Google Drive connector's read_file_content text for the sheet (the raw text, or the JSON it
arrives in) and pulls the Weeks, Calendar and Courses tabs out of its markdown tables. It keeps the target
week's Calendar rows, drops status skip, marks cells that end in "..." as truncated and joins course rows to
the Courses tab. If the connector returned fewer rows than the tab's range says it has, it stops: rows were
sampled away and the week would silently lose posts.

scaffold writes the spec skeleton: slug, date, row_status, title, url, campaign, the row's copy verbatim in
`source`, and empty art and captions for the agent to fill. It never overwrites an existing spec.

validate checks a filled spec against rows.json: no row lost or invented, slug, date, url and row_status
unchanged, and any title that differs from the calendar headline has a note naming that headline.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys

from .kit import SOCIAL

DEFAULT_URL = "https://univelcity.com/courses"   # pack.py uses the same default when a post has no url
SOURCE_COLS = ("hook", "primary_text", "headline", "description", "visual_notes", "notes")
TABS = ("Weeks", "Calendar", "Courses")


def _unescape(cell: str) -> str:
    return re.sub(r"\\([\\`*_{}\[\]()#+\-.!|<>~])", r"\1", cell.strip())


def _cells(line: str) -> list[str]:
    parts = re.split(r"(?<!\\)\|", line.strip())
    return [_unescape(c) for c in parts[1:-1]]


def _text(raw: str) -> str:
    """The connector result is JSON with fileContent; agents may save either that or the text inside it."""
    if raw.lstrip().startswith("{"):
        try:
            return json.loads(raw)["fileContent"]
        except (ValueError, KeyError):
            pass
    return raw


def tables(raw: str) -> dict[str, dict]:
    """Every sheet's first markdown table as {name: {"rows": [dict], "range_rows": int | None}}."""
    out, name, rng, lines = {}, None, None, _text(raw).splitlines()
    for i, line in enumerate(lines):
        if m := re.match(r"### Sheet Name:\s*(.+?)\s*$", line):
            name, rng = m.group(1), None
        elif m := re.match(r"### Table Range:\s*[A-Z]+(\d+):[A-Z]+(\d+)", line):
            rng = int(m.group(2)) - int(m.group(1))   # data rows below the header
        elif name and name not in out and line.startswith("### Table Sample Data"):
            block = []
            for l in lines[i + 1:]:
                if not l.startswith("|"): break
                block.append(l)
            # The connector emits a blank header row and an alignment row; the sheet's own header comes next.
            body = [_cells(l) for l in block if not re.fullmatch(r"\|[\s:|-]*\|", l.strip())]
            body = [r for r in body if any(r)]
            head, data = body[0], body[1:]
            out[name] = {"rows": [dict(zip(head, r)) for r in data], "range_rows": rng}
    return out


def _truncated(row: dict) -> dict:
    return {k: True for k, v in row.items() if v.endswith("...")}


def slug_for(row: dict) -> str:
    if row.get("utm_content"):
        return row["utm_content"]
    return f"{row['date']}-" + "-".join(re.findall(r"[a-z0-9]+", row["headline"].lower())[:4])


def parse(raw: str, week: str) -> dict:
    t = tables(raw)
    missing = [n for n in TABS if n not in t]
    if missing:
        sys.exit(f"Connector output has no {', '.join(missing)} tab(s). Is this the content calendar?")
    for n in TABS:
        got, want = len(t[n]["rows"]), t[n]["range_rows"]
        if want is not None and got < want:
            sys.exit(f"{n} tab: the connector returned {got} of {want} rows, so some were sampled away. "
                     "Don't build from this; retry or fall back to reading the rows by hand.")
    courses = {c["id"]: c for c in t["Courses"]["rows"] if c.get("id")}
    weeks = [w for w in t["Weeks"]["rows"] if w.get("week_start") == week]
    rows = []
    for r in t["Calendar"]["rows"]:
        if r.get("week") != week or r.get("status", "").lower() == "skip":
            continue
        row = {**r, "slug": slug_for(r), "truncated": _truncated(r)}
        if r.get("course_id"):
            row["course"] = courses.get(r["course_id"])   # None means the Courses tab has no such id
        rows.append(row)
    rows.sort(key=lambda r: r["date"])
    wk = {**weeks[0], "truncated": _truncated(weeks[0])} if weeks else None
    return {"week": week, "weeks_row": wk, "rows": rows}


def campaign_slug(week: str, theme: str) -> str:
    return week + "-" + "-".join(re.findall(r"[a-z0-9]+", theme.lower()))


def scaffold(data: dict) -> dict:
    week, wk = data["week"], data["weeks_row"] or {}
    theme = wk.get("theme", "")
    notes = []
    if wk.get("truncated"):
        notes += [f"The Weeks tab's {c} cell for this week is cut off in the connector output." for c in wk["truncated"]]
    posts = []
    for r in data["rows"]:
        for c in r["truncated"]:
            notes.append(f"{r['slug']}: the calendar's {c} cell is cut off in the connector output; "
                         "this post was built from what came through.")
        if r.get("course_id") and not r.get("course"):
            notes.append(f"{r['slug']}: course_id '{r['course_id']}' isn't on the Courses tab.")
        post = {"slug": r["slug"], "date": r["date"], "row_status": r.get("status", "planned"),
                "title": r.get("headline", ""), "url": r.get("destination_url") or DEFAULT_URL,
                "source": {c: r.get(c, "") for c in SOURCE_COLS}}
        if r.get("course"):
            post["source"]["course"] = {k: r["course"][k] for k in ("title", "level", "duration")}
        post.update(art={}, captions={})
        posts.append(post)
    return {"week_start": week, "theme": theme, "campaign": campaign_slug(week, theme),
            "week_status": wk.get("status", "review"), "allow_urgency": False, "notes": notes, "posts": posts}


def validate(spec: dict, data: dict) -> list[str]:
    errs = []
    if spec.get("week_start") != data["week"]:
        errs.append(f"spec week_start {spec.get('week_start')} but rows.json is for {data['week']}")
    rows = {r["slug"]: r for r in data["rows"]}
    posts = {p.get("slug"): p for p in spec.get("posts", [])}
    errs += [f"{s}: calendar row has no post (row lost)" for s in rows if s not in posts]
    errs += [f"{s}: post has no calendar row (invented, or slug changed)" for s in posts if s not in rows]
    notes = " ".join(spec.get("notes", [])).lower()
    for s in rows.keys() & posts.keys():
        r, p = rows[s], posts[s]
        want = {"date": r["date"], "url": r.get("destination_url") or DEFAULT_URL, "row_status": r.get("status", "planned")}
        got = {"date": p.get("date"), "url": p.get("url", DEFAULT_URL), "row_status": p.get("row_status", "planned")}
        errs += [f"{s}: {k} is '{got[k]}' but the calendar says '{want[k]}'" for k in want if got[k] != want[k]]
        if p.get("title") != r.get("headline") and r.get("headline", "").lower() not in notes:
            errs.append(f"{s}: title '{p.get('title')}' differs from the calendar headline '{r.get('headline')}' "
                        "and no note names that headline")
    return errs


def rows_path(week: str) -> pathlib.Path:
    return SOCIAL / "out" / week / "rows.json"


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("parse"); p.add_argument("connector_output"); p.add_argument("--week", required=True)
    s = sub.add_parser("scaffold"); s.add_argument("--week", required=True); s.add_argument("--force", action="store_true")
    v = sub.add_parser("validate"); v.add_argument("spec"); v.add_argument("--rows")
    a = ap.parse_args()

    if a.cmd == "parse":
        data = parse(pathlib.Path(a.connector_output).read_text(), a.week)
        out = rows_path(a.week); out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(data, indent=2, ensure_ascii=False))
        cut = sum(len(r["truncated"]) for r in data["rows"])
        print(f"{len(data['rows'])} row(s) for {a.week}, {cut} cut-off cell(s): {out}")
        if not data["rows"]:
            sys.exit(3)   # AGENT.md: no rows for the target week
    elif a.cmd == "scaffold":
        data = json.loads(rows_path(a.week).read_text())
        out = SOCIAL / "specs" / f"{a.week}.json"
        if out.exists() and not a.force:
            sys.exit(f"{out} exists; not overwriting (use --force)")
        out.write_text(json.dumps(scaffold(data), indent=2, ensure_ascii=False) + "\n")
        print(f"skeleton: {out}")
    else:
        spec = json.loads(pathlib.Path(a.spec).read_text())
        rp = pathlib.Path(a.rows) if a.rows else rows_path(spec["week_start"])
        if not rp.exists():
            sys.exit(f"{rp} not found; run parse first")
        errs = validate(spec, json.loads(rp.read_text()))
        for e in errs:
            print(f"ERROR {e}")
        print(f"{len(errs)} mismatch(es) against the calendar")
        sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
