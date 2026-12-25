import { Easing, interpolate, spring } from "remotion";

export const EASINGS = {
  /** Entrada editorial limpa, desaceleração forte sem overshoot. */
  outExpo: Easing.bezier(0.16, 1, 0.3, 1),
  /** Movimento cinematográfico equilibrado para transições de bloco. */
  inOutCubic: Easing.bezier(0.65, 0, 0.35, 1),
  /** Saída ágil e firme para elementos secundários. */
  inQuart: Easing.bezier(0.5, 0, 0.75, 0),
  /** Curva suave para câmera e profundidade. */
  outQuint: Easing.bezier(0.22, 1, 0.36, 1),
} as const;

export const SPRING_PRESETS = {
  /** Preciso e firme para títulos, badges e métricas. */
  snappy: {
    damping: 20,
    stiffness: 180,
    mass: 0.75,
  },
  /** Suave e pesado para painéis e layouts principais. */
  weighted: {
    damping: 26,
    stiffness: 120,
    mass: 1.0,
  },
  /** Levemente orgânico para ícones, marcas e selos. */
  tactile: {
    damping: 16,
    stiffness: 200,
    mass: 0.7,
  },
} as const;

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const progressBetween = (
  frame: number,
  start: number,
  end: number,
  easing: (t: number) => number = EASINGS.outExpo,
): number => {
  if (end <= start) {
    return frame >= end ? 1 : 0;
  }

  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

export const springAt = (
  frame: number,
  fps: number,
  delay = 0,
  preset: keyof typeof SPRING_PRESETS = "snappy",
): number => {
  const localFrame = Math.max(0, frame - delay);
  return spring({
    frame: localFrame,
    fps,
    config: SPRING_PRESETS[preset],
  });
};

export const staggerDelay = (
  index: number,
  stepFrames = 4,
  baseDelay = 0,
): number => baseDelay + index * stepFrames;
