import type { CSSProperties } from "react";
import { useCurrentFrame } from "remotion";
import {
  computeEnvelope,
  getMaskSlideStyle,
  type MotionEasingName,
  type RevealMode,
} from "../../engine";

export interface TextRevealProps {
  children: React.ReactNode;
  delay?: number;
  durationInFrames?: number;
  exitStart?: number;
  exitDuration?: number;
  direction?: RevealMode;
  distancePct?: number;
  easing?: MotionEasingName;
  style?: CSSProperties;
  containerStyle?: CSSProperties;
}

export const TextReveal: React.FC<TextRevealProps> = ({
  children,
  delay = 0,
  durationInFrames = 22,
  exitStart,
  exitDuration = 14,
  direction = "up",
  distancePct = 104,
  easing = "outExpo",
  style,
  containerStyle,
}) => {
  const frame = useCurrentFrame();
  const env = computeEnvelope(frame, {
    enterStart: delay,
    enterDuration: durationInFrames,
    exitStart,
    exitDuration,
    enterEasing: easing,
    exitEasing: "inQuart",
  });

  const mask = getMaskSlideStyle(env.enter, env.exit, direction, distancePct);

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
          ...mask,
          willChange: "transform, clip-path, opacity",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};
