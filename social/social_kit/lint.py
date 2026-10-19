"""Brand and platform checks for a week spec. Errors block publishing; warnings go in the report.

    python3 -m social_kit.lint specs/2026-11-02.json

A post can allow a rule with a reason, e.g. "lint_allow": {"geography": "Language names, approved by Joseph"}.
A spec can set "allow_urgency": true once Joseph has confirmed real cohort dates.
"""
from __future__ import annotations

import argparse
import json
import re
import sys

from .build import load

BANNED = ["bootcamp", "ninja", "rockstar", "guru", "journey", "unlock", "unleash", "supercharge",
          "world-class", "revolutionary", "game-changer", "10x", "empowerment"]
GEOGRAPHY = ["nigeria", "nigerian", "lagos", "abuja", "africa", "african", "ibadan", "kano", "port harcourt",
             "london", "uk", "united kingdom", "ghana", "kenya"]
VENDORS = ["openai", "chatgpt", "gpt", "claude", "anthropic", "gemini", "llama", "mistral", "copilot",
           "deepseek", "grok", "midjourney"]
EVENTS_WARN = ["moonshot", "techcabal", "nitda", "devday"]
URGENCY = ["cohort", "deadline", "last chance", "limited", "hurry", "spots left", "seats", "enrol by",
           "enroll by", "starts on", "apply now", "closing soon", "don't miss"]
COMPARATIVE = ["the first", "#1", "number one", "most employable", "leading", "best-in-class"]
EMOJI = re.compile("[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F000-\U0001F2FF\U0001F900-\U0001F9FF⭐✅]")
LIMITS = {"instagram": 2200, "facebook": 63206, "x": 280, "tiktok": 2200}


def _words(text, terms):
    t = text.lower()
    return [w for w in terms if re.search(rf"(?<![a-z0-9]){re.escape(w)}(?![a-z0-9])", t)]


def _strings(obj, path=""):
    if isinstance(obj, str):
        yield path, obj
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k in ("tune", "icon", "archetype", "bg", "kind", "style", "odd"):
                continue
            yield from _strings(v, f"{path}.{k}" if path else k)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from _strings(v, f"{path}[{i}]")


def check(spec: dict) -> list[dict]:
    out = []
    for p in spec["posts"]:
        slug, allow = p["slug"], p.get("lint_allow", {})
        def add(slug, field, level, rule, msg, allow=allow):
            if rule in allow:   # allowed with a reason; keep it visible in the report
                level, msg = "info", f"{msg} Allowed: {allow[rule]}"
            out.append(dict(slug=slug, field=field, level=level, rule=rule, msg=msg))
        texts = [("art." + f, s) for f, s in _strings(p["art"])] + [(f"captions.{k}", v) for k, v in p["captions"].items()]
        for field, s in texts:
            plain = re.sub(r"https?://\S+", "", s).replace("{link}", "")
            if "—" in plain: add(slug, field, "error", "em-dash", "Em dash found. Use a full stop or colon.")
            if re.search(r"\s–\s", plain): add(slug, field, "error", "spaced-dash", "Spaced en dash found.")
            if EMOJI.search(plain): add(slug, field, "error", "emoji", "Emoji found.")
            for w in _words(plain, BANNED): add(slug, field, "error", "banned-word", f"'{w}' is on the avoid list.")
            for w in _words(plain, VENDORS): add(slug, field, "error", "vendor-name", f"'{w}': keep copy free of model and vendor names.")
            for w in _words(plain, GEOGRAPHY): add(slug, field, "error", "geography", f"'{w}': geography never appears in brand copy.")
            for w in _words(plain, EVENTS_WARN): add(slug, field, "warn", "event-name", f"'{w}': named events or agencies need a human decision.")
            if not spec.get("allow_urgency"):
                for w in _words(plain, URGENCY): add(slug, field, "error", "urgency", f"'{w}': no cohort dates or urgency until Joseph confirms real ones.")
            for w in _words(plain, COMPARATIVE): add(slug, field, "warn", "comparative", f"'{w}': no comparative claims.")
            if re.search(r"\d+(\.\d+)?\s?%|\b\d{1,3}(,\d{3})+\+?", plain) and "14,000+" not in plain:
                add(slug, field, "warn", "figure", "A figure appears. Only verified figures may be used (14,000+ trained since 2016).")
        hl = p["art"]["headline"].replace("[", "").replace("]", "")
        caps = [w for w in hl.split()[1:] if w[:1].isupper() and w.upper() != w]
        if len(caps) >= 2: add(slug, "art.headline", "warn", "case", "Looks like Title Case. Use sentence case.")
        for k, v in p["captions"].items():
            n = len(re.sub(r"https?://\S+|\{link\}", "x" * 23, v))
            if n > LIMITS[k]: add(slug, f"captions.{k}", "error", "length", f"{n} characters; limit is {LIMITS[k]}.")
            tags = re.findall(r"#\w+", v)
            if len(tags) > 5: add(slug, f"captions.{k}", "warn", "hashtags", f"{len(tags)} hashtags; keep to 5 or fewer.")
            if k in ("facebook", "x") and "{link}" not in v: add(slug, f"captions.{k}", "error", "link", "Needs {link}.")
            if k in ("instagram", "tiktok") and ("{link}" in v or "http" in v): add(slug, f"captions.{k}", "warn", "link", "Links aren't clickable here. Say 'link in bio'.")
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("spec"); a = ap.parse_args()
    res = check(load(a.spec))
    for r in res:
        print(f"{r['level'].upper():5} {r['slug']} {r['field']}: {r['msg']}")
    count = lambda lv: sum(r["level"] == lv for r in res)
    errors = count("error")
    print(f"{errors} error(s), {count('warn')} warning(s), {count('info')} allowed")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
