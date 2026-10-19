# Univelcity promo bible

**Repo:** [getmobilehq/univelcity-promos](https://github.com/getmobilehq/univelcity-promos)  
**Local folder:** `~/Desktop/studio/tesla`  
**Site:** [univelcity.com](https://univelcity.com)  
**As of:** 19 September 2026 · `main` @ `51cb4b4`

This is the long-form system document. The README is the operator cheat sheet. If they disagree, this file is the source of intent; the README is the source of commands.

---

## 1. What this is

An **ad factory**, not a product.

It batch-renders 15-second Meta-ready videos for Univelcity from a JSON course list, then packages copy and a publish adapter so those files can go into Ads Manager without being rebuilt by hand.

Univelcity is a Nigeria-rooted, globally pointed tech institute. The formula is **A = V / T** (Acceleration = Velocity over Time). The ads exist to put that formula and the AI course catalogue in front of learners on Instagram and Facebook.

Two compositions:

| Composition | Job |
|---|---|
| `BrandPromo` | Institute hero. “The world is changing. Your skills should change too.” CTA: Browse courses → `univelcity.com/courses` |
| `CoursePromo` | One course. Title, tagline, track/level/duration pills, CTA: Start your application → that course URL |

Four export formats, because Meta does not have one size:

| ID | Size | Aspect | Where it actually runs |
|---|---|---|---|
| `reel` | 1080×1920 | 9:16 | IG/FB Reels + Stories |
| `feed-45` | 1080×1350 | 4:5 | Feed (best real-estate) |
| `feed-11` | 1080×1080 | 1:1 | Feed / Marketplace |
| `landscape` | 1920×1080 | 16:9 | In-stream, desktop, YouTube-shaped |

Math: **1 brand + 6 courses = 7 creatives × 4 formats = 28 H.264 MP4s**, 15s, 30fps, plus `manifest.json`.

Courses today:

| ID | Title | Level | Track | Duration |
|---|---|---|---|---|
| `vibe-coding` | Vibe Coding | Foundational | Build | 4 weeks |
| `ai-product-management` | AI Product Management | Intermediate | Product | 6 weeks |
| `ai-engineering` | AI Engineering | Intermediate | Engineering | 8 weeks |
| `advanced-ai-agents` | Advanced AI Agents | Advanced | Engineering | 8 weeks |
| `ai-evals` | AI Evals | Int–Adv | Quality | 6 weeks |
| `ai-architect` | AI Architect | Senior | Engineering | 6 weeks |

Adding a seventh course is a JSON row, not a new composition. `Root.tsx` fans the list across every format.

### What this is not

- Not the marketing site (that’s `univelcity.com`, Next.js on Netlify).
- Not the LMS, CRM, or admissions stack.
- Not a campaign manager. It will not create a Meta campaign, set a budget, or turn ads ON.
- Not a TikTok/YouTube-first pipeline (landscape is tagged `youtube` for later; no Shorts/TikTok spec yet).
- Not organic posting. Publishing here means “upload creative into an ad account library / attach a PAUSED ad to an ad set you already made.”

---

## 2. Brand law

Everything visual and verbal is downstream of **Univelcity Design System v2026.1**, vendored in `Univelcity Design System/`.

Three words: **accelerated, vibrant, credible.** Navy authority, green go, no neon, no slop.

| Token | Value |
|---|---|
| Navy | `#002859` |
| Green | `#60C26A` |
| Paper | `#FBFBF8` |
| Display | Bricolage Grotesque |
| Body | Inter |
| Formula / data | JetBrains Mono |
| Formula | `A = V / T` |
| Button radius | 10px (`--r-md`) |
| CTA | sentence case — “Start your application”, “Browse courses” |

Voice: coach-on-your-side. “You” and “we.” Short sentences. Verbs over nouns.

**Do not use:** bootcamp, ninja, rockstar, guru, journey, unlock, unleash, supercharge, world-class, revolutionary, game-changer, 10x, emoji in the ads.

UPPERCASE is only for eyebrows, the formula, and the wordmark. Headlines in Ads Manager packs are sentence case even though Meta’s UI calls them “titles.”

On-screen URL style: no `https://`, no `www`. Live domain is **univelcity.com** (the Netlify subdomain still resolves; do not put it on ads).

The wordmark PNG is bicolor (navy lettering). On the navy hero it is knocked to mono white with `brightness(0) invert(1)`. Do not “fix” that filter without checking a navy still.

---

## 3. How it works, end to end

One direction. Data in, ads out. Nothing in this repo talks to learners except the URL on the last card.

```
courses.json + brand.ts + ad-copy.json
        │
        ▼
┌───────────────────┐     ELEVENLABS_API_KEY
│  audio:generate   │  →  public/audio/*.mp3 + *.meta.json
└─────────┬─────────┘
          ▼
┌───────────────────┐     ElevenLabs alignment (preferred)
│ captions:generate │  →  Whisper (fallback) → estimate (last resort)
└─────────┬─────────┘     public/audio/*.captions.json
          ▼
┌───────────────────┐
│  Remotion Studio  │  npm run dev   (QA, showSafeZones)
│  BrandPromo       │
│  CoursePromo      │  × 4 formats
└─────────┬─────────┘
          ▼
┌───────────────────┐
│   render:meta     │  →  out/meta/{reel,feed-45,feed-11,landscape}/*.mp4
└─────────┬─────────┘  →  out/meta/manifest.json
          ▼
┌───────────────────┐
│    ads:export     │  →  out/meta/ads-manager/
└─────────┬─────────┘     pack.json  copy.csv  creatives.json  COPY.md
          ▼
┌───────────────────┐
│   ads:publish     │  dry-run by default
└───────────────────┘  --live --upload [--creatives] [--ads]
                       videos → ad account library
                       creatives with 5 bodies × 5 titles
                       ads created PAUSED on an existing ad set
```

Canonical order:

```bash
npm run audio:generate    # also chains captions
npm run dev               # QA in Studio
npm run render:meta
npm run ads:export
npm run ads:publish       # dry-run until credentials exist
```

`audio:generate` already runs captions. `render:meta` does not export copy; you must run `ads:export` after a render if the manifest changed.

Rendered MP4s live in `out/`, which is **gitignored**. The factory is committed. The prints are local.

---

## 4. System map

```
tesla/
├── BIBLE.md                          ← this file
├── README.md                         ← commands
├── remotion.config.ts
├── src/
│   ├── index.ts                      registerRoot
│   ├── Root.tsx                      28 Composition registrations
│   ├── BrandPromo.tsx
│   ├── CoursePromo.tsx
│   ├── captions.ts                   paginate / active word
│   ├── formats.ts                    sizes, safe insets, 15s @ 30fps
│   ├── layout.ts                     type scale per format
│   ├── fonts.ts                      Google fonts load
│   ├── components/
│   │   ├── Background.tsx            navy hero + shield diagonals
│   │   ├── Logo.tsx                  wordmark / shield
│   │   ├── FadeIn.tsx
│   │   ├── Voiceover.tsx             <Audio> from frame 8
│   │   ├── BurnedCaptions.tsx        sound-off overlay
│   │   └── SafeZoneOverlay.tsx       Studio-only chrome mask
│   └── data/
│       ├── brand.ts                  tokens + Course type
│       ├── courses.json              the catalogue
│       ├── voiceovers.ts             scripts + file helpers
│       └── ad-copy.json              Ads Manager packs
├── scripts/
│   ├── generate-audio.mjs            ElevenLabs TTS
│   ├── generate-captions.mjs         alignment
│   ├── render-all.mjs                28-file batch + manifest
│   ├── export-ads-manager.mjs        copy × manifest
│   └── publish-meta.mjs              Marketing API adapter
├── public/
│   ├── audio/                        mp3 + meta + captions
│   └── logo-*.png
├── Univelcity Design System/         canonical brand kit
└── social/                          static social posts (Design System V3), see §18
```

Composition IDs are stable:

```
BrandPromo-{reel|feed-45|feed-11|landscape}
Course-{courseId}-{reel|feed-45|feed-11|landscape}
```

Examples: `BrandPromo-reel`, `Course-vibe-coding-feed-45`.

---

## 5. How a video is made

### Registration

`Root.tsx` loops `FORMAT_ORDER` × `[BrandPromo, ...courses]`. Duration is always `PROMO_DURATION_FRAMES` (450). Width/height come from `FORMATS`. Default props: voiceover on, captions on, safe-zone overlay off.

### Layout

`useFormat()` maps canvas size back to a format, then:

1. Takes Meta safe insets (fractions of width/height).
2. Takes an aesthetic base pad (40–72px).
3. Uses `max(aesthetic, safe)` so content never sits under IG chrome.

Reels are the harsh case: **14% top, 30% bottom, 6% sides**. On 1080×1920 that is ~269px top and ~576px bottom. The CTA sits on the bottom of the *safe* rect, not the frame. That empty navy under the button is intentional — Reels UI eats it.

Portrait and square stack the footer (full-width green button, URL centred underneath). Landscape keeps CTA left, URL right.

Type scale is per format (`layout.ts`). Reel titles are 64px; landscape titles are 96px. Do not hardcode pixel sizes in the compositions.

### Motion

Spring fades. Logo + formula are **not** faded — they hold on frame 0 so Meta’s default thumbnail is a branded lockup, not empty navy. Copy staggers in. CTA arrives around 6.7s (brand) / 8.3s (course).

### Background

Inverse hero: navy → navy-800 vertical, 5% white shield-diagonals, a green radial in the top-right, a 1px hairline frame, a 3px green tick at the top. Matches design system §3 (hero / inverse).

### Studio QA

```
npm run dev
```

On a composition, set `showSafeZones: true`. Unsafe chrome tints red; the safe rect outlines green. Set `withVoiceover: false` / `withCaptions: false` to isolate picture.

---

## 6. Audio

One VO file per creative, shared across all four formats. Generated **offline**, then baked in at render. Path A = ElevenLabs.

- Default voice: Rachel (`21m00Tcm4TlvDq8ikWAM`)
- Default model: `eleven_multilingual_v2`
- Start offset: frame 8 (~0.27s) so the open lands first
- Scripts are ~12–14s spoken, inside a 15s ad

Brand script lives in `src/data/voiceovers.ts`. Course scripts live on each row of `courses.json` as `voiceover`. If that field is missing, the fallback is `{title}. {tagline} {cta} at Univelcity.`

Skip logic: SHA-16 of `{text, voiceId, modelId}` in `*.meta.json`. Unchanged scripts are not billed again.

```bash
cp .env.example .env          # ELEVENLABS_API_KEY
npm run audio:generate
npm run audio:generate -- --only=brand,vibe-coding
npm run audio:force           # regenerate audio AND captions
```

Durations on disk (approximate): brand 11.4s, courses 8.3–10.2s. All fit.

---

## 7. Captions (sound-off)

Most Meta inventory plays without sound. Burned-in captions are the sound-off track, not a TikTok karaoke layer. They sit in the footer stack **above the CTA**, inside the safe zone, on a navy pill. Active word is brand green. Inter, not display. Credible, not slop.

Pipeline, in order:

1. **ElevenLabs forced alignment** — keeps the cached MP3, returns word timestamps. Preferred.
2. **Local Whisper** (`openai-whisper`, `base.en`, `--word_timestamps True`) — used when the API is down.
3. **Character-weighted estimate** from duration — last resort.

Post-process (`cleanWords`): drop punctuation-only tokens, merge hyphen fragments (`hands` + `-on`), attach em dashes to the previous word, trim Whisper’s repeated tail to the script’s word count.

On screen (`src/captions.ts`):

- Pages of 4 words (portrait) or 5 (landscape)
- Break on `. ! ?`
- Merge a one-word orphan page into the previous (stops a stray “Univelcity.” chip sitting on the CTA)
- Hold a page 420ms into a gap, 900ms after the last word
- Do not hold a page through a long VO pause — the CTA is already up

Toggle: `withCaptions` on the composition.

**Current state:** ElevenLabs alignment returns `401 payment_issue` (failed subscription invoice). Captions in `public/audio/*.captions.json` are **Whisper-timed**. They are good enough to ship. After the invoice is paid:

```bash
npm run captions:force
npm run render:meta
```

Do not re-voice unless the script changed. Alignment does not replace the MP3.

---

## 8. Copy packs (Ads Manager)

Video is half the ad. The other half is the text Meta draws *around* the video: primary text (Body), headline (Title), description, CTA, destination.

Source: `src/data/ad-copy.json`.

Per creative:

- 5 primary texts (≤125 chars recommended, ≤500 max)
- 5 headlines (≤27 recommended, ≤40 max) — all current headlines are ≤27
- 2 descriptions (≤27 recommended, ≤30 max)
- CTA: `LEARN_MORE` on brand, `SIGN_UP` on courses
- Destination: `https://univelcity.com/…`
- Display link: `univelcity.com`
- UTM: `utm_source=meta&utm_medium=paid&utm_campaign=univelcity_{id}&utm_content={format}`

```bash
npm run ads:export
```

Writes `out/meta/ads-manager/` (gitignored, generated):

| File | For |
|---|---|
| `COPY.md` | Read this first. Every line with character counts. |
| `copy.csv` | Ads Manager import/paste. Columns use Meta’s spreadsheet names: Body, Title, Description, Call to Action, Link. |
| `creatives.json` | `asset_feed_spec` payloads for the Marketing API (5 bodies × 5 titles on each video). |
| `pack.json` | Joined with `manifest.json` (file, hash, placements, UTM’d URL). |

Export **fails** if any string exceeds the hard max. Over-recommended is allowed and tagged.

CSV is one row per rendered file (28 rows), with Body 2–5 and Title 2–5 as extra columns so a human can paste variants. The API payload puts all five in `asset_feed_spec` so Meta can mix them (Dynamic Creative).

Edit copy in `src/data/ad-copy.json`, not in the generated CSV.

---

## 9. Publish adapter

`scripts/publish-meta.mjs`. Default is **dry-run**. It prints names, files, and copy counts. It does not call Meta.

Live mode is opt-in and deliberately incomplete as a media buyer:

| Flag | What it does |
|---|---|
| `--live` | Actually talk to Graph. Required for the others to fire. |
| `--upload` | POST the MP4 to `/{ad-account}/advideos`, poll until `ready` |
| `--creatives` | POST `/{ad-account}/adcreatives` with `asset_feed_spec` + `page_id` |
| `--ads` | POST `/{ad-account}/ads` as **PAUSED** onto `META_ADSET_ID` |

It will **not**:

- Create a campaign
- Create an ad set
- Set a budget, bid, or targeting
- Set status to `ACTIVE`
- Guess a Page, ad account, or destination

Env (`.env`, never committed):

```
META_ACCESS_TOKEN
META_AD_ACCOUNT_ID
META_PAGE_ID
META_INSTAGRAM_USER_ID   # optional, omit if no IG
META_ADSET_ID            # required only for --ads
META_GRAPH_VERSION       # default v22.0
```

State: `out/meta/ads-manager/publish-state.json` (video id, creative id, ad id, bytes). Re-uploads skip if the file size matches.

Filters: `--format=reel` · `--only=brand,vibe-coding`.

Intended live sequence, once credentials exist:

1. In Ads Manager, create the campaign + ad set yourself (budget, geo, 18–32, IG/FB placements). Leave it off.
2. `npm run ads:export`
3. `npm run ads:publish -- --live --upload --creatives`
4. Either attach those creatives in the UI, or `… --creatives --ads` if `META_ADSET_ID` is set.
5. Review PAUSED ads. You turn them on.

Until `META_*` is in `.env`, `--live` exits with a missing-keys list. That is correct.

---

## 10. Safe zones (why the CTA sits so high)

Meta Reels/Stories chrome covers roughly the top 14% and bottom 20–35%, plus ~6% sides (username, like/comment rail, caption field). Feed is gentler.

If a CTA sits in the bottom 30% of a 9:16, Instagram draws over it. This pipeline treats that as a layout bug, not a “we’ll see in Ads Manager” surprise. `SafeZoneOverlay` exists so QA can see the bug in Studio before a render.

---

## 11. What has been done

Git history, oldest first:

| SHA | What |
|---|---|
| `25e5421` | Initial Remotion pipeline |
| `1f708bd` | README paths after promoting the project to repo root (this used to live nested) |
| `c7a3966` | Design system applied to the videos |
| `3f1e424` | 9:16 portrait variants |
| `79cb37b` | Full Meta package (reel / 4:5 / 1:1 / 16:9) + ElevenLabs VO |
| `62483f1` | Wordmark knocked to mono white so it reads on navy |
| `48d5218` | Burned-in captions, live `univelcity.com` URLs, first-frame lockup |
| `51cb4b4` | Ads Manager copy packs + Marketing API publish adapter |

Work in the last session, in order:

1. **Status** of the repo (clean `main`, 28-file package already rendered, URLs still on Netlify).
2. **Creative QA** from extracted frames, not from memory. Findings: empty frame 0 (bad thumbnail), staged URLs, no captions, otherwise safe-zone clean.
3. **Captions.** ElevenLabs alignment 401’d. Whisper word-timed the existing MP3s. Cleaned hallucinations. First stills showed a one-word caption overlapping the CTA; grouping and hold logic were fixed, then the package was re-rendered.
4. **Domain.** Confirmed `univelcity.com` is the same Next.js site (course pages 200). Replaced every on-screen URL.
5. **First-frame lockup.** Logo + formula no longer fade from zero.
6. **Copy packs.** 7 creatives × 5/5/2, all inside Meta’s recommended lengths, design-system voice.
7. **Publish adapter.** Dry-run default, PAUSED-only ads, no budget.
8. **ElevenLabs retry.** Still `payment_issue`. Left Whisper captions in place.

The 28 MP4s in `out/meta/` on this machine include captions and `univelcity.com`. They are not in git.

---

## 12. What is left

Priority order. The factory is built. Remaining work is credentials, money, and media-buying judgement — not more Remotion.

### Blocked on someone else

| Item | Blocker | Unblock |
|---|---|---|
| ElevenLabs **alignment** (tighter captions) | Failed ElevenLabs invoice | Pay it, then `npm run captions:force && npm run render:meta` |
| ElevenLabs **re-voice** / brand clone | Same invoice; also a voice ID decision | Set `ELEVENLABS_VOICE_ID` to a clone, `audio:force` |
| Live Meta upload | No `META_*` in `.env` | System user token with `ads_management`, ad account, Page |
| Ads actually running | Human has to turn them ON | Review PAUSED ads in Ads Manager |

### You still have to do in Ads Manager (intentionally not automated)

- Campaign objective (traffic vs leads vs conversions)
- Ad set: geo (NG + diaspora), age 18–32, placements, budget, schedule
- Pixel / CAPI / conversion events (`Lead`, `CompleteRegistration`)
- Advantage+ vs manual
- Turning status from PAUSED to ACTIVE
- Special ad categories (if Meta flags education/employment)

This script will not spend. That is a feature.

### Productised, not started

- Import `copy.csv` once and confirm Meta’s current XLSX template still maps Body/Title (their spreadsheet names drift).
- Per-placement asset customisation rules (different headline on Reels vs feed). The four video files already *are* per-placement; the copy is currently shared.
- Thumbnail override (frame 0 is now a lockup; Meta still lets you pick a later frame).
- Sidecar captions (SRT/VTT) in addition to burned-in, for placements that prefer a captions file.
- TikTok / YouTube Shorts packages (different safe zones, different CTA patterns).
- CI: GitHub Action that renders on `courses.json` change.
- Tests: `paginateWords` / copy-limit validation as a `node:test` file. Today, `npm run lint` is eslint + tsc only.
- Remotion company licence if more than three people use Studio.

### Copy / catalogue

- When a course is added or renamed: `courses.json` + `ad-copy.json` + `audio:generate` + render + `ads:export`.
- When the custom domain was the question — it is live. Do not revert to `univelcity.netlify.app`.

---

## 13. Runbooks

### Change a course tagline

1. Edit `src/data/courses.json` (`tagline`, `voiceover` if the spoken line should change).
2. Edit matching headlines/bodies in `src/data/ad-copy.json`.
3. `npm run audio:generate` (skips if the VO hash is unchanged).
4. `npm run dev` — scrub the course in all four formats, `showSafeZones: true`.
5. `npm run render:meta -- --format=reel` (or full package).
6. `npm run ads:export`.
7. Ship the git change. MP4s stay local.

### Add a course

1. Append a row to `courses.json` with a stable `id` (slug).
2. Add a key under `creatives` in `ad-copy.json` (5/5/2 copy, `SIGN_UP`, destination URL).
3. `audio:generate` → Studio → `render:meta` → `ads:export`.
4. Root will register `Course-{id}-{format}` automatically. Do not touch `Root.tsx`.

### QA a render without watching 28 videos

Extract frames:

```bash
ffmpeg -ss 0   -i out/meta/reel/brand-promo.mp4 -frames:v 1 /tmp/f0.png
ffmpeg -ss 6   -i out/meta/reel/brand-promo.mp4 -frames:v 1 /tmp/f6.png
ffmpeg -ss 14  -i out/meta/reel/brand-promo.mp4 -frames:v 1 /tmp/f14.png
```

Or stills with overlay:

```bash
npx remotion still BrandPromo-reel /tmp/safe.png --frame=420 --props='{"showSafeZones":true}'
```

Check: logo on frame 0, captions not on the CTA, URL is `univelcity.com`, CTA inside the green safe rect.

### Dry-run publish

```bash
npm run ads:export
npm run ads:publish -- --only=brand --format=reel
```

You should see one row, `LEARN_MORE`, 5 bodies · 5 titles, `dry-run`.

---

## 14. Guardrails

- `.env` is gitignored. Never commit tokens.
- `ads:publish` without `--live` cannot spend.
- `--live --ads` still creates **PAUSED** ads on an ad set you already made. No campaign, no budget.
- Captions missing at render time do not fail the composition; the overlay no-ops.
- Audio skip-if-unchanged is there to stop surprise ElevenLabs bills.
- Guessing a Meta Page ID or ad account is a defect. Pin them in `.env`.
- Remotion is free for teams of up to 3; company-wide Studio use may need a licence.

---

## 15. Decisions (so we don’t re-litigate)

| Decision | Why |
|---|---|
| One VO file per creative, all formats | Same 15s script; picture changes, voice does not |
| Burned-in captions, not SRT-only | Sound-off is the default on Reels; SRT is extra later |
| Captions above the CTA, not centre-screen karaoke | Design system: credible. TikTok-style type would fight the display headlines |
| Frame 0 holds the lockup | Meta thumbnail is frame 0 unless you override |
| `univelcity.com` not the Netlify subdomain | Custom domain is live; shorter on-screen too |
| Wordmark filter rather than a white PNG | One asset; filter is documented in `Logo.tsx` |
| 5×5 copy in `asset_feed_spec` | Let Meta mix; don’t explode into 25 ads per video |
| Publish adapter does not create campaigns | Budget is a human bit |
| Whisper captions ship if ElevenLabs is down | Ads should not wait on a failed invoice |

---

## 16. Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Empty navy thumbnail | Logo wrapped in `FadeIn` again | Lockup must be static |
| CTA hidden on Reels | Content pad not using `safe.bottom` | Check `useFormat()` |
| Caption chip on the green button | Orphan one-word page / long hold | `paginateWords` orphan merge, `GAP_HOLD_MS` |
| VO doesn’t play | Missing `public/audio/*.mp3` or `withVoiceover: false` | `audio:generate` |
| Captions missing | Missing `*.captions.json` (fetch 404 is swallowed) | `captions:generate` |
| ElevenLabs 401 `payment_issue` | Unpaid invoice | Pay it; Whisper remains valid |
| `ads:publish --live` refused | Missing env | Fill `.env` from `.env.example` |
| Export fails “over-max” | Headline >40 or body >500 | Edit `ad-copy.json` |
| Wordmark looks navy-on-navy | Filter removed from `Logo.tsx` | Put `brightness(0) invert(1)` back |
| Course URL 404 | Slug drift vs the site | Hit `https://univelcity.com/courses/{id}` before rendering |

---

## 17. How an agent (or a human) should work this repo

1. Read this file, then the README for commands.
2. Change data (`courses.json`, `ad-copy.json`, `brand.ts`), not layout, unless the layout is the bug.
3. Generate audio/captions only if spoken copy changed.
4. Look at stills. Do not trust a code-only caption layout.
5. Render the formats you touched.
6. `ads:export`.
7. Commit source. Do not commit `out/`.
8. Do not `--live` publish without pinned Meta IDs and an explicit ask.

The README checklist is complete for **creative production**. The remaining checklist is **go-live**: pay ElevenLabs if you want tighter captions, put Meta tokens in `.env`, build the campaign in Ads Manager, upload, unpause.

---

## 18. Static social posts

`social/` is a separate kit for the weekly **static** posts (Instagram and Facebook 4:5, X 16:9, TikTok 9:16). A scheduled agent reads the Meta content calendar every Monday and builds the following week as drafts for review; it never posts and never edits the calendar.

- **Brand:** statics use **Univelcity Design System V3** (Fira Sans, Mulish, pop shapes) with the rules in `social/BRAND.md`. The videos in this repo stay on v2026.1 until they are aligned separately.
- **Stack:** Python and Playwright, not Remotion. Specs are JSON data; layouts are code (`social/social_kit/`).
- **Start here:** `social/HANDOFF.md` (state, decisions, build plan), then `social/AGENT.md` (the weekly procedure) and `social/CLAUDE.md` (commands).
- **Test:** `python3 -m social_kit.selftest` from `social/`, also run by `.github/workflows/social-selftest.yml` on PRs that touch `social/`.
