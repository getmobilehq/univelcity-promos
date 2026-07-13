export const brand = {
  name: "Univelcity",
  formula: "A = V / T",
  siteUrl: "univelcity.netlify.app",
  siteLabel: "univelcity.netlify.app",
  colors: {
    bg: "#07070A",
    bgElevated: "#111118",
    surface: "#18181F",
    text: "#FAFAFA",
    textMuted: "rgba(250, 250, 250, 0.62)",
    accent: "#7C5CFF",
    accentSoft: "rgba(124, 92, 255, 0.18)",
    accentHot: "#A78BFA",
    line: "rgba(255, 255, 255, 0.1)",
    newBadge: "#22C55E",
  },
  fonts: {
    sans: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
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
};
