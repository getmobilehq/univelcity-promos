# Univelcity Design System
**v2026.1 — Fresh, minimalist, vibrant‑professional**

> Univelcity is a technology workforce company. We accelerate talent to be the perfect fit for available technology job roles around the world.
> The brand formula — **A = V / T** (Acceleration = Velocity over Time) — is the heart of the identity.

This design system is the canonical source for designing anything Univelcity: marketing pages, learner dashboards, employer dashboards, decks, social, internal tools, recruiting collateral.

---

## What's in here

| File / Folder           | Purpose                                                                  |
| :---------------------- | :----------------------------------------------------------------------- |
| `README.md`             | This document — brand, content, and visual fundamentals.                 |
| `colors_and_type.css`   | All design tokens: color, type, spacing, radii, shadows, motion.         |
| `assets/`               | Logos (PNG), brand color reference, and product imagery.                 |
| `preview/`              | Card specimens for the Design System tab (one concept per card).         |
| `ui_kits/website/`      | Marketing site UI kit + interactive screens.                             |
| `ui_kits/lms/`          | Learner dashboard / LMS UI kit.                                          |
| `SKILL.md`              | Agent‑skill manifest for Claude Code or Claude.ai skills.                |

---

## Sources used

- **Brand assets** (uploaded by team): primary logos, color codes, lockups in green/navy/white.
- **GitHub repos**: `getmobilehq/univelcity`, `getmobilehq/velocity` (CRM), `getmobilehq/unibot`, `getmobilehq/univelcity-ai`, `getmobilehq/unicrm`. _These are backend/utility scripts — no frontend or component code was available_, so the visual system is built from the brand kit and the company's stated mission, not from existing product UI.

---

## 1. Brand essence

Univelcity is **Nigeria‑rooted, globally pointed**. We turn ambitious humans into job‑ready technology talent — fast. The brand needs to read **young, vibrant, and credible** at the same time. Think: a varsity shield meets a startup studio.

**Three words for everything we make:**
- **Accelerated** — momentum, forward motion, time compressed.
- **Vibrant** — energetic, optimistic, unmistakably young.
- **Credible** — professional, deep navy, no neon, no slop.

**Audiences (in priority order):**
1. **Learners / aspirants** — 18–32, mobile‑first, scrolling between TikTok and a CV draft.
2. **Hiring partners** — recruiters and engineering managers needing trained talent.
3. **Sponsors / institutional partners** — universities, NGOs, government programs.

---

## 2. Content fundamentals

**Voice.** Coach‑on‑your‑side. We address the reader as **"you"** and refer to ourselves as **"we"** — never "the platform," never the third person. Sentences are short. We pick verbs over nouns ("ship," "land," "level up" — not "deployment," "acquisition," "advancement").

**Tone by surface.**
| Surface             | Default tone                                                                 |
| :------------------ | :--------------------------------------------------------------------------- |
| Marketing hero      | Bold and direct. One claim, one CTA. Avoid hype words ("revolutionary").     |
| Course pages        | Practical and reassuring. Tell them exactly what they'll do and build.       |
| Learner dashboard   | Warm, momentum‑oriented. Celebrate streaks. Never scold.                     |
| Employer surfaces   | Plain, evidence‑first. Numbers, outcomes, lead times — not adjectives.       |
| Errors / empty      | Calm. Name the problem in one sentence, point to the fix in the next.        |

**Casing.**
- **Sentence case** for headlines, buttons, nav, table headers.
- **UPPERCASE** is reserved for: eyebrows (KPI labels, section markers), the formula `A = V / T`, and the wordmark itself.
- Title Case is **not** used.

**Pronouns & person.** First‑person plural ("we"), second‑person ("you"). No "users." We say "learners," "graduates," "employers."

**Numerals.** Always digits — `12 weeks`, `3 cohorts`, `92% placement` — never spelled out. Percentages stay tight: `92%` not `92 %`.

