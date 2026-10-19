# Static social posts

Turns a week of the Meta content calendar into on-brand posts for Instagram and Facebook (1080×1350), X (1600×900) and TikTok (1080×1920), with captions, a review page and a zip. Built on Design System V3 (`BRAND.md`).

An agent runs this every Monday at about 11:00 UK time for the following week. Its full procedure is in **[AGENT.md](./AGENT.md)**. Engineers and Claude Code: start with **[HANDOFF.md](./HANDOFF.md)**.

## Commands (run from `social/`)

```bash
npm install                                        # icons, once
python3 -m social_kit.selftest                     # regression test: run before committing kit changes
python3 -m social_kit.lint  specs/2026-10-26.json  # brand and platform checks
python3 -m social_kit.build specs/2026-10-26.json  # renders + contact sheets in out/<week>/
python3 -m social_kit.pack  specs/2026-10-26.json [--page-url URL]
```

## How it fits together

```
calendar row ─▶ spec (JSON: archetype + copy + captions) ─▶ lint ─▶ build (Chromium) ─▶ inspect ─▶ pack ─▶ page, zip, Drive doc, email
```

- `social_kit/kit.py`: tokens, fonts, logos, icons, shapes, footer and page frame.
- `social_kit/archetypes.py`: nine layouts with tuned defaults per format. Specs override them per post with `art.tune`.
- `social_kit/build.py`: renders, warns when content leaves the canvas or a shape covers text or the logo, and writes contact sheets.
- `social_kit/lint.py`: banned words, dashes, emoji, geography, vendor names, urgency, figures, lengths, links.
- `social_kit/pack.py`: platform folders, captions.md, zip, review page, Drive doc and email text.

`specs/2026-10-19.json` and `specs/2026-10-26.json` are approved weeks; their renders are the baselines in `fixtures/golden/`, checked by `selftest`. `fixtures/stress.json` covers the remaining archetype and background combinations.

Rendered output lives in `out/` and isn't committed.
