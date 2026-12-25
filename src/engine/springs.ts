import { type SpringConfig, spring } from "remotion";

export const MOTION_SPRINGS = {
  /** Preciso e firme para títulos, cards e CTAs. */
  snappy: {
    damping: 22,
    stiffness: 190,
    mass: 0.75,
  },
  /** Denso e elegante para blocos principais e dispositivos de produto. */
  weighted: {
    damping: 28,
    stiffness: 118,
    mass: 1.05,
  },
  /** Tátil e ágil para ícones, badges e marcadores. */
  tactile: {
    damping: 16,
    stiffness: 220,
    mass: 0.68,
  },
  /** Elástico controlado para destaques sutis. */
  elasticSoft: {
    damping: 12,
    stiffness: 170,
    mass: 0.8,
  },
  /** Sem rebote, ideal para máscaras e barras geométricas. */
  criticallyDamped: {
    damping: 30,
    stiffness: 200,
    mass: 0.9,
  },
} as const satisfies Record<string, Partial<SpringConfig>>;

export type MotionSpringPreset = keyof typeof MOTION_SPRINGS;

export interface SpringOptions {
  delay?: number;
  preset?: MotionSpringPreset;
  config?: Partial<SpringConfig>;
  durationInFrames?: number;
  overshootClamping?: boolean;
}

export const computeSpring = (
  frame: number,
  fps: number,
  options: SpringOptions = {},
): number => {
  const {
    delay = 0,
    preset = "snappy",
    config,
    durationInFrames,
    overshootClamping,
  } = options;

  const localFrame = frame - delay;
  if (localFrame <= 0) {
    return 0;
  }

  return spring({
    frame: localFrame,
    fps,
    config: {
      ...MOTION_SPRINGS[preset],
      ...config,
      ...(overshootClamping !== undefined ? { overshootClamping } : {}),
    },
    ...(durationInFrames !== undefined ? { durationInFrames } : {}),
  });
};

/** Calcula spring com entrada e saída (útil para elementos com permanência finita). */
export const computeSpringEnvelope = (
  frame: number,
  fps: number,
  options: {
    enterDelay?: number;
    exitStart: number;
    exitDuration?: number;
    preset?: MotionSpringPreset;
    config?: Partial<SpringConfig>;
  },
): {
  enter: number;
  exit: number;
  value: number;
} => {
  const {
    enterDelay = 0,
    exitStart,
    exitDuration = 16,
    preset = "snappy",
    config,
  } = options;

  const enter = computeSpring(frame, fps, { delay: enterDelay, preset, config });
  const exit =
    frame <= exitStart
      ? 0
      : Math.min(
          1,
          computeSpring(frame, fps, {
            delay: exitStart,
            preset: "criticallyDamped",
            durationInFrames: exitDuration,
            overshootClamping: true,
          }),
        );

  return {
    enter,
    exit,
    value: Math.max(0, Math.min(1, enter * (1 - exit))),
  };
};
