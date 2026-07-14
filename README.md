# Univelcity promo videos

Tiny [Remotion](https://www.remotion.dev) project that batch-renders **15s landscape (1920×1080)** promos for Univelcity from a JSON course list.

Site: [univelcity.netlify.app](https://univelcity.netlify.app)

## Quick start

```bash
npm install
npm run dev          # Remotion Studio — preview & scrub
```

## Render

```bash
# One composition — 16:9
npx remotion render BrandPromo out/brand-promo.mp4
npx remotion render Course-vibe-coding out/course-vibe-coding.mp4

# One composition — 9:16 (Stories / Reels / TikTok)
npx remotion render BrandPromo-9x16 out/brand-promo-9x16.mp4
npx remotion render Course-vibe-coding-9x16 out/course-vibe-coding-9x16.mp4

# Batch
npm run render:all         # 16:9 + 9:16 (14 files)
npm run render:landscape   # 16:9 only
npm run render:portrait    # 9:16 only
```

Outputs land in `out/`.

## Edit content

| File | What to change |
|------|----------------|
| `src/data/courses.json` | Course title, tagline, duration, URL, badges |
| `src/data/brand.ts` | Tokens mapped from the design system |
| `src/CoursePromo.tsx` | Course ad layout / motion |
| `src/BrandPromo.tsx` | Brand hero layout / motion |
| `Univelcity Design System/` | Canonical brand kit (colors, type, logos) |

Brand colors and type follow **Univelcity Design System v2026.1**: navy `#002859`, green `#60C26A`, Bricolage Grotesque + Inter + JetBrains Mono, formula `A = V / T`. Logos are copied into `public/` for rendering.

When the custom domain goes live, update `siteUrl` / `siteLabel` in `brand.ts` and each course `url` in `courses.json`.

## Compositions

Each piece exists in **16:9** (`1920×1080`) and **9:16** (`1080×1920`). Portrait IDs append `-9x16`.

| ID (16:9) | ID (9:16) | Length |
|-----------|-----------|--------|
| `BrandPromo` | `BrandPromo-9x16` | 15s |
| `Course-vibe-coding` | `Course-vibe-coding-9x16` | 15s |
| `Course-ai-product-management` | `…-9x16` | 15s |
| `Course-ai-engineering` | `…-9x16` | 15s |
| `Course-advanced-ai-agents` | `…-9x16` | 15s |
| `Course-ai-evals` | `…-9x16` | 15s |
| `Course-ai-architect` | `…-9x16` | 15s |

Layouts adapt via `src/layout.ts` (`useFormat()`).

## Notes

- Format is **YouTube / landscape ads** (1920×1080). For Stories/Reels, add a second composition size later.
- URLs currently point at the **staged** Netlify site.
- Remotion is free for teams of up to 3 people; company use may need a [license](https://www.remotion.pro/license).
