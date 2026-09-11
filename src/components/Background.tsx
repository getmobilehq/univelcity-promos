import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { brand } from "../data/brand";
import { useFormat } from "../layout";

/**
 * Inverse hero surface: flat navy with subtle shield-diagonal motif
 * (design system §3 Backgrounds — 4–6% white diagonals on navy).
 */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { frameInset, portrait, square, width } = useFormat();
  const drift = interpolate(frame, [0, 450], [0, 24]);
  const blob = portrait || square ? Math.min(520, width * 0.55) : 640;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: brand.colors.bg,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${brand.colors.navy} 0%, ${brand.colors.bgDeep} 100%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          width: blob,
          height: blob,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${brand.colors.green}22 0%, transparent 68%)`,
          top: -200 + drift * 0.25,
          right: portrait || square ? -100 : -140,
        }}
      />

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

      <div
        style={{
          position: "absolute",
          inset: frameInset,
          border: `1px solid ${brand.colors.line}`,
          borderRadius: brand.radii["2xl"],
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: frameInset,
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
