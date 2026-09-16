# Univelcity promo videos — Meta package

[Remotion](https://www.remotion.dev) project that batch-renders **15s Meta-ready ads** for Univelcity from a JSON course list.

Site: [univelcity.com](https://univelcity.com)

## Formats (full Meta package)

| ID | Size | Aspect | Primary placements |
|----|------|--------|--------------------|
| `reel` | 1080×1920 | 9:16 | IG/FB Reels + Stories |
| `feed-45` | 1080×1350 | 4:5 | IG/FB feed (best real-estate) |
| `feed-11` | 1080×1080 | 1:1 | Feed / marketplace-friendly |
| `landscape` | 1920×1080 | 16:9 | In-stream / desktop |

Layouts respect **Meta safe zones** (Reels: ~14% top, ~30% bottom, ~6% sides). Content and CTAs sit inside the safe rect.

Composition IDs: `{BrandPromo|Course-<id>}-{reel|feed-45|feed-11|landscape}`  
Example: `Course-vibe-coding-reel`, `BrandPromo-feed-45`.

## Quick start

```bash
npm install
npm run dev          # Remotion Studio — preview & scrub
```

In Studio, set prop `showSafeZones: true` on a composition to dim chrome regions.

## Render

```bash
# Full Meta package (28 files + manifest)
npm run render:meta

# By format family
npm run render:reel
npm run render:feed
npm run render:landscape

# One format
npm run render:meta -- --format=reel
npm run render:meta -- --format=feed-45,feed-11

# One composition
npx remotion render BrandPromo-reel out/meta/reel/brand-promo.mp4
npx remotion render Course-vibe-coding-feed-45 out/meta/feed-45/course-vibe-coding.mp4
```

Outputs:

```
out/meta/
  reel/
  feed-45/
  feed-11/
  landscape/
  manifest.json
```

`manifest.json` lists every asset with size, placements, duration, codec, and a short content hash — ready for a future Ads Manager / publish adapter.

## Edit content

| File | What to change |
|------|----------------|
| `src/data/courses.json` | Course title, tagline, duration, URL, badges |
| `src/data/brand.ts` | Tokens mapped from the design system |
| `src/formats.ts` | Resolutions, safe insets, placement tags |
| `src/CoursePromo.tsx` | Course ad layout / motion |
| `src/BrandPromo.tsx` | Brand hero layout / motion |
| `Univelcity Design System/` | Canonical brand kit (colors, type, logos) |

Brand colors and type follow **Univelcity Design System v2026.1**: navy `#002859`, green `#60C26A`, Bricolage Grotesque + Inter + JetBrains Mono, formula `A = V / T`. Logos live in `public/`.

On-screen URLs use the live custom domain (`univelcity.com`). The Netlify subdomain still works as a fallback.

## Voiceover (ElevenLabs — Path A)

One VO file per creative (shared across all Meta formats). Generated offline, then baked into renders.

```bash
cp .env.example .env   # add ELEVENLABS_API_KEY
npm run audio:generate           # skip unchanged (content hash)
npm run audio:force              # regenerate all
npm run audio:generate -- --only=brand,vibe-coding
```

| File | Purpose |
|------|---------|
| `src/data/voiceovers.ts` | Brand script + helpers |
| `src/data/courses.json` → `voiceover` | Per-course script override |
| `public/audio/*.mp3` | Cached MP3s |
| `public/audio/*.meta.json` | Hash / voice / model for skip |

Optional env: `ELEVENLABS_VOICE_ID` (default Rachel), `ELEVENLABS_MODEL_ID`.

In Studio, set `withVoiceover: false` to preview silent; `showSafeZones: true` for chrome QA.

Captions are generated from the same VO files (ElevenLabs forced alignment, or local Whisper if the API is unavailable) and burned into the picture. Toggle `withCaptions` in Studio.

```bash
npm run captions:generate           # skip unchanged (audio hash)
npm run captions:force              # regenerate all
```

| File | Purpose |
|------|---------|
| `public/audio/*.captions.json` | Word-level timestamps |
| `src/captions.ts` | Page grouping / active-word helper |
| `src/components/BurnedCaptions.tsx` | On-screen overlay (safe-zone footer) |

**Order:** `audio:generate` → `captions:generate` → `render:meta`. (`audio:generate` already chains captions.)

## Ad-ready checklist

- [x] 9:16 / 4:5 / 1:1 / 16:9 package
- [x] Safe-zone padding for Meta chrome
- [x] Studio safe-zone overlay (`showSafeZones`)
- [x] H.264 MP4 @ 30fps, 15s
- [x] Batch manifest
- [x] ElevenLabs VO (cached pre-render)
- [x] Burned-in captions track (sound-off polish)
- [x] Live `univelcity.com` URLs on-screen
- [ ] Primary text / headline packs for Ads Manager
- [ ] Direct publish via Meta Marketing API (later)

## Notes

- On-screen URLs point at **univelcity.com** (custom domain is live).
- Remotion is free for teams of up to 3 people; company use may need a [license](https://www.remotion.pro/license).
- Publishing to IG/FB accounts is intentionally out of this pass — finish creative QA first, then wire a publish adapter against `manifest.json`.
