import { useVideoConfig } from "remotion";

/**
 * Shared layout tokens that scale for 16:9 (1920×1080) vs 9:16 (1080×1920).
 */
export function useFormat() {
  const { width, height } = useVideoConfig();
  const portrait = height > width;

  return {
    portrait,
    width,
    height,
    padding: portrait ? 64 : 88,
    frameInset: portrait ? 36 : 48,
    logoHeight: portrait ? 40 : 48,
    formulaSize: portrait ? 16 : 18,
    eyebrowSize: portrait ? 16 : 18,
    titleSize: portrait ? 72 : 96,
    brandLineSize: portrait ? 56 : 68,
    bodySize: portrait ? 28 : 32,
    brandBodySize: portrait ? 28 : 30,
    ctaSize: portrait ? 24 : 26,
    ctaPad: portrait ? "18px 28px" : "20px 34px",
    urlSize: portrait ? 22 : 24,
    pillSize: portrait ? 16 : 18,
    topGap: portrait ? 16 : 20,
  } as const;
}
