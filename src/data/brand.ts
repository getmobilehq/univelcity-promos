/**
 * Brand tokens mapped from Univelcity Design System v2026.1
 * Source: `Univelcity Design System/colors_and_type.css`
 *
 * Core: Navy #002859 · Green #60C26A · Paper #FBFBF8
 * Type: Bricolage Grotesque (display) · Inter (body) · JetBrains Mono (formula)
 * Formula: A = V / T
 */

export const brand = {
  name: "Univelcity",
  formula: "A = V / T",
  siteUrl: "univelcity.netlify.app",
  siteLabel: "univelcity.netlify.app",
  /** Primary CTA copy (sentence case — design system) */
  defaultCta: "Start your application",
  colors: {
    // Brand core
    navy: "#002859",
    green: "#60C26A",
    // Navy scale (hero / inverse)
    navy50: "#EBF0F7",
    navy100: "#C8D4E5",
    navy600: "#00214A",
    navy700: "#001A3B",
    navy800: "#00132C",
    navy900: "#000C1D",
    // Green scale
    green50: "#ECF9EE",
    green100: "#CFEFD4",
    green200: "#A4E1AC",
    green500: "#44A94F",
    // Neutrals
    ink: "#0B0F19",
    paper: "#FBFBF8",
    white: "#FFFFFF",
    slate300: "#CBD5E1",
    slate400: "#94A3B8",
    slate500: "#64748B",
    // Inverse surface (video default = marketing hero)
    bg: "#002859",
    bgDeep: "#00132C",
    surface: "#001A3B",
    text: "#FFFFFF",
    textMuted: "rgba(255, 255, 255, 0.72)",
    textSoft: "rgba(255, 255, 255, 0.55)",
    accent: "#60C26A",
    accentSoft: "rgba(96, 194, 106, 0.16)",
    accentHot: "#7AD285",
    line: "rgba(255, 255, 255, 0.12)",
    lineStrong: "rgba(255, 255, 255, 0.18)",
    ctaBg: "#60C26A",
    ctaText: "#002859",
    newBadge: "#60C26A",
  },
  radii: {
    md: 10,
    lg: 14,
    xl: 20,
    "2xl": 28,
    pill: 999,
  },
  fonts: {
    display:
      '"Bricolage Grotesque", Inter, ui-sans-serif, system-ui, sans-serif',
    sans: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    mono: '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace',
  },
} as const;

export type Course = {
  id: string;
  title: string;
  level: string;
  track: string;
  duration: string;
  format: string;
  tagline: string;
  cta: string;
  url: string;
  isNew: boolean;
  /** Optional ElevenLabs script override (~12–14s spoken). */
  voiceover?: string;
};