**Emoji.** **Not used in product UI**, decks, or marketing. Allowed sparingly in social captions and learner‑to‑learner chat. Replace decorative emoji with the brand's icon set or the `▸` chevron / `●` pip.

**Words we use** _(always lower case unless a sentence start)_:
> accelerate · land a role · ship · cohort · track · capstone · hire · graduate · mentor · momentum · velocity · interview‑ready

**Words we avoid:**
> bootcamp (we say _track_ or _cohort_), bootcamper, ninja, rockstar, guru, journey, unlock, unleash, supercharge, world‑class, revolutionary, game‑changer, 10x.

**Sample copy** (the vibe):
> **Hero:** Accelerate into a tech career. In months, not years.
> **Subhead:** Pick a track, build with mentors, graduate hire‑ready.
> **CTA:** Start your application
> **Card:** Cohort 12 · Frontend Engineering · 14 weeks · starts Jun 2026
> **Empty state:** No applications yet. The next cohort opens in 9 days — start one when you're ready.
> **Error:** That email's already on file. Try signing in instead.

---

## 3. Visual foundations

### Color
- **Two brand colors** carry the identity: **Navy `#002859`** (authority, professionalism) and **Green `#60C26A`** (growth, optimism, "go"). They appear in roughly **70 / 25 / 5** ratio across most surfaces — navy or paper as the field, green as the accelerator.
- **Neutrals** are slightly cool slates (`#F8FAFC` → `#0B0F19`) on a warm off‑white **paper** (`#FBFBF8`). The paper softens the navy and keeps the brand from feeling corporate.
- **No purple, no teal, no orange‑coral**. Semantic colors (warning amber, danger red) exist in tokens but are used sparingly and never in marketing.
- Gradients are **rare and subtle** — only navy‑to‑deeper‑navy on hero surfaces, never green→navy.

### Typography
- **Display: Bricolage Grotesque** (variable, optical‑size aware). Confident, slightly humanist — echoes the rounded "U" in the wordmark. Used for h1/h2/display.
- **Sans: Inter** for everything else.
- **Mono: JetBrains Mono** for code, formulas (`A = V / T`), data tables.
- Type is **tightly tracked at large sizes** (-0.02em → -0.035em) for that contemporary editorial feel, and **normal at body**. Eyebrows and the formula are **wide‑tracked uppercase** (0.12em → 0.4em) — the only place we go all‑caps.
- **Substitution flag:** the original brand has no specified webfont. We've chosen Bricolage Grotesque + Inter as a 2026‑modern, free, cross‑platform pairing. _Confirm with brand team or supply preferred faces._

### Spacing & layout
- **8pt baseline** with a 4pt sub‑step (`--s-1` … `--s-32`).
- **Layout uses generous breathing room** — section padding is typically 96px+ on desktop. No dense info‑graphic walls; whitespace is part of the brand.
- **Grid:** 12‑col, 80px max gutter, 1280px content max‑width. Cards align to the grid; full‑bleed sections break out.
- **Fixed elements:** sticky top nav (translucent on scroll), bottom CTA bar on mobile. No dock, no floating chat blob.

### Backgrounds
- **Primary surface is paper** (`#FBFBF8`) — warm off‑white. Not pure white.
- **Hero / inverse surfaces** are flat **navy** with the subtle "shield diagonals" motif from the logo as a background pattern at 4–6% opacity (white on navy). No gradients except occasionally a navy → navy‑800 vertical for depth.
- **Imagery** is photographic, warm‑neutral grade, with real Nigerian and African talent. No stock-iso renders, no 3D blobs, no AI‑generated abstracts. We allow **duotone navy/green** treatment for editorial sections.
- **Repeating patterns** are limited to: the diagonal shield‑slash motif and a sparse "velocity ticks" rule (3px green dashes on baselines).

