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
import "./fonts";

export type CoursePromoProps = {
  course: Course;
};

export const CoursePromo: React.FC<CoursePromoProps> = ({ course }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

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
          padding: 88,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <FadeIn delay={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Logo height={44} />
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

          <FadeIn delay={4}>
            <div
              style={{
                fontSize: 18,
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
        <div style={{ maxWidth: 960 }}>
          <FadeIn delay={12}>
            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "center",
                marginBottom: 28,
                flexWrap: "wrap",
              }}
            >
              <Pill label={course.track} />
              <Pill label={course.level} muted />
              <Pill label={course.duration} muted />
              {course.isNew ? <Pill label="New" accent /> : null}
            </div>
          </FadeIn>

          <FadeIn delay={22} y={40}>
            <h1
              style={{
                margin: 0,
                fontFamily: brand.fonts.display,
                fontSize: 96,
                lineHeight: 1.02,
                fontWeight: 700,
                letterSpacing: "-0.035em",
                maxWidth: 920,
                fontVariationSettings: '"opsz" 72',
              }}
            >
              {course.title}
            </h1>
          </FadeIn>

          <FadeIn delay={42}>
            <p
              style={{
                margin: "28px 0 0",
                fontSize: 32,
                lineHeight: 1.4,
                color: brand.colors.textMuted,
                maxWidth: 820,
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
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 24,
          }}
        >
          <FadeIn delay={250} y={20}>
            <div
              style={{
                transform: `scale(${ctaScale})`,
                transformOrigin: "left bottom",
                background: brand.colors.ctaBg,
                color: brand.colors.ctaText,
                padding: "20px 34px",
                borderRadius: brand.radii.md,
                fontSize: 26,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                boxShadow: "0 12px 32px rgba(96, 194, 106, 0.28)",
              }}
            >
              {course.cta}
            </div>
          </FadeIn>

          <FadeIn delay={265}>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: 18,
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
                  fontSize: 24,
                  fontWeight: 600,
                  color: brand.colors.green,
                  opacity: interpolate(endHold, [0, 1], [0.85, 1]),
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
}> = ({ label, muted, accent }) => {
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
        fontSize: 18,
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
