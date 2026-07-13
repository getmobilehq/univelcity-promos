import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { brand } from "../data/brand";

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 450], [0, 40]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: brand.colors.bg,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${brand.colors.accent}55 0%, transparent 70%)`,
          top: -180 + drift * 0.3,
          right: -120,
          filter: "blur(8px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 520,
          height: 520,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${brand.colors.accentHot}33 0%, transparent 70%)`,
          bottom: -120 - drift * 0.2,
          left: -80,
          filter: "blur(10px)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(7,7,10,0.15) 0%, rgba(7,7,10,0.75) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 48,
          border: `1px solid ${brand.colors.line}`,
          borderRadius: 28,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
