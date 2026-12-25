import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { type AspectFormat, FORMAT_PRESETS, getAspectFormat } from "../utils/format";

export const studioDisplayFont = loadSpaceGrotesk("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const studioSerifFont = loadInstrumentSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

export const studioMonoFont = loadJetBrainsMono("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});

/** Paleta editorial e tokens de cor suportando múltiplos temas de direção de arte. */
export interface StudioPalette {
  readonly bg: string;
  readonly bgDeep: string;
  readonly surface: string;
  readonly surfaceGlass: string;
  readonly surfaceElevated: string;
  readonly border: string;
  readonly borderStrong: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly accent: string;
  readonly accentHover: string;
  readonly accentSoft: string;
  readonly highlight: string;
  readonly highlightSoft: string;
  readonly tech: string;
  readonly gridLine: string;
}

export const STUDIO_THEMES = {
  obsidian: {
    bg: "#080A0D",
    bgDeep: "#040507",
    surface: "#10141A",
    surfaceGlass: "rgba(16, 20, 26, 0.78)",
    surfaceElevated: "#171C25",
    border: "rgba(244, 245, 242, 0.10)",
    borderStrong: "rgba(244, 245, 242, 0.22)",
    textPrimary: "#F4F5F2",
    textSecondary: "#9AA3B0",
    textMuted: "#68717F",
    accent: "#FF4D2E",
    accentHover: "#FF6B4F",
    accentSoft: "rgba(255, 77, 46, 0.16)",
    highlight: "#D9C7A3",
    highlightSoft: "rgba(217, 199, 163, 0.16)",
    tech: "#38BDF8",
    gridLine: "rgba(244, 245, 242, 0.042)",
  },
  graphiteWarm: {
    bg: "#0F0E0D",
    bgDeep: "#080706",
    surface: "#191715",
    surfaceGlass: "rgba(25, 23, 21, 0.82)",
    surfaceElevated: "#23201C",
    border: "rgba(245, 239, 228, 0.11)",
    borderStrong: "rgba(245, 239, 228, 0.24)",
    textPrimary: "#F5EFE4",
    textSecondary: "#B0A79A",
    textMuted: "#756E64",
    accent: "#E85D3F",
    accentHover: "#F2775C",
    accentSoft: "rgba(232, 93, 63, 0.18)",
    highlight: "#E6C792",
    highlightSoft: "rgba(230, 199, 146, 0.18)",
    tech: "#7DD3FC",
    gridLine: "rgba(245, 239, 228, 0.04)",
  },
} as const satisfies Record<string, StudioPalette>;

export type StudioThemeName = keyof typeof STUDIO_THEMES;

export const STUDIO_FONTS = {
  display: studioDisplayFont.fontFamily,
  serif: studioSerifFont.fontFamily,
  mono: studioMonoFont.fontFamily,
} as const;

export const TYPE_SCALE = {
  landscape: {
    hero: 122,
    display: 92,
    headline: 68,
    subheadline: 38,
    body: 24,
    label: 18,
    micro: 14,
  },
  portrait: {
    hero: 108,
    display: 82,
    headline: 62,
    subheadline: 34,
    body: 26,
    label: 20,
    micro: 15,
  },
} as const;

export const SPACING = {
  xs: 8,
  sm: 14,
  md: 22,
  lg: 34,
  xl: 52,
  xxl: 76,
  xxxl: 108,
} as const;

export const RADII = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 14,
  lg: 22,
  xl: 30,
  pill: 999,
} as const;

export const SHADOWS = {
  soft: "0 18px 48px rgba(0, 0, 0, 0.34)",
  deep: "0 34px 90px rgba(0, 0, 0, 0.52)",
  glow: (color: string, alpha = 0.35) => `0 0 36px color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`,
} as const;

export const Z_INDEX = {
  background: 0,
  ambient: 10,
  content: 20,
  overlay: 30,
  hud: 40,
  transition: 50,
} as const;

export const PROPORTIONS = {
  golden: 1.618,
  editorialSplitLandscape: "54% 46%",
  cardAspect: "4 / 3",
} as const;

export interface LayoutMetrics {
  readonly format: AspectFormat;
  readonly isPortrait: boolean;
  readonly width: number;
  readonly height: number;
  readonly safeArea: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly innerWidth: number;
  readonly innerHeight: number;
  readonly type: (typeof TYPE_SCALE)[AspectFormat];
  readonly contentGap: number;
}

/** Calcula tokens responsivos de layout e margens seguras para 16:9 e 9:16. */
export const getLayoutMetrics = (width: number, height: number): LayoutMetrics => {
  const format = getAspectFormat(width, height);
  const preset = FORMAT_PRESETS[format];
  const isPortrait = format === "portrait";

  return {
    format,
    isPortrait,
    width,
    height,
    safeArea: preset.safeArea,
    innerWidth: width - preset.safeArea.left - preset.safeArea.right,
    innerHeight: height - preset.safeArea.top - preset.safeArea.bottom,
    type: TYPE_SCALE[format],
    contentGap: isPortrait ? 44 : 60,
  };
};

export const VISUAL_HIERARCHY = {
  eyebrow: {
    fontFamily: STUDIO_FONTS.mono,
    letterSpacing: "0.2em",
    textTransform: "uppercase" as const,
    fontWeight: 500,
  },
  display: {
    fontFamily: STUDIO_FONTS.display,
    letterSpacing: "-0.04em",
    lineHeight: 0.94,
    fontWeight: 700,
  },
  serifAccent: {
    fontFamily: STUDIO_FONTS.serif,
    fontStyle: "italic" as const,
    fontWeight: 400,
    letterSpacing: "-0.01em",
  },
  body: {
    fontFamily: STUDIO_FONTS.display,
    lineHeight: 1.4,
    fontWeight: 400,
  },
  meta: {
    fontFamily: STUDIO_FONTS.mono,
    letterSpacing: "0.12em",
    textTransform: "uppercase" as const,
    fontVariantNumeric: "tabular-nums" as const,
  },
} as const;
