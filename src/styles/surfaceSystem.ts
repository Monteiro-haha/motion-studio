import type { SurfaceProfile } from "./artDirection.types";
import type { StudioPalette } from "./designSystem";

/**
 * Perfis de superfície leves (CPU-friendly): gradientes direcionais,
 * vinheta óptica, grão SVG determinístico e intensidade de reflexo/partículas.
 */
export const SURFACE_PROFILES: Record<string, SurfaceProfile> = {
  editorial: {
    id: "editorial",
    label: "Matte Editorial Paper",
    gradientAngleDeg: 135,
    primaryLightOpacity: 0.12,
    rimLightOpacity: 0.08,
    vignetteStrength: 0.44,
    grainOpacity: 0.055,
    grainFrequency: 0.78,
    showGrid: false,
    gridOpacity: 0,
    sheenIntensity: 0.14,
    particleCount: 10,
  },
  precision: {
    id: "precision",
    label: "Anodized Technical Grid",
    gradientAngleDeg: 160,
    primaryLightOpacity: 0.18,
    rimLightOpacity: 0.14,
    vignetteStrength: 0.50,
    grainOpacity: 0.025,
    grainFrequency: 0.9,
    showGrid: true,
    gridOpacity: 0.9,
    sheenIntensity: 0.24,
    particleCount: 28,
  },
  sensory: {
    id: "sensory",
    label: "Warm Ember Glow",
    gradientAngleDeg: 122,
    primaryLightOpacity: 0.26,
    rimLightOpacity: 0.16,
    vignetteStrength: 0.58,
    grainOpacity: 0.048,
    grainFrequency: 0.72,
    showGrid: true,
    gridOpacity: 0.35,
    sheenIntensity: 0.26,
    particleCount: 30,
  },
  cinematic: {
    id: "cinematic",
    label: "Anamorphic Film Matte",
    gradientAngleDeg: 142,
    primaryLightOpacity: 0.18,
    rimLightOpacity: 0.11,
    vignetteStrength: 0.62,
    grainOpacity: 0.06,
    grainFrequency: 0.75,
    showGrid: true,
    gridOpacity: 0.28,
    sheenIntensity: 0.18,
    particleCount: 22,
  },
  minimalist: {
    id: "minimalist",
    label: "Pure Quiet Matte",
    gradientAngleDeg: 180,
    primaryLightOpacity: 0.06,
    rimLightOpacity: 0.04,
    vignetteStrength: 0.28,
    grainOpacity: 0.015,
    grainFrequency: 0.85,
    showGrid: false,
    gridOpacity: 0,
    sheenIntensity: 0.08,
    particleCount: 6,
  },
  luxury: {
    id: "luxury",
    label: "Velvet Champagne",
    gradientAngleDeg: 128,
    primaryLightOpacity: 0.16,
    rimLightOpacity: 0.12,
    vignetteStrength: 0.64,
    grainOpacity: 0.042,
    grainFrequency: 0.82,
    showGrid: false,
    gridOpacity: 0,
    sheenIntensity: 0.20,
    particleCount: 14,
  },
  kinetic: {
    id: "kinetic",
    label: "High-Contrast Stage",
    gradientAngleDeg: 148,
    primaryLightOpacity: 0.22,
    rimLightOpacity: 0.14,
    vignetteStrength: 0.52,
    grainOpacity: 0.032,
    grainFrequency: 0.85,
    showGrid: true,
    gridOpacity: 0.75,
    sheenIntensity: 0.28,
    particleCount: 26,
  },
};

/** Constrói o background CSS direcional leve a partir da paleta e do perfil de superfície. */
export const buildDirectionalBackdrop = (
  palette: StudioPalette,
  surface: SurfaceProfile,
): string => {
  const primaryPct = Math.round(surface.primaryLightOpacity * 100);
  const rimPct = Math.round(surface.rimLightOpacity * 100);
  return `
    linear-gradient(${surface.gradientAngleDeg}deg, color-mix(in srgb, ${palette.accent} ${primaryPct}%, ${palette.bg}) 0%, ${palette.bg} 48%, color-mix(in srgb, ${palette.highlight} ${rimPct}%, ${palette.bgDeep}) 100%)
  `;
};

/** Gera data URI SVG ultra-leve de granulação fílmica (determinístico via seed numérica). */
export const buildGrainSvgDataUri = (
  baseFrequency: number,
  seed = 7,
): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${baseFrequency.toFixed(2)}" numOctaves="2" seed="${Math.abs(Math.round(seed)) % 999}" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
