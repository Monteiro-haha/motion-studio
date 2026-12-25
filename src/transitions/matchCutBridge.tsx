import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

export type MatchCutBridgeProps = {
  accentColor?: string;
  bridgeMode?: "guide-line" | "frame-band";
};

/**
 * Match-cut bridge: cria continuidade visual com uma linha guia / faixa de cor
 * compartilhada que cruza exatamente o corte entre cenas adjacentes.
 */
const MatchCutBridgeView: React.FC<
  TransitionPresentationComponentProps<MatchCutBridgeProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const accentColor = passedProps.accentColor ?? "#D4B483";
  const bridgeMode = passedProps.bridgeMode ?? "guide-line";
  const isEntering = presentationDirection === "entering";
  const p = presentationProgress;

  const opacity = isEntering
    ? interpolate(p, [0, 0.35, 0.7, 1], [0, 0.15, 1, 1])
    : interpolate(p, [0, 0.35, 0.7, 1], [1, 1, 0.15, 0]);

  const bridgeScale = interpolate(p, [0, 0.5, 1], [0, 1, 0]);
  const bridgeY = interpolate(p, [0, 1], [48, 52]);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: Math.max(0, Math.min(1, opacity)),
          transform: isEntering
            ? `translate3d(0, ${interpolate(p, [0, 1], [16, 0]).toFixed(2)}px, 0)`
            : `translate3d(0, ${interpolate(p, [0, 1], [0, -16]).toFixed(2)}px, 0)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {isEntering ? (
        bridgeMode === "frame-band" ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${bridgeY.toFixed(2)}%`,
              height: 4,
              backgroundColor: accentColor,
              transform: `scaleX(${bridgeScale.toFixed(4)})`,
              transformOrigin: "center center",
              pointerEvents: "none",
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              top: "12%",
              bottom: "12%",
              left: "50%",
              width: 2,
              backgroundColor: accentColor,
              transform: `translateX(-1px) scaleY(${bridgeScale.toFixed(4)})`,
              transformOrigin: "center center",
              pointerEvents: "none",
            }}
          />
        )
      ) : null}
    </AbsoluteFill>
  );
};

export const matchCutBridge = (
  props: MatchCutBridgeProps = {},
): TransitionPresentation<MatchCutBridgeProps> => ({
  component: MatchCutBridgeView,
  props,
});
