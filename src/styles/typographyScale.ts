import type { AspectFormat } from "../utils/format";
import type { TypographyScaleProfile } from "./artDirection.types";

/**
 * Escalas tipográficas modulares por linguagem de direção de arte.
 * Define contraste óptico, tracking, entrelinha e relação sans/serif.
 */
export const TYPOGRAPHY_SCALES: Record<string, TypographyScaleProfile> = {
  editorial: {
    id: "editorial",
    label: "Editorial High-Contrast",
    modularRatio: 1.333,
    useSerifHighlight: true,
    headlineWeight: 500,
    headlineTracking: "-0.028em",
    headlineLineHeight: 1.02,
    eyebrowTracking: "0.28em",
    bodyLineHeight: 1.5,
    heroScaleFactor: 0.96,
    highlightScaleRatio: 1.18,
  },
  precision: {
    id: "precision",
    label: "Geometric Technical",
    modularRatio: 1.25,
    useSerifHighlight: false,
    headlineWeight: 700,
    headlineTracking: "-0.042em",
    headlineLineHeight: 0.95,
    eyebrowTracking: "0.18em",
    bodyLineHeight: 1.38,
    heroScaleFactor: 1.0,
    highlightScaleRatio: 1.0,
  },
  sensory: {
    id: "sensory",
    label: "Bold Commercial Warm",
    modularRatio: 1.35,
    useSerifHighlight: true,
    headlineWeight: 700,
    headlineTracking: "-0.046em",
    headlineLineHeight: 0.92,
    eyebrowTracking: "0.20em",
    bodyLineHeight: 1.36,
    heroScaleFactor: 1.08,
    highlightScaleRatio: 1.12,
  },
  cinematic: {
    id: "cinematic",
    label: "Widescreen Drama",
    modularRatio: 1.333,
    useSerifHighlight: true,
    headlineWeight: 600,
    headlineTracking: "-0.032em",
    headlineLineHeight: 0.98,
    eyebrowTracking: "0.24em",
    bodyLineHeight: 1.44,
    heroScaleFactor: 1.02,
    highlightScaleRatio: 1.14,
  },
  minimalist: {
    id: "minimalist",
    label: "Swiss Neutral",
    modularRatio: 1.2,
    useSerifHighlight: false,
    headlineWeight: 500,
    headlineTracking: "-0.035em",
    headlineLineHeight: 1.04,
    eyebrowTracking: "0.22em",
    bodyLineHeight: 1.48,
    heroScaleFactor: 0.9,
    highlightScaleRatio: 1.0,
  },
  luxury: {
    id: "luxury",
    label: "Haute Couture",
    modularRatio: 1.414,
    useSerifHighlight: true,
    headlineWeight: 400,
    headlineTracking: "-0.02em",
    headlineLineHeight: 1.06,
    eyebrowTracking: "0.32em",
    bodyLineHeight: 1.56,
    heroScaleFactor: 0.94,
    highlightScaleRatio: 1.22,
  },
  kinetic: {
    id: "kinetic",
    label: "Poster Expressive",
    modularRatio: 1.414,
    useSerifHighlight: true,
    headlineWeight: 700,
    headlineTracking: "-0.052em",
    headlineLineHeight: 0.9,
    eyebrowTracking: "0.16em",
    bodyLineHeight: 1.32,
    heroScaleFactor: 1.12,
    highlightScaleRatio: 1.1,
  },
};

export interface ComputedTypeRamp {
  readonly hero: number;
  readonly headline: number;
  readonly subheadline: number;
  readonly body: number;
  readonly eyebrow: number;
  readonly micro: number;
}

/** Calcula rampa tipográfica proporcional para 16:9 ou 9:16 com base na escala escolhida. */
export const computeTypeRamp = (
  scale: TypographyScaleProfile,
  format: AspectFormat,
): ComputedTypeRamp => {
  const isPortrait = format === "portrait";
  const baseBody = isPortrait ? 24 : 22;
  const heroAnchor = isPortrait ? 92 : 104;
  const headlineAnchor = isPortrait ? 66 : 76;
  const clamp = (val: number, min: number, max: number) =>
    Math.round(Math.min(max, Math.max(min, val)));

  return {
    hero: clamp(heroAnchor * scale.heroScaleFactor, 76, 128),
    headline: clamp(headlineAnchor * (0.94 + (scale.modularRatio - 1.2) * 0.65), 58, 92),
    subheadline: clamp(baseBody * (1.28 + (scale.modularRatio - 1.2) * 1.1), 28, 44),
    body: baseBody,
    eyebrow: isPortrait ? 17 : 15,
    micro: isPortrait ? 14 : 12,
  };
};
