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
import { BurnedCaptions } from "./components/BurnedCaptions";
import { SafeZoneOverlay } from "./components/SafeZoneOverlay";
import { Voiceover } from "./components/Voiceover";
import { brand } from "./data/brand";
import { brandAudioFile, brandCaptionsFile } from "./data/voiceovers";
import { useFormat } from "./layout";
import "./fonts";

const lines = [
  "Your skills should change too.",
  "Your career should change too.",
  "Your team should change too.",
];

export type BrandPromoProps = {
  showSafeZones?: boolean;
  /** Include ElevenLabs VO (requires public/audio/brand.mp3). Default true. */
  withVoiceover?: boolean;
  /** Burned-in captions for sound-off. Default true. */
  withCaptions?: boolean;
};

export const BrandPromo: React.FC<BrandPromoProps> = ({
  showSafeZones = false,
  withVoiceover = true,
  withCaptions = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = useFormat();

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
          padding: f.padding,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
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

        <div style={{ maxWidth: f.maxCopyWidth }}>
          <FadeIn delay={8}>
            <div
              style={{
                fontFamily: brand.fonts.mono,
                fontSize: f.eyebrowSize,
                fontWeight: 600,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: brand.colors.green,
                marginBottom: f.sectionGap,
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
                  fontSize: f.brandLineSize,
                  fontWeight: 700,
                  letterSpacing: "-0.035em",
                  lineHeight: 1.1,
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
                marginTop: f.sectionGap + 8,
                fontSize: f.brandBodySize,
                lineHeight: 1.45,
                color: brand.colors.textMuted,
                maxWidth: f.stackFooter ? "100%" : 860,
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
            flexDirection: "column",
            alignItems: f.stackFooter ? "stretch" : "flex-start",
            width: "100%",
          }}
        >
          <BurnedCaptions file={brandCaptionsFile()} enabled={withCaptions} />
          <div
            style={{
              display: "flex",
              flexDirection: f.stackFooter ? "column" : "row",
              justifyContent: "space-between",
              alignItems: f.stackFooter ? "stretch" : "center",
              gap: f.stackFooter ? f.sectionGap : 0,
              width: "100%",
            }}
          >
            <FadeIn delay={200}>
              <div
                style={{
                  background: brand.colors.ctaBg,
                  color: brand.colors.ctaText,
                  padding: f.ctaPad,
                  borderRadius: brand.radii.md,
                  fontSize: f.ctaSize,
                  fontWeight: 600,
                  boxShadow: "0 12px 32px rgba(96, 194, 106, 0.28)",
                  textAlign: f.stackFooter ? "center" : "left",
                  width: f.stackFooter ? "100%" : "auto",
                  boxSizing: "border-box",
                }}
              >
                Browse courses
              </div>
            </FadeIn>
            <FadeIn delay={220}>
              <div
                style={{
                  fontSize: f.ctaSize,
                  fontWeight: 600,
                  color: brand.colors.green,
                  textAlign: f.stackFooter ? "center" : "right",
                }}
              >
                {brand.siteLabel}
              </div>
            </FadeIn>
          </div>
        </div>
      </AbsoluteFill>

      <Voiceover file={brandAudioFile()} enabled={withVoiceover} />
      <SafeZoneOverlay visible={showSafeZones} />
    </AbsoluteFill>
  );
};
