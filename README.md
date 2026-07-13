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
# One composition
npx remotion render BrandPromo out/brand-promo.mp4
npx remotion render Course-vibe-coding out/course-vibe-coding.mp4

# All (brand + 6 courses)
npm run render:all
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

| ID | Length | Use |
|----|--------|-----|
| `BrandPromo` | 15s | General brand / traffic |
| `Course-vibe-coding` | 15s | Course promo |
| `Course-ai-product-management` | 15s | … |
| `Course-ai-engineering` | 15s | … |
| `Course-advanced-ai-agents` | 15s | … |
| `Course-ai-evals` | 15s | … |
| `Course-ai-architect` | 15s | … |

## Notes

- Format is **YouTube / landscape ads** (1920×1080). For Stories/Reels, add a second composition size later.
- URLs currently point at the **staged** Netlify site.
- Remotion is free for teams of up to 3 people; company use may need a [license](https://www.remotion.pro/license).
