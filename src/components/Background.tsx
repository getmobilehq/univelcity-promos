import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { brand } from "../data/brand";

/**
 * Inverse hero surface: flat navy with subtle shield-diagonal motif
 * (design system §3 Backgrounds — 4–6% white diagonals on navy).
 */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 450], [0, 24]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: brand.colors.bg,
        overflow: "hidden",
      }}
    >
      {/* Soft depth: navy → deeper navy only (no green→navy gradients) */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${brand.colors.navy} 0%, ${brand.colors.bgDeep} 100%)`,
        }}
      />

      {/* Subtle green bloom — low opacity, not a brand gradient */}
      <div
        style={{
          position: "absolute",
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${brand.colors.green}22 0%, transparent 68%)`,
          top: -200 + drift * 0.25,
          right: -140,
        }}
      />

      {/* Shield diagonals motif */}
      <AbsoluteFill
        style={{
          opacity: 0.05,
          backgroundImage: `repeating-linear-gradient(
            -32deg,
            ${brand.colors.white} 0px,
            ${brand.colors.white} 2px,
            transparent 2px,
            transparent 28px
          )`,
        }}
      />

      {/* Frame */}
      <div
        style={{
          position: "absolute",
          inset: 48,
          border: `1px solid ${brand.colors.line}`,
          borderRadius: brand.radii["2xl"],
          pointerEvents: "none",
        }}
      />

      {/* Green velocity tick — top edge accent tab */}
      <div
        style={{
          position: "absolute",
          top: 48,
          left: "50%",
          transform: "translateX(-50%)",
          width: 72,
          height: 3,
          borderRadius: 2,
          background: brand.colors.green,
        }}
      />
    </AbsoluteFill>
  );
};
