import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";

// Load once at module init so every composition has brand typefaces.
loadBricolage("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});
loadInter("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});
loadJetBrains("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});
