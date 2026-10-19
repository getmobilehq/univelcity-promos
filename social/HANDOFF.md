# Handoff: Univelcity static social posts agent

**Owner:** Joseph Agunbiade · **Status:** v1 live on branch `social-posts-agent`, scheduled weekly, not yet merged · **Handed off:** 19 Oct 2026

## 1. What this is

Every Monday a separate content agent writes the following week's ad and post copy into the **Meta content calendar** (Google Sheet `12GmHVmubkwIo2ma9jzEItHdHI7awwkLKrdTPk7v-Yp8`). This kit and its agent turn those rows into finished static posts for four platforms:

| Platform | Size | Art format key |
|---|---|---|
| Instagram feed | 1080×1350 | `f45` |
| Facebook feed | 1080×1350 | `f45` (same art) |
| X | 1600×900 | `f169` |
| TikTok (also Reels/Stories cover) | 1080×1920 | `f916` |

The output is drafts for human approval. The agent never posts, never edits the calendar and never invents facts.

**Users:** Joseph (approver), Kemi and Uno (content and calendar), and whoever schedules posts.
**Job to be done:** "On Monday, give me next week's posts, on brand and ready to approve, without me opening a design tool."

## 2. Current state

| Item | Where / value |
|---|---|
| Code | `social/` on branch `social-posts-agent` of `getmobilehq/univelcity-promos` (PR not opened yet: https://github.com/getmobilehq/univelcity-promos/compare/main...social-posts-agent) |
| Scheduled task | "Univelcity weekly social posts", id `trig_01QZ2pLQh5JSgMstWWgm5zLW`, `CRON_TZ=Europe/London 47 10 * * 1`, cloud, auto-approve. First run Mon 26 Oct 2026 builds the week of 2 Nov |
| Scheduled prompt | Attach and clone this repo (falls back to the branch), read AGENT.md and BRAND.md, follow AGENT.md. All behaviour lives in AGENT.md |
| On-demand skill | `univelcity-social-posts` (proposed to Joseph; same procedure, interactive) |
| Approved weeks | `specs/2026-10-19.json`, `specs/2026-10-26.json`. Review pages: https://claude.ai/artifact/Kxqcj5ooJvWJU6NGgYdCRH and https://claude.ai/artifact/W6UUbuhex2dZpdSPiR3WHz |
| Regression baseline | `fixtures/golden/*.png` (24 renders), checked by `python3 -m social_kit.selftest` |
| Runbook for non-engineers | Univelcity 2026 project doc `claude/social-posts-agent-runbook.md` |

### Weekly flow (as built)

```
Sheet (Drive connector read_file_content)
  └─▶ agent saves out/<week>/calendar.txt
        └─▶ calendar.py parse → rows.json → scaffold → specs/<week>.json skeleton
              └─▶ agent fills art + captions + notes for Joseph
                    └─▶ calendar.py validate   (no row lost or invented, slug/date/url/status unchanged)
        └─▶ lint.py   errors block; warnings go in the report
              └─▶ build.py   Chromium renders, WARN on overflow or shape-over-text/logo, contact sheets
                    └─▶ agent inspects sheets, fixes via art.tune (≤3 rounds)
                          └─▶ pack.py   platform PNGs, captions.md, spec.json, zip, review page
                                └─▶ Artifact (review page) · SendUserFile (zip) · Drive (captions Google Doc) · Gmail (summary to Joseph)
```

## 3. File map

| Path | Purpose |
|---|---|
| `AGENT.md` | The weekly procedure, failure handling, archetype guide, spec schema. The scheduled task executes this |
| `BRAND.md` | Visual and copy rules (Design System V3 plus Joseph's standing rules) |
| `CLAUDE.md` | Working rules for Claude Code in this folder |
| `social_kit/calendar.py` | Calendar ingestion: `parse` connector text to rows.json, `scaffold` the spec skeleton, `validate` a spec against the calendar |
| `social_kit/kit.py` | Tokens, vendored fonts, logo choice per background, Phosphor icons, shapes, footer, page frame |
| `social_kit/archetypes.py` | Nine layouts (`compare`, `blocks` numbered/flow, `checklist`, `ab`, `focus`, `flow`, `chat`, `statement`) with tuned defaults per format in `D`; specs override with `art.tune.<fmt>` |
| `social_kit/build.py` | Spec validation, rendering, overflow and overlap checks, contact sheets |
| `social_kit/lint.py` | Brand and platform lint; per-post `lint_allow` with reasons; spec-level `allow_urgency` |
| `social_kit/pack.py` | Pack, zip, review page, Drive doc and email text |
| `social_kit/selftest.py` | Regression test (lint, planted errors, 24 golden renders, stress fixture, calendar parse/scaffold/validate) |
| `brand/` | Vendored V3 fonts (OFL) and approved logo masters |
| `specs/` | One JSON per week. The two existing weeks are the approved golden set |
| `fixtures/calendar_2026-10-19.txt` | Connector output for the sheet on 19 Oct 2026, used by the calendar tests |
| `fixtures/stress.json` | Archetypes on untested backgrounds, plus a worked `tune` example |
| `out/` | Renders and packs (gitignored) |

## 4. Decisions already made (don't re-litigate)

| Decision | Why |
|---|---|
| Statics use **Design System V3** (Fira Sans, Mulish, pop shapes). The video pipeline in this repo stays on v2026.1 for now | Joseph supplied V3 for this work. Aligning the videos is separate scope (Phase 4) |
| Monday's run builds the **following** week | A week of review before anything goes out |
| Run at 10:47 UK, after the content agent finishes by 10:00 | Joseph's timing. The minute is offset to avoid the top-of-hour rush |
| **Build drafts regardless of row status**; label non-ready rows "Draft" | Joseph's choice. Review happens on the page |
| Outputs: review page, zip, Drive captions doc, email | Joseph chose all three |
| Instagram and Facebook share 4:5 art | Same placement spec; one less thing to approve |
| No geography, model or vendor names, named events or agencies, urgency or cohort dates, or unverified figures | Joseph's standing rules (BRAND.md). NITDA and the tech-week event were deliberately omitted in Oct |
| "A = V / T" not on stills | Removed from the lockup; the calendar wants it on reel end cards only. Open for Joseph to revisit |
| Kit in Python + Playwright, not Remotion | Static PNGs, a deterministic layout test, and Chromium is preinstalled in cloud sessions |
| Specs are data, archetypes are code | The agent writes JSON and never raw HTML, so output stays on brand and testable |

## 5. Known limits

1. **Drive gets no images.** The Drive MCP connector only takes base64 typed through the model, which isn't viable for 16 PNGs a week. Artwork lives on the review page and in the zip.
2. **Truncated calendar cells.** `read_file_content` cuts long cells (visual_notes, notes) with `...`. The agent flags them. `download_file_content` exports only the first tab as CSV/TSV. Direct HTTP to docs.google.com is blocked by the sandbox proxy.
3. **No Log tab write-back.** There is no Sheets write tool available to the agent.
4. **Calendar parsing depends on the connector's text format.** Since Phase 2, `calendar.py` parses the connector's markdown tables and `validate` checks the spec against them, so rows are no longer transcribed by hand. If the connector changes its output format, `parse` fails loudly and `fixtures/calendar_2026-10-19.txt` shows what it expects. The agent still has to save the connector output to a file itself.
5. **The baselines are platform-specific.** Since 19 Oct they are CI's renders (ubuntu-latest, Playwright 1.64.0 pinned in the workflow). macOS and the cloud session image differ by about 0.3 to 1.5% through font hinting, which fails the 0.2% check. Bumping Playwright means re-baselining.
6. **CI covers PRs only.** `.github/workflows/social-selftest.yml` runs the self-test on PRs that touch `social/`; nothing checks the weekly runs themselves.

## 6. Build plan

Work on branches off `social-posts-agent` (or `main` once merged). One PR per phase. Every phase ends with the self-test passing and a look at the contact sheets.

### Phase 0: Orient (no code changes)

- Read this file, AGENT.md, BRAND.md and the two golden specs. Run `npm install`, then `python3 -m social_kit.selftest`.
- **Done when:** the self-test prints PASS in your environment, or you've written up exactly why it can't (e.g. macOS hinting) without re-baselining.

### Phase 1: Merge readiness

1. Open the PR `social-posts-agent → main`, with a summary drawn from section 2. Don't merge it yourself.
2. Add a GitHub Actions workflow `.github/workflows/social-selftest.yml` that runs on PRs touching `social/**`: Ubuntu, Python 3.12, `pip install playwright pillow`, `playwright install --with-deps chromium`, `npm --prefix social ci`, `python3 -m social_kit.selftest` (working directory `social`). If Chromium on the runner differs from the cloud image enough to fail the pixel check, raise `TOLERANCE` only as far as needed and record the measured diff in the PR.
3. Add a short "Static social posts" section to the root `README.md` and `BIBLE.md` pointing to `social/`, and note that the statics use V3.
- **Done when:** the PR is open, CI is green on it, the docs link to `social/`, and no file outside `social/`, `.github/`, `README.md` or `BIBLE.md` has changed.

### Phase 2: Deterministic calendar ingestion (reduces the main error source)

1. `social_kit/calendar.py`, with three subcommands:
   - `parse <connector_output.txt> --week YYYY-MM-DD` → `out/<week>/rows.json`. It parses the Drive connector's markdown-table text for the Weeks, Calendar and Courses tabs; keeps the target week's Calendar rows; drops `skip`; marks every cell ending in `...` as `truncated: true`; and joins course rows to the Courses tab.
   - `scaffold --week YYYY-MM-DD` → `specs/<week>.json` skeleton from rows.json: slug from `utm_content`, `date`, `row_status`, `title` = headline, `url` = destination_url, `campaign` from week and theme, a `source` block holding the row's hook, primary_text, headline, description, visual_notes and notes verbatim, and empty `art` and `captions` for the agent to fill. A notes entry is added per truncated cell.
   - `validate specs/<week>.json` checks every post against rows.json: no row lost or invented, slug, date, url and row_status unchanged, and any `title` differing from the calendar headline has a matching note. Exit 1 on mismatch.
2. Save today's connector output as `fixtures/calendar_2026-10-19.txt` (fetch it with the Drive connector, or ask Joseph) and write tests: parse returns 4 rows for each of 2026-10-19 and 2026-10-26, scaffold for 2026-10-26 matches the golden spec's slugs, dates, urls and titles, and validate passes on both golden specs. Wire these into `selftest`.
3. Update AGENT.md steps 2 to 5 to: save the connector output to `out/<week>/calendar.txt`, run `parse`, run `scaffold`, fill art and captions, run `validate` before lint. Keep the scheduled-run fallbacks (no rows, retry once 2 hours later).
- **Done when:** the self-test covers parse, scaffold and validate and passes; AGENT.md is updated; and a dry run for 2026-10-26 (parse → scaffold → copy art and captions from the golden spec → validate → build) reproduces the golden renders.
- **STOP here.** Send Joseph the PR link and a one-paragraph summary, and wait for review before Phase 3.

### Phase 3: Delivery gaps (needs Joseph's decisions first; don't start without them)

| Gap | Options to put to Joseph |
|---|---|
| Images in Drive | (a) Google Apps Script web app that accepts a zip URL or base64 chunks; check the sandbox proxy can reach `script.google.com` first. (b) Link Joseph's computer and write into a locally synced Drive folder through the desktop bridge (only works when it's online). (c) Skip Drive images and point the scheduler tool at the review page |
| Log tab write-back | Apps Script endpoint or a service-account Sheets API call, appending date, slugs, files, `dry_run`, notes |
| Direct scheduling | Meta Business Suite / Buffer / Later API as paused drafts. Needs credentials in `.env` and an explicit go-ahead; mirror the video pipeline's "dry-run by default, `--live` paused" stance |
| Reel cover with "A = V / T" end card | Add an `endcard` render per post if Joseph wants it on statics too |

### Phase 4: Later

- Align the Remotion video pipeline with Design System V3 (fonts, palette, logo masters). This is separate scope; plan it first.
- More archetypes only when a real calendar row doesn't fit the existing nine. Add each with defaults for all three formats, a stress fixture entry, and baselines.

## 7. Acceptance checklist for any change

- [ ] `python3 -m social_kit.selftest` passes (or the baseline was intentionally updated, and the commit says why).
- [ ] Contact sheets were opened and checked against AGENT.md step 7 (containment, no shape over text or logo, clean headline breaks, ≥30px text, logo visible, TikTok safe zone).
- [ ] Any new copy rule exists in both BRAND.md and lint.py.
- [ ] AGENT.md still matches the code's commands and outputs.
- [ ] Nothing in `out/`, no tokens, no change to the calendar.

## 8. Open questions for Joseph

1. Merge `social-posts-agent` now, or after Phase 1 CI?
2. Which Drive image option (Phase 3), if any?
3. "A = V / T" on stills: keep it off, or add an end-card variant?
4. Should Kemi and Uno get the weekly email too, or only you?
