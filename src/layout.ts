import { useVideoConfig } from "remotion";
import {
  type FormatId,
  type VideoFormat,
  resolveFormat,
  safePixels,
} from "./formats";

export type FormatLayout = {
  format: VideoFormat;
  formatId: FormatId;
  width: number;
  height: number;
  /** true when height > width (reel / 4:5) */
  portrait: boolean;
  /** true when square */
  square: boolean;
  /** Stack footer CTA under copy (vertical + square) */
  stackFooter: boolean;
  /** Content padding = max(aesthetic, Meta safe zone) */
  padTop: number;
  padBottom: number;
  padLeft: number;
  padRight: number;
  /** Shorthand for CSS padding string */
  padding: string;
  /** Decorative frame inset (inside full canvas, not safe zone) */
  frameInset: number;
  logoHeight: number;
  formulaSize: number;
  eyebrowSize: number;
  titleSize: number;
  brandLineSize: number;
  bodySize: number;
  brandBodySize: number;
  ctaSize: number;
  ctaPad: string;
  urlSize: number;
  pillSize: number;
  captionSize: number;
  captionPad: string;
  topGap: number;
  sectionGap: number;
  maxCopyWidth: number | string;
};

/**
 * Shared layout tokens that scale across Meta package formats
 * (reel 9:16, feed 4:5, feed 1:1, landscape 16:9).
 */
export function useFormat(): FormatLayout {
  const { width, height } = useVideoConfig();
  const format = resolveFormat(width, height);
  const formatId = format.id;
  const portrait = height > width;
  const square = height === width;
  const stackFooter = portrait || square;
  const safe = safePixels(format, width, height);

  // Aesthetic base padding, then expand to clear Meta chrome
  const base = {
    reel: 40,
    "feed-45": 48,
    "feed-11": 44,
    landscape: 72,
  }[formatId];

  const padTop = Math.max(base, safe.top);
  const padBottom = Math.max(base, safe.bottom);
  const padLeft = Math.max(base, safe.left);
  const padRight = Math.max(base, safe.right);

  const type = typeScale(formatId);

  return {
    format,
    formatId,
    width,
    height,
    portrait,
    square,
    stackFooter,
    padTop,
    padBottom,
    padLeft,
    padRight,
    padding: `${padTop}px ${padRight}px ${padBottom}px ${padLeft}px`,
    frameInset: type.frameInset,
    logoHeight: type.logoHeight,
    formulaSize: type.formulaSize,
    eyebrowSize: type.eyebrowSize,
    titleSize: type.titleSize,
    brandLineSize: type.brandLineSize,
    bodySize: type.bodySize,
    brandBodySize: type.brandBodySize,
    ctaSize: type.ctaSize,
    ctaPad: type.ctaPad,
    urlSize: type.urlSize,
    pillSize: type.pillSize,
    captionSize: type.captionSize,
    captionPad: type.captionPad,
    topGap: type.topGap,
    sectionGap: type.sectionGap,
    maxCopyWidth: type.maxCopyWidth,
  };
}

function typeScale(formatId: FormatId) {
  switch (formatId) {
    case "reel":
      return {
        frameInset: 28,
        logoHeight: 36,
        formulaSize: 14,
        eyebrowSize: 14,
        titleSize: 64,
        brandLineSize: 48,
        bodySize: 26,
        brandBodySize: 26,
        ctaSize: 22,
        ctaPad: "16px 24px",
        urlSize: 20,
        pillSize: 14,
        captionSize: 26,
        captionPad: "12px 18px",
        topGap: 12,
        sectionGap: 16,
        maxCopyWidth: "100%" as const,
      };
    case "feed-45":
      return {
        frameInset: 32,
        logoHeight: 40,
        formulaSize: 15,
        eyebrowSize: 15,
        titleSize: 68,
        brandLineSize: 50,
        bodySize: 28,
        brandBodySize: 28,
        ctaSize: 24,
        ctaPad: "18px 26px",
        urlSize: 22,
        pillSize: 15,
        captionSize: 28,
        captionPad: "12px 20px",
        topGap: 14,
        sectionGap: 18,
        maxCopyWidth: "100%" as const,
      };
    case "feed-11":
      return {
        frameInset: 28,
        logoHeight: 36,
        formulaSize: 14,
        eyebrowSize: 14,
        titleSize: 56,
        brandLineSize: 42,
        bodySize: 24,
        brandBodySize: 24,
        ctaSize: 22,
        ctaPad: "14px 22px",
        urlSize: 18,
        pillSize: 13,
        captionSize: 24,
        captionPad: "10px 16px",
        topGap: 12,
        sectionGap: 12,
        maxCopyWidth: "100%" as const,
      };
    case "landscape":
    default:
      return {
        frameInset: 48,
        logoHeight: 48,
        formulaSize: 18,
        eyebrowSize: 18,
        titleSize: 96,
        brandLineSize: 68,
        bodySize: 32,
        brandBodySize: 30,
        ctaSize: 26,
        ctaPad: "20px 34px",
        urlSize: 24,
        pillSize: 18,
        captionSize: 30,
        captionPad: "12px 22px",
        topGap: 20,
        sectionGap: 20,
        maxCopyWidth: 960,
      };
  }
}
