import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

export type DirectionalWipeProps = {
  direction?: "left" | "right" | "up" | "down";
  accentColor?: string;
  edgeWidthPx?: number;
};

const DirectionalWipeView: React.FC<
  TransitionPresentationComponentProps<DirectionalWipeProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const direction = passedProps.direction ?? "right";
  const accentColor = passedProps.accentColor ?? "#FF4D2E";
  const edgeWidth = passedProps.edgeWidthPx ?? 6;
  const isEntering = presentationDirection === "entering";

  const p = presentationProgress;
  let clipPath: string | undefined;
  let transform = "translate3d(0, 0, 0)";
  let edgeStyle: React.CSSProperties = {};

  if (isEntering) {
    const inv = (1 - p) * 100;
    switch (direction) {
      case "left":
        clipPath = `inset(0% 0% 0% ${inv.toFixed(2)}%)`;
        transform = `translate3d(${interpolate(p, [0, 1], [32, 0]).toFixed(2)}px, 0, 0)`;
        edgeStyle = { top: 0, bottom: 0, left: `${inv.toFixed(2)}%`, width: edgeWidth };
        break;
      case "up":
        clipPath = `inset(${inv.toFixed(2)}% 0% 0% 0%)`;
        transform = `translate3d(0, ${interpolate(p, [0, 1], [32, 0]).toFixed(2)}px, 0)`;
        edgeStyle = { left: 0, right: 0, top: `${inv.toFixed(2)}%`, height: edgeWidth };
        break;
      case "down":
        clipPath = `inset(0% 0% ${inv.toFixed(2)}% 0%)`;
        transform = `translate3d(0, ${interpolate(p, [0, 1], [-32, 0]).toFixed(2)}px, 0)`;
        edgeStyle = { left: 0, right: 0, bottom: `${inv.toFixed(2)}%`, height: edgeWidth };
        break;
      case "right":
      default:
        clipPath = `inset(0% ${inv.toFixed(2)}% 0% 0%)`;
        transform = `translate3d(${interpolate(p, [0, 1], [-32, 0]).toFixed(2)}px, 0, 0)`;
        edgeStyle = { top: 0, bottom: 0, right: `${inv.toFixed(2)}%`, width: edgeWidth };
        break;
    }
  } else {
    const shift = interpolate(p, [0, 1], [0, 28]);
    transform =
      direction === "left"
        ? `translate3d(-${shift.toFixed(2)}px, 0, 0)`
        : direction === "right"
          ? `translate3d(${shift.toFixed(2)}px, 0, 0)`
          : direction === "up"
            ? `translate3d(0, -${shift.toFixed(2)}px, 0)`
            : `translate3d(0, ${shift.toFixed(2)}px, 0)`;
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, transform }}>
        {children}
      </AbsoluteFill>
      {isEntering ? (
        <div
          style={{
            position: "absolute",
            backgroundColor: accentColor,
            opacity: interpolate(p, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
            pointerEvents: "none",
            ...edgeStyle,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const directionalWipe = (
  props: DirectionalWipeProps = {},
): TransitionPresentation<DirectionalWipeProps> => ({
  component: DirectionalWipeView,
  props,
});
