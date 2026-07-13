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
import { Logo } from "./components/Logo";
import { brand } from "./data/brand";
import "./fonts";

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
    <AbsoluteFill
      style={{ fontFamily: brand.fonts.sans, color: brand.colors.text }}
    >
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
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Logo height={48} />
            <span
              style={{
                fontFamily: brand.fonts.mono,
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: "0.4em",
                textTransform: "uppercase",
                color: brand.colors.green,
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
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: brand.colors.green,
                marginBottom: 28,
                transform: `scale(${interpolate(formulaScale, [0, 1], [0.92, 1])})`,
                transformOrigin: "left center",
              }}
            >
              The world is changing
            </div>
          </FadeIn>

          {lines.map((line, i) => (
            <FadeIn key={line} delay={30 + i * 28} y={36}>
              <div
                style={{
                  fontFamily: brand.fonts.display,
                  fontSize: 68,
                  fontWeight: 700,
                  letterSpacing: "-0.035em",
                  lineHeight: 1.08,
                  marginBottom: 6,
                  fontVariationSettings: '"opsz" 72',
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
                fontSize: 30,
                lineHeight: 1.45,
                color: brand.colors.textMuted,
                maxWidth: 860,
              }}
            >
              Learn to build with AI live, hands-on, taught by people who ship
              it.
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
                background: brand.colors.ctaBg,
                color: brand.colors.ctaText,
                padding: "20px 34px",
                borderRadius: brand.radii.md,
                fontSize: 26,
                fontWeight: 600,
                boxShadow: "0 12px 32px rgba(96, 194, 106, 0.28)",
              }}
            >
              Browse courses
            </div>
          </FadeIn>
          <FadeIn delay={220}>
            <div
              style={{
                fontSize: 26,
                fontWeight: 600,
                color: brand.colors.green,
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
