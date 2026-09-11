/**
 * Meta (Facebook + Instagram) export package.
 *
 * Ratios cover the placements that matter for paid + organic short-form:
 * - reel 9:16  → Reels, Stories
 * - feed-45    → Instagram/Facebook feed (best real-estate)
 * - feed-11    → Feed / carousel / marketplace-friendly square
 * - landscape  → In-stream, desktop feed, YouTube-style
 *
 * Safe insets follow Meta design guidance for Reels/Stories chrome
 * (top ~14%, bottom ~20–35%, sides ~6%). Feed uses lighter margins.
 */

export type FormatId = "reel" | "feed-45" | "feed-11" | "landscape";

export type SafeInsets = {
  /** Fraction of height (0–1) clear of UI at top */
  top: number;
  /** Fraction of height clear of UI at bottom */
  bottom: number;
  /** Fraction of width clear of UI on left */
  left: number;
  /** Fraction of width clear of UI on right */
  right: number;
};

export type VideoFormat = {
  id: FormatId;
  /** Stable composition suffix, e.g. Course-vibe-coding-reel */
  suffix: string;
  label: string;
  width: number;
  height: number;
  aspectLabel: string;
  /** Meta placement tags for manifest / Ads Manager mapping */
  placements: string[];
  safe: SafeInsets;
};

export const FORMATS: Record<FormatId, VideoFormat> = {
  reel: {
    id: "reel",
    suffix: "reel",
    label: "Reels / Stories",
    width: 1080,
    height: 1920,
    aspectLabel: "9:16",
    placements: [
      "instagram_reels",
      "instagram_stories",
      "facebook_reels",
      "facebook_stories",
    ],
    // Meta Reels ads: ~14% top, ~35% bottom, ~6% sides.
    // Bottom 30% keeps CTA above typical chrome while usable for copy-heavy ads.
    safe: { top: 0.14, bottom: 0.3, left: 0.06, right: 0.06 },
  },
  "feed-45": {
    id: "feed-45",
    suffix: "feed-45",
    label: "Feed 4:5",
    width: 1080,
    height: 1350,
    aspectLabel: "4:5",
    placements: ["instagram_feed", "facebook_feed"],
    safe: { top: 0.06, bottom: 0.1, left: 0.05, right: 0.05 },
  },
  "feed-11": {
    id: "feed-11",
    suffix: "feed-11",
    label: "Feed 1:1",
    width: 1080,
    height: 1080,
    aspectLabel: "1:1",
    placements: ["instagram_feed", "facebook_feed", "facebook_marketplace"],
    safe: { top: 0.06, bottom: 0.1, left: 0.05, right: 0.05 },
  },
  landscape: {
    id: "landscape",
    suffix: "landscape",
    label: "Landscape 16:9",
    width: 1920,
    height: 1080,
    aspectLabel: "16:9",
    placements: ["facebook_in_stream", "facebook_feed_desktop", "youtube"],
    safe: { top: 0.05, bottom: 0.08, left: 0.04, right: 0.04 },
  },
} as const;

/** Order used in Root + batch render */
export const FORMAT_ORDER: FormatId[] = [
  "reel",
  "feed-45",
  "feed-11",
  "landscape",
];

export const FPS = 30;
export const PROMO_DURATION_SECONDS = 15;
export const PROMO_DURATION_FRAMES = PROMO_DURATION_SECONDS * FPS;

/** Meta package codec / container defaults (H.264 + AAC in mp4). */
export const META_EXPORT = {
  package: "meta",
  container: "mp4",
  codec: "h264",
  fps: FPS,
  durationSeconds: PROMO_DURATION_SECONDS,
} as const;

export function compositionId(
  base: string,
  format: FormatId | VideoFormat,
): string {
  const suffix = typeof format === "string" ? FORMATS[format].suffix : format.suffix;
  return `${base}-${suffix}`;
}

export function resolveFormat(width: number, height: number): VideoFormat {
  const match = FORMAT_ORDER.map((id) => FORMATS[id]).find(
    (f) => f.width === width && f.height === height,
  );
  if (match) return match;

  // Fallback: treat taller as reel-like, else landscape-like
  if (height > width) return FORMATS.reel;
  if (height === width) return FORMATS["feed-11"];
  return FORMATS.landscape;
}

export function safePixels(
  format: VideoFormat,
  width = format.width,
  height = format.height,
) {
  return {
    top: Math.round(height * format.safe.top),
    bottom: Math.round(height * format.safe.bottom),
    left: Math.round(width * format.safe.left),
    right: Math.round(width * format.safe.right),
  };
}
