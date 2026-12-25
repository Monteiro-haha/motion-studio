import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

export type ZoomThroughProps = {
  accentColor?: string;
};

/**
 * Zoom-through conectando saída acelerada com a chegada da próxima cena.
 */
const ZoomThroughView: React.FC<TransitionPresentationComponentProps<ZoomThroughProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const isEntering = presentationDirection === "entering";
  const p = presentationProgress;

  const scale = isEntering
    ? interpolate(p, [0, 1], [0.84, 1.0])
    : interpolate(p, [0, 1], [1.0, 1.24]);
  const opacity = isEntering
    ? interpolate(p, [0, 0.25, 1], [0, 1, 1])
    : interpolate(p, [0, 0.72, 1], [1, 0.2, 0]);

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale.toFixed(4)})`,
        opacity: Math.max(0, Math.min(1, opacity)),
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const zoomThrough = (
  props: ZoomThroughProps = {},
): TransitionPresentation<ZoomThroughProps> => ({
  component: ZoomThroughView,
  props,
});
