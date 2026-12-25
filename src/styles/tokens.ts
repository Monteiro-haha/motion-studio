import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";

export const displayFont = loadSpaceGrotesk("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

export const monoFont = loadJetBrainsMono("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});

export const COLORS = {
  bg: "#090B0E",
  bgElevated: "#11151B",
  bgPanel: "rgba(18, 22, 29, 0.86)",
  border: "rgba(255, 255, 255, 0.10)",
  borderStrong: "rgba(255, 255, 255, 0.22)",
  textPrimary: "#F4F6F9",
  textSecondary: "#9AA3B2",
  textMuted: "#687282",
  accent: "#FF4D2E",
  accentSoft: "rgba(255, 77, 46, 0.16)",
  accentCyan: "#38BDF8",
  gridLine: "rgba(255, 255, 255, 0.045)",
} as const;

export const FONTS = {
  display: displayFont.fontFamily,
  mono: monoFont.fontFamily,
} as const;

export const RADII = {
  sm: 8,
  md: 16,
  lg: 24,
  pill: 999,
} as const;
