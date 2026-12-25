import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { computeSpring, rangeProgress } from "../../engine";
import { RADII, STUDIO_FONTS, STUDIO_THEMES, VISUAL_HIERARCHY } from "../../styles/designSystem";
import { LightSweep } from "./LightSweep";

export interface CallToActionProps {
  buttonLabel: string;
  helperText?: string;
  urlText?: string;
  delay?: number;
  accentColor?: string;
  textColor?: string;
  align?: "left" | "center";
  scale?: number;
  style?: CSSProperties;
}

export const CallToAction: React.FC<CallToActionProps> = ({
  buttonLabel,
  helperText,
  urlText,
  delay = 22,
  accentColor = STUDIO_THEMES.obsidian.accent,
  textColor = STUDIO_THEMES.obsidian.textPrimary,
  align = "center",
  scale = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = computeSpring(frame, fps, { delay, preset: "tactile" });
  const arrowDrift = Math.sin(Math.max(0, frame - delay) * 0.22) * 4;
  const metaEnter = rangeProgress(frame, delay + 10, delay + 26, "outExpo");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        gap: 18,
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          gap: 16,
          padding: `${Math.round(18 * scale)}px ${Math.round(34 * scale)}px`,
          borderRadius: RADII.pill,
          backgroundColor: accentColor,
          color: "#FFFFFF",
          fontFamily: STUDIO_FONTS.display,
          fontSize: Math.round(24 * scale),
          fontWeight: 700,
          letterSpacing: "-0.015em",
          boxShadow: `0 16px 38px color-mix(in srgb, ${accentColor} 26%, transparent)`,
          overflow: "hidden",
          opacity: enter,
          transform: `translate3d(0, ${interpolate(enter, [0, 1], [20, 0])}px, 0) scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
        }}
      >
        <span>{buttonLabel}</span>
        <span
          style={{
            display: "inline-block",
            transform: `translate3d(${arrowDrift.toFixed(2)}px, 0, 0)`,
            fontSize: Math.round(22 * scale),
            lineHeight: 1,
          }}
        >
          →
        </span>
        <LightSweep
          startFrame={delay + 14}
          durationInFrames={28}
          repeatEvery={68}
          intensity={0.34}
          color="#FFFFFF"
        />
      </div>

      {urlText || helperText ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: align === "center" ? "center" : "flex-start",
            gap: 6,
            opacity: metaEnter,
            transform: `translate3d(0, ${interpolate(metaEnter, [0, 1], [10, 0])}px, 0)`,
          }}
        >
          {urlText ? (
            <span
              style={{
                fontFamily: STUDIO_FONTS.mono,
                fontSize: Math.round(19 * scale),
                color: textColor,
                letterSpacing: "0.06em",
              }}
            >
              {urlText}
            </span>
          ) : null}
          {helperText ? (
            <span
              style={{
                ...VISUAL_HIERARCHY.eyebrow,
                fontSize: Math.round(13 * scale),
                color: STUDIO_THEMES.obsidian.textMuted,
              }}
            >
              {helperText}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
