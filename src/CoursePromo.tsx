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
import { brand, type Course } from "./data/brand";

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
    [0.92, 1],
  );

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
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <FadeIn delay={0}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                }}
              >
                {brand.name}
              </span>
              <span
                style={{
                  fontFamily: brand.fonts.mono,
                  fontSize: 22,
                  color: brand.colors.accentHot,
                  opacity: 0.9,
                }}
              >
                {brand.formula}
              </span>
            </div>
          </FadeIn>

          <FadeIn delay={4}>
            <div
              style={{
                fontSize: 22,
                color: brand.colors.textMuted,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              {course.format}
            </div>
          </FadeIn>
        </div>

        {/* Main copy */}
        <div style={{ maxWidth: 920 }}>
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
              {course.isNew ? <Pill label="New" accent="green" /> : null}
            </div>
          </FadeIn>

          <FadeIn delay={22} y={40}>
            <h1
              style={{
                margin: 0,
                fontSize: 96,
                lineHeight: 1.02,
                fontWeight: 700,
                letterSpacing: "-0.04em",
                maxWidth: 900,
              }}
            >
              {course.title}
            </h1>
          </FadeIn>

          <FadeIn delay={42}>
            <p
              style={{
                margin: "28px 0 0",
                fontSize: 34,
                lineHeight: 1.35,
                color: brand.colors.textMuted,
                maxWidth: 820,
                fontWeight: 450,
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
                background: brand.colors.text,
                color: brand.colors.bg,
                padding: "22px 36px",
                borderRadius: 999,
                fontSize: 28,
                fontWeight: 650,
                letterSpacing: "-0.02em",
              }}
            >
              {course.cta}
            </div>
          </FadeIn>

          <FadeIn delay={265}>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: 22,
                  color: brand.colors.textMuted,
                  marginBottom: 8,
                }}
              >
                Learn more
              </div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 600,
                  color: brand.colors.accentHot,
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
  accent?: "green" | "purple";
}> = ({ label, muted, accent }) => {
  const background = accent === "green"
    ? "rgba(34, 197, 94, 0.16)"
    : muted
      ? brand.colors.surface
      : brand.colors.accentSoft;

  const color = accent === "green"
    ? brand.colors.newBadge
    : muted
      ? brand.colors.textMuted
      : brand.colors.accentHot;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 18px",
        borderRadius: 999,
        background,
        color,
        fontSize: 22,
        fontWeight: 600,
        letterSpacing: "0.01em",
        border: `1px solid ${brand.colors.line}`,
      }}
    >
      {label}
    </span>
  );
};
