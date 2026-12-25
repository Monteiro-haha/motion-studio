import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { type MotionEasingName, rangeProgress } from "../../engine";
import { STUDIO_FONTS, STUDIO_THEMES, VISUAL_HIERARCHY } from "../../styles/designSystem";

export interface AnimatedCounterProps {
  value: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label?: string;
  delay?: number;
  durationInFrames?: number;
  easing?: MotionEasingName;
  fontSize?: number;
  color?: string;
  labelColor?: string;
  accentColor?: string;
  align?: "left" | "center" | "right";
  style?: CSSProperties;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  from = 0,
  prefix = "",
  suffix = "",
  decimals = 0,
  label,
  delay = 0,
  durationInFrames = 36,
  easing = "counter",
  fontSize = 56,
  color = STUDIO_THEMES.obsidian.textPrimary,
  labelColor = STUDIO_THEMES.obsidian.textMuted,
  accentColor = STUDIO_THEMES.obsidian.accent,
  align = "left",
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = rangeProgress(frame, delay, delay + durationInFrames, easing);
  const current = interpolate(progress, [0, 1], [from, value]);
  const formatted = current.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  const enterOpacity = rangeProgress(frame, delay, delay + 12, "outExpo");
  const enterY = interpolate(enterOpacity, [0, 1], [14, 0]);
  const alignItems =
    align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems,
        gap: 6,
        opacity: enterOpacity,
        transform: `translate3d(0, ${enterY}px, 0)`,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: STUDIO_FONTS.display,
          fontSize,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
          color,
        }}
      >
        {prefix ? <span style={{ color: accentColor }}>{prefix}</span> : null}
        {formatted}
        {suffix ? (
          <span
            style={{
              color: accentColor,
              fontSize: fontSize * 0.72,
              marginLeft: 2,
            }}
          >
            {suffix}
          </span>
        ) : null}
      </div>
      {label ? (
        <div
          style={{
            ...VISUAL_HIERARCHY.eyebrow,
            fontSize: Math.max(12, Math.round(fontSize * 0.24)),
            color: labelColor,
            letterSpacing: "0.14em",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
