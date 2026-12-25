import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { computeEnvelope, type MotionEasingName } from "../../engine";

export type MaskRevealVariant =
  | "baseline-up"
  | "sliding-bar"
  | "iris-circle"
  | "editorial-window";

export interface MaskRevealProps {
  children: React.ReactNode;
  variant?: MaskRevealVariant;
  delay?: number;
  durationInFrames?: number;
  exitStart?: number;
  exitDuration?: number;
  easing?: MotionEasingName;
  /** Contra-movimento interno: a máscara abre enquanto o conteúdo desliza no sentido oposto. */
  counterMotionPx?: number;
  accentColor?: string;
  style?: CSSProperties;
}

export const MaskReveal: React.FC<MaskRevealProps> = ({
  children,
  variant = "editorial-window",
  delay = 0,
  durationInFrames = 24,
  exitStart,
  exitDuration = 16,
  easing = "outExpo",
  counterMotionPx = 28,
  accentColor = "#FF4D2E",
  style,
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

  const vis = env.visibility;
  let clipPath: string;
  let innerTransform = "translate3d(0, 0, 0)";

  switch (variant) {
    case "iris-circle": {
      const radius = interpolate(vis, [0, 1], [0, 82]);
      clipPath = `circle(${radius.toFixed(2)}% at 50% 50%)`;
      const scale = interpolate(env.enter, [0, 1], [1.08, 1]);
      innerTransform = `scale(${scale.toFixed(4)})`;
      break;
    }
    case "sliding-bar": {
      const rightInset = interpolate(vis, [0, 1], [100, 0]);
      clipPath = `inset(0% ${rightInset.toFixed(2)}% 0% 0%)`;
      const dx = interpolate(env.enter, [0, 1], [-counterMotionPx, 0]);
      innerTransform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
      break;
    }
    case "editorial-window": {
      const inset = interpolate(vis, [0, 1], [50, 0]);
      clipPath = `inset(${(inset * 0.25).toFixed(2)}% ${inset.toFixed(2)}% ${(inset * 0.25).toFixed(2)}% ${inset.toFixed(2)}%)`;
      const scale = interpolate(env.enter, [0, 1], [1.09, 1]);
      innerTransform = `scale(${scale.toFixed(4)})`;
      break;
    }
    case "baseline-up":
    default: {
      const topInset = interpolate(vis, [0, 1], [100, 0]);
      clipPath = `inset(${topInset.toFixed(2)}% 0% 0% 0%)`;
      const dy = interpolate(env.enter, [0, 1], [counterMotionPx, 0]);
      innerTransform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
      break;
    }
  }

  const barLeftPct = interpolate(env.enter, [0, 1], [0, 100]);
  const showBar = variant === "sliding-bar" && env.enter > 0.02 && env.enter < 0.98;

  return (
    <div style={{ position: "relative", overflow: "hidden", ...style }}>
      <div
        style={{
          clipPath,
          transform: innerTransform,
          transformOrigin: "center center",
          willChange: "clip-path, transform",
        }}
      >
        {children}
      </div>
      {showBar ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${barLeftPct.toFixed(2)}%`,
            width: 5,
            backgroundColor: accentColor,
            transform: "translateX(-100%)",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </div>
  );
};
