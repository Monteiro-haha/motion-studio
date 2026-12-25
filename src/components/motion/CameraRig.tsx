import { noise2D } from "@remotion/noise";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { type MotionEasingName, resolveEasing } from "../../engine";

export type CameraDirection = "push-in" | "pull-out" | "pan-left" | "pan-right";

export interface CameraRigState {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly rotateDeg: number;
  readonly progress: number;
}

const DEFAULT_CAMERA_STATE: CameraRigState = {
  x: 0,
  y: 0,
  scale: 1,
  rotateDeg: 0,
  progress: 0,
};

const CameraRigContext = createContext<CameraRigState>(DEFAULT_CAMERA_STATE);

export const useCameraRig = (): CameraRigState => useContext(CameraRigContext);

export interface CameraRigProps {
  direction?: CameraDirection;
  /** Intensidade do zoom contínuo (ex.: 0.045 = 4.5%). */
  zoomAmount?: number;
  /** Amplitude do pan lateral em pixels. */
  panAmountPx?: number;
  /** Leve rotação óptica (graus). */
  opticalTiltDeg?: number;
  /** Micro-flutuação contínua orgânica para a cena nunca ficar congelada. */
  microFloatPx?: number;
  easing?: MotionEasingName;
  seed?: string;
  children: React.ReactNode;
}

/**
 * Câmera virtual 2.5D determinística.
 * Mantém movimento contínuo sutil durante toda a cena e compartilha o estado
 * via React Context para camadas parallax no DepthStage.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  direction = "push-in",
  zoomAmount = 0.04,
  panAmountPx = 18,
  opticalTiltDeg = 0.25,
  microFloatPx = 2.4,
  easing = "outQuint",
  seed = "cam",
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing(easing),
  });

  const driftX = noise2D(`${seed}-dx`, frame * 0.011, 0.3) * microFloatPx;
  const driftY = noise2D(`${seed}-dy`, 0.7, frame * 0.011) * microFloatPx;

  let x = driftX;
  let y = driftY;
  let scale = 1;
  let rotateDeg = 0;

  switch (direction) {
    case "pull-out":
      scale = interpolate(progress, [0, 1], [1 + zoomAmount, 1.0]);
      rotateDeg = interpolate(progress, [0, 1], [opticalTiltDeg, 0]);
      break;
    case "pan-left":
      scale = 1 + zoomAmount * 0.6;
      x += interpolate(progress, [0, 1], [panAmountPx, -panAmountPx]);
      rotateDeg = interpolate(progress, [0, 1], [opticalTiltDeg * 0.5, -opticalTiltDeg * 0.5]);
      break;
    case "pan-right":
      scale = 1 + zoomAmount * 0.6;
      x += interpolate(progress, [0, 1], [-panAmountPx, panAmountPx]);
      rotateDeg = interpolate(progress, [0, 1], [-opticalTiltDeg * 0.5, opticalTiltDeg * 0.5]);
      break;
    case "push-in":
    default:
      scale = interpolate(progress, [0, 1], [1.0, 1 + zoomAmount]);
      rotateDeg = interpolate(progress, [0, 1], [-opticalTiltDeg * 0.6, opticalTiltDeg * 0.6]);
      break;
  }

  const state: CameraRigState = { x, y, scale, rotateDeg, progress };

  return (
    <CameraRigContext.Provider value={state}>
      <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
    </CameraRigContext.Provider>
  );
};
