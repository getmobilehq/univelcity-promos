# social/: working rules for Claude Code

Static social posts kit and weekly agent. Read **HANDOFF.md** first for state, decisions and the build plan. **AGENT.md** is the weekly procedure the scheduled run follows. **BRAND.md** is the rulebook.

## Commands (from `social/`)

```bash
npm install                                    # Phosphor icons (once)
python3 -m social_kit.selftest                 # MUST pass before every commit that touches social_kit/
python3 -m social_kit.calendar parse out/<week>/calendar.txt --week <week>   # -> out/<week>/rows.json
python3 -m social_kit.calendar scaffold --week <week>                         # -> specs/<week>.json skeleton
python3 -m social_kit.calendar validate specs/<week>.json                     # spec still matches the calendar
python3 -m social_kit.lint  specs/<week>.json
python3 -m social_kit.build specs/<week>.json [--only <slug part>]
python3 -m social_kit.pack  specs/<week>.json [--page-url URL]
```

Local setup on macOS: `pip install playwright pillow && playwright install chromium`. The golden baselines are rendered by CI (`.github/workflows/social-selftest.yml`: ubuntu-latest, Playwright 1.64.0 / Chrome 156) and the pixel tolerance is 0.2%, so a macOS run fails with ~1% diffs spread across every image (font hinting). Trust CI, or a Linux image with the same Playwright, not a local Mac run. Don't re-baseline to make a local run pass. To re-baseline after a reviewed visual change, take the renders from a failing CI run's `social-renders` artifact.

## Rules

- **Look at what you render.** After any visual change, open the contact sheets in `out/<week>/` and check them against the inspection list in AGENT.md step 7. Code that passes the self-test can still look wrong.
- Fix a single post with `art.tune` in its spec. Change `social_kit/` only for issues that affect every post.
- Re-baseline (`selftest --update`) only for an intended, reviewed visual change, and say so in the commit message.
- Never post to a social platform, never write to the content calendar, and never commit `out/` or tokens.
- Copy rules live in BRAND.md and are enforced by `lint.py`. When you add a rule to one, add it to the other.
- Keep the scheduled task's prompt in step with AGENT.md. The task only points at AGENT.md, so changing AGENT.md changes the agent.
- Work on a branch, open a PR, and **stop for Joseph's review after Phase 2** of HANDOFF.md.
