import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

export type WhipPanProps = {
  direction?: "left" | "right";
  accentColor?: string;
};

/**
 * Whip-pan cinematográfico leve (CPU-safe): deslocamento rápido com
 * esticamento horizontal sutil simulando motion blur direcional sem blur caro.
 */
const WhipPanView: React.FC<TransitionPresentationComponentProps<WhipPanProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const isLeft = (passedProps.direction ?? "left") === "left";
  const isEntering = presentationDirection === "entering";
  const p = presentationProgress;

  // Pico de velocidade no meio da transição (50%).
  const speedPeak = Math.sin(p * Math.PI);
  const scaleX = 1 + speedPeak * 0.085;
  const skewX = (isLeft ? -1 : 1) * speedPeak * 4.5;
  const sign = isLeft ? 1 : -1;

  const translateXPct = isEntering
    ? interpolate(p, [0, 1], [100 * sign, 0])
    : interpolate(p, [0, 1], [0, -100 * sign]);

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${translateXPct.toFixed(2)}%, 0, 0) scaleX(${scaleX.toFixed(4)}) skewX(${skewX.toFixed(2)}deg)`,
        transformOrigin: "center center",
      }}
    >
      {children}
      {speedPeak > 0.08 ? (
        <AbsoluteFill
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${passedProps.accentColor ?? "#FF4D2E"} 50%, transparent 100%)`,
            opacity: speedPeak * 0.14,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const whipPan = (
  props: WhipPanProps = {},
): TransitionPresentation<WhipPanProps> => ({
  component: WhipPanView,
  props,
});
