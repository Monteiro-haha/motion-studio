import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { EASINGS, progressBetween } from "../utils/motion";

interface RevealTextProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  exitStart?: number;
  exitDuration?: number;
  distance?: number;
  style?: CSSProperties;
  containerStyle?: CSSProperties;
}

export const RevealText: React.FC<RevealTextProps> = ({
  children,
  delay = 0,
  duration = 22,
  exitStart,
  exitDuration = 16,
  distance = 112,
  style,
  containerStyle,
}) => {
  const frame = useCurrentFrame();
  const enter = progressBetween(frame, delay, delay + duration, EASINGS.outExpo);
  const exit =
    exitStart !== undefined
      ? progressBetween(frame, exitStart, exitStart + exitDuration, EASINGS.inQuart)
      : 0;

  const translateY =
    interpolate(enter, [0, 1], [distance, 0]) -
    interpolate(exit, [0, 1], [0, distance * 0.85]);
  const rotate = interpolate(enter, [0, 1], [2.4, 0]);
  const opacity = interpolate(enter, [0, 0.25, 1], [0, 1, 1]) * (1 - exit);

  return (
    <div
      style={{
        overflow: "hidden",
        paddingBottom: "0.08em",
        ...containerStyle,
      }}
    >
      <div
        style={{
          transform: `translate3d(0, ${translateY}%, 0) rotate(${rotate}deg)`,
          transformOrigin: "left bottom",
          opacity,
          willChange: "transform, opacity",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};
