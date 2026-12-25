import { noise2D } from "@remotion/noise";
import { interpolate } from "remotion";
import { type EasingFunction, type MotionEasingName, resolveEasing } from "./easings";

export type SlideDirection = "up" | "down" | "left" | "right" | "none";

export interface TransformState {
  x?: number;
  y?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotate?: number;
  skewX?: number;
}

export const buildTransform = ({
  x = 0,
  y = 0,
  scale,
  scaleX,
  scaleY,
  rotate = 0,
  skewX = 0,
}: TransformState): string => {
  const parts = [`translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`];
  if (scale !== undefined) {
    parts.push(`scale(${scale.toFixed(4)})`);
  } else {
    if (scaleX !== undefined) parts.push(`scaleX(${scaleX.toFixed(4)})`);
    if (scaleY !== undefined) parts.push(`scaleY(${scaleY.toFixed(4)})`);
  }
  if (rotate !== 0) parts.push(`rotate(${rotate.toFixed(3)}deg)`);
  if (skewX !== 0) parts.push(`skewX(${skewX.toFixed(3)}deg)`);
  return parts.join(" ");
};

export const slideOffset = (
  progress: number,
  direction: SlideDirection,
  distance = 48,
): { x: number; y: number } => {
  const remaining = 1 - progress;
  switch (direction) {
    case "up":
      return { x: 0, y: remaining * distance };
    case "down":
      return { x: 0, y: -remaining * distance };
    case "left":
      return { x: remaining * distance, y: 0 };
    case "right":
      return { x: -remaining * distance, y: 0 };
    case "none":
    default:
      return { x: 0, y: 0 };
  }
};

export const scaleBetween = (
  progress: number,
  from = 0.92,
  to = 1,
): number => interpolate(progress, [0, 1], [from, to]);

export const rotateBetween = (
  progress: number,
  fromDeg = -6,
  toDeg = 0,
): number => interpolate(progress, [0, 1], [fromDeg, toDeg]);

export const opacityFade = (
  enter: number,
  exit = 0,
  maxOpacity = 1,
): number => Math.max(0, Math.min(maxOpacity, enter * (1 - exit) * maxOpacity));

export const cameraDrift = (
  frame: number,
  durationInFrames: number,
  options: {
    scaleFrom?: number;
    scaleTo?: number;
    panX?: number;
    panY?: number;
    easing?: MotionEasingName | EasingFunction;
    microFloat?: number;
    seed?: string;
  } = {},
): string => {
  const {
    scaleFrom = 1.0,
    scaleTo = 1.035,
    panX = 0,
    panY = 0,
    easing = "outQuint",
    microFloat = 0,
    seed = "camera",
  } = options;

  const p = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing(easing),
  });

  const floatX = microFloat ? noise2D(`${seed}-x`, frame * 0.012, 0.2) * microFloat : 0;
  const floatY = microFloat ? noise2D(`${seed}-y`, 0.4, frame * 0.012) * microFloat : 0;

  return buildTransform({
    x: interpolate(p, [0, 1], [0, panX]) + floatX,
    y: interpolate(p, [0, 1], [0, panY]) + floatY,
    scale: interpolate(p, [0, 1], [scaleFrom, scaleTo]),
  });
};
