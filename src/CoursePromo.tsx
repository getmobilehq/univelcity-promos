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
import { brand, type Course } from "./data/brand";
import { useFormat } from "./layout";
import "./fonts";

export type CoursePromoProps = {
  course: Course;
};

export const CoursePromo: React.FC<CoursePromoProps> = ({ course }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const f = useFormat();

  const endHold = spring({
    frame: frame - (durationInFrames - 35),
    fps,
    config: { damping: 200 },
  });

  const ctaScale = interpolate(
    spring({
      frame: frame - 250,
      fps,
      config: { damping: 14, stiffness: 120 },
    }),
    [0, 1],
    [0.94, 1],
  );

  return (
    <AbsoluteFill
      style={{ fontFamily: brand.fonts.sans, color: brand.colors.text }}
    >
      <Background />

      <AbsoluteFill
        style={{
          padding: f.padding,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            flexDirection: f.portrait ? "column" : "row",
            justifyContent: "space-between",
            alignItems: f.portrait ? "flex-start" : "center",
            gap: f.portrait ? 20 : 0,
          }}
        >
          <FadeIn delay={0}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: f.topGap,
                flexWrap: "wrap",
              }}
            >
              <Logo height={f.logoHeight} />
              <span
                style={{
                  fontFamily: brand.fonts.mono,
                  fontSize: f.formulaSize,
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

          <FadeIn delay={4}>
            <div
              style={{
                fontSize: f.eyebrowSize,
                fontWeight: 600,
                color: brand.colors.textSoft,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              {course.format}
            </div>
          </FadeIn>
        </div>

        {/* Main copy */}
        <div style={{ maxWidth: f.portrait ? "100%" : 960 }}>
          <FadeIn delay={12}>
            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "center",
                marginBottom: f.portrait ? 24 : 28,
                flexWrap: "wrap",
              }}
            >
              <Pill label={course.track} size={f.pillSize} />
              <Pill label={course.level} muted size={f.pillSize} />
              <Pill label={course.duration} muted size={f.pillSize} />
              {course.isNew ? (
                <Pill label="New" accent size={f.pillSize} />
              ) : null}
            </div>
          </FadeIn>

          <FadeIn delay={22} y={40}>
            <h1
              style={{
                margin: 0,
                fontFamily: brand.fonts.display,
                fontSize: f.titleSize,
                lineHeight: 1.05,
                fontWeight: 700,
                letterSpacing: "-0.035em",
                maxWidth: f.portrait ? "100%" : 920,
                fontVariationSettings: '"opsz" 72',
              }}
            >
              {course.title}
            </h1>
          </FadeIn>

          <FadeIn delay={42}>
            <p
              style={{
                margin: f.portrait ? "24px 0 0" : "28px 0 0",
                fontSize: f.bodySize,
                lineHeight: 1.4,
                color: brand.colors.textMuted,
                maxWidth: f.portrait ? "100%" : 820,
                fontWeight: 400,
              }}
            >
              {course.tagline}
            </p>
          </FadeIn>
        </div>

        {/* CTA */}
        <div
          style={{
            display: "flex",
            flexDirection: f.portrait ? "column" : "row",
            justifyContent: "space-between",
            alignItems: f.portrait ? "stretch" : "flex-end",
            gap: f.portrait ? 28 : 24,
          }}
        >
          <FadeIn delay={250} y={20}>
            <div
              style={{
                transform: `scale(${ctaScale})`,
                transformOrigin: "left bottom",
                background: brand.colors.ctaBg,
                color: brand.colors.ctaText,
                padding: f.ctaPad,
                borderRadius: brand.radii.md,
                fontSize: f.ctaSize,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                boxShadow: "0 12px 32px rgba(96, 194, 106, 0.28)",
                textAlign: f.portrait ? "center" : "left",
                width: f.portrait ? "100%" : "auto",
                boxSizing: "border-box",
              }}
            >
              {course.cta}
            </div>
          </FadeIn>

          <FadeIn delay={265}>
            <div style={{ textAlign: f.portrait ? "left" : "right" }}>
              <div
                style={{
                  fontSize: f.eyebrowSize,
                  fontWeight: 600,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: brand.colors.textSoft,
                  marginBottom: 10,
                }}
              >
                Learn more
              </div>
              <div
                style={{
                  fontSize: f.urlSize,
                  fontWeight: 600,
                  color: brand.colors.green,
                  opacity: interpolate(endHold, [0, 1], [0.85, 1]),
                  wordBreak: "break-all",
                }}
              >
                {course.url}
              </div>
            </div>
          </FadeIn>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{
  label: string;
  muted?: boolean;
  accent?: boolean;
  size?: number;
}> = ({ label, muted, accent, size = 18 }) => {
  const background = accent
    ? brand.colors.accentSoft
    : muted
      ? "rgba(255, 255, 255, 0.06)"
      : brand.colors.accentSoft;

  const color = accent
    ? brand.colors.green
    : muted
      ? brand.colors.textMuted
      : brand.colors.green;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 16px",
        borderRadius: brand.radii.pill,
        background,
        color,
        fontSize: size,
        fontWeight: 600,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        border: `1px solid ${brand.colors.line}`,
      }}
    >
      {label}
    </span>
  );
};
