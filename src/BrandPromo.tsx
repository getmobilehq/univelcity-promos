import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Background } from "./components/Background";
import { FadeIn } from "./components/FadeIn";
import { brand } from "./data/brand";

const lines = [
  "Your skills should change too.",
  "Your career should change too.",
  "Your team should change too.",
];

export const BrandPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const formulaScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  return (
    <AbsoluteFill style={{ fontFamily: brand.fonts.sans, color: brand.colors.text }}>
      <Background />

      <AbsoluteFill
        style={{
          padding: 88,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <FadeIn delay={0}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <span style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-0.03em" }}>
              {brand.name}
            </span>
            <span
              style={{
                fontFamily: brand.fonts.mono,
                fontSize: 22,
                color: brand.colors.accentHot,
              }}
            >
              {brand.formula}
            </span>
          </div>
        </FadeIn>

        <div>
          <FadeIn delay={8}>
            <div
              style={{
                fontFamily: brand.fonts.mono,
                fontSize: 28,
                color: brand.colors.accentHot,
                marginBottom: 28,
                transform: `scale(${interpolate(formulaScale, [0, 1], [0.9, 1])})`,
                transformOrigin: "left center",
              }}
            >
              The world is changing.
            </div>
          </FadeIn>

          {lines.map((line, i) => (
            <FadeIn key={line} delay={30 + i * 28} y={36}>
              <div
                style={{
                  fontSize: 72,
                  fontWeight: 700,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.12,
                  marginBottom: 8,
                }}
              >
                {line}
              </div>
            </FadeIn>
          ))}

          <FadeIn delay={140}>
            <p
              style={{
                marginTop: 36,
                fontSize: 32,
                lineHeight: 1.4,
                color: brand.colors.textMuted,
                maxWidth: 860,
              }}
            >
              Learn to build with AI live, hands-on, taught by people who ship it.
            </p>
          </FadeIn>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <FadeIn delay={200}>
            <div
              style={{
                background: brand.colors.text,
                color: brand.colors.bg,
                padding: "22px 36px",
                borderRadius: 999,
                fontSize: 28,
                fontWeight: 650,
              }}
            >
              Browse courses
            </div>
          </FadeIn>
          <FadeIn delay={220}>
            <div
              style={{
                fontSize: 28,
                fontWeight: 600,
                color: brand.colors.accentHot,
              }}
            >
              {brand.siteLabel}
            </div>
          </FadeIn>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