### Shape language & corners
- **Radii are restrained.** Buttons and inputs: **10px** (`--r-md`). Cards: **14–20px** (`--r-lg` → `--r-xl`). Pills: full. Nothing pill‑shaped except chips and avatars.
- **Borders** are 1px hairlines at 6–10% black, never 2px. Brand‑accented borders use navy or green.

### Shadows & elevation
- **Cool‑cast, soft, never cartoonish.** Two‑layer system (`--shadow-sm` is the default for cards). Hero CTAs use `--shadow-accent` (a subtle green halo) on hover only.
- Inner shadows are not used. Glassmorphism is not used.

### Motion
- **Default duration:** 200ms; range 120–360ms.
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (custom ease‑out, "smooth landing"). Springs (`--ease-spring`) used only for celebratory moments — graduation, application accepted.
- **Hover:** lift 2px + shadow steps up + 100ms color shift. No scale beyond 1.02.
- **Press:** scale 0.98, no color change.
- **Page transitions:** fade + 8px upward translate. No carousels, no bounces, no parallax.
- **Reduced motion:** all of the above degrade to 80ms fades.

### States
| State    | Treatment                                                                                |
| :------- | :--------------------------------------------------------------------------------------- |
| Hover    | Solid → 92% lightness shift toward darker; surfaces gain `--shadow-md`                   |
| Pressed  | scale(.98) + skip transition                                                             |
| Focus    | 3px green ring (`--focus-ring`) at 35% opacity, 2px offset                                |
| Disabled | 40% opacity, no shadow, `cursor: not-allowed`                                            |
| Selected | 1px navy border + `--uv-navy-50` background fill                                         |

### Transparency & blur
- **Sticky nav** uses `backdrop-filter: blur(14px) saturate(140%)` over `rgba(251,251,248,0.72)`.
- Modal scrims use `rgba(0, 19, 44, 0.55)` — navy‑tinted, never pure black.
- Otherwise, transparency is avoided. Cards have solid fills.

### Cards (canonical)
A Univelcity card is:
- **Background:** `var(--surface)` (white) on paper, or `var(--uv-navy-700)` on navy hero.
- **Border:** `1px solid var(--border-subtle)`, _or_ no border with a stronger shadow.
- **Radius:** 14–20px.
- **Padding:** 24–32px.
- **Optional accent:** a 3px green "tab" on the **top edge** for featured/active cards — never a left border (we avoid that AI‑slop trope).

### Iconography
- **System: Lucide** (1.5px stroke, rounded caps, 24px default). Loaded from CDN.
- We do not use filled/duotone glyphs. No Material, no Heroicons mixed in. Icons are always the same color as their accompanying text or `--fg-2` when standalone.
- **Logo marks** (the shield + wordmark) are NOT icons. They never appear inline in a sentence.
- **Substitution flag:** the brand has no proprietary icon set. If one exists, drop SVGs into `assets/icons/` and update `colors_and_type.css`.
- **Emoji are not used.** Unicode glyphs allowed: `▸ ● — ·`.

---

## 4. The shield + the formula

Two motifs anchor everything:

- **The shield** — a varsity‑style mark (the U inside diagonals). Use it solo at small sizes (favicon, app icon). Always either solid green, solid navy, or green‑on‑white.
- **The formula `A = V / T`** — Acceleration = Velocity / Time. Treat it as a typographic glyph: monospace, wide‑tracked, in **green**. Use it as a section divider, a footer signature, or watermark on inverse surfaces.

Never stretch, recolor with non‑brand colors, place on busy photography without protection, or rotate the logo.

---

## Index

- **Tokens** → `colors_and_type.css`
- **Brand assets** → `assets/`
- **Specimen cards** → `preview/`
- **Marketing site** → `ui_kits/website/index.html`
- **Learner dashboard (LMS)** → `ui_kits/lms/index.html`
- **Employer / hiring portal** → `ui_kits/employer/index.html`
- **Skill manifest** → `SKILL.md`
