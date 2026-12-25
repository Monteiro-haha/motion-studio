import { linearTiming, springTiming } from "@remotion/transitions";
import { MOTION_EASINGS } from "./easings";

export type StudioTransitionKind =
  | "shutter"
  | "diagonal"
  | "iris"
  | "slide-left"
  | "slide-up"
  | "fade"
  | "wipe-right"
  | "whip-pan"
  | "zoom-through"
  | "match-cut";

export interface StudioTransitionConfig {
  kind: StudioTransitionKind;
  durationInFrames: number;
  accentColor?: string;
}

export const DEFAULT_TRANSITION_FRAMES = 18;

export const createLinearTiming = (durationInFrames = DEFAULT_TRANSITION_FRAMES) =>
  linearTiming({
    durationInFrames,
    easing: MOTION_EASINGS.inOutCubic,
  });

export const createSpringTiming = (durationInFrames = DEFAULT_TRANSITION_FRAMES) =>
  springTiming({
    durationInFrames,
    config: {
      damping: 26,
      stiffness: 180,
      mass: 0.9,
    },
  });

/** Calcula duração total exata de uma TransitionSeries dados os blocos e sobreposições. */
export const computeSeriesDuration = (
  sceneDurations: readonly number[],
  transitionDurations: readonly number[],
): number => {
  const totalScenes = sceneDurations.reduce((sum, value) => sum + value, 0);
  const totalOverlap = transitionDurations.reduce((sum, value) => sum + value, 0);
  return Math.max(1, totalScenes - totalOverlap);
};
