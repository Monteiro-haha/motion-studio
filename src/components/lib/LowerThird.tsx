import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { computeSpringEnvelope, lineGrowTransform } from "../../engine";
import { RADII, STUDIO_FONTS, STUDIO_THEMES, VISUAL_HIERARCHY } from "../../styles/designSystem";

export interface LowerThirdProps {
  title: string;
  subtitle: string;
  tag?: string;
  delay?: number;
  exitStart?: number;
  position?: "bottom-left" | "bottom-right" | "top-left";
  accentColor?: string;
  backgroundColor?: string;
  textColor?: string;
  secondaryColor?: string;
  scale?: number;
  style?: CSSProperties;
}

export const LowerThird: React.FC<LowerThirdProps> = ({
  title,
  subtitle,
  tag,
  delay = 14,
  exitStart = 120,
  position = "bottom-left",
  accentColor = STUDIO_THEMES.obsidian.accent,
  backgroundColor = "rgba(16, 20, 26, 0.88)",
  textColor = STUDIO_THEMES.obsidian.textPrimary,
  secondaryColor = STUDIO_THEMES.obsidian.textSecondary,
  scale = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const env = computeSpringEnvelope(frame, fps, {
    enterDelay: delay,
    exitStart,
    exitDuration: 14,
    preset: "weighted",
  });

  const translateX = interpolate(env.enter, [0, 1], [-36, 0]) - interpolate(env.exit, [0, 1], [0, 28]);
  const isRight = position === "bottom-right";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "stretch",
        borderRadius: RADII.md,
        backgroundColor,
        border: `1px solid ${STUDIO_THEMES.obsidian.borderStrong}`,
        boxShadow: "0 20px 54px rgba(0, 0, 0, 0.42)",
        overflow: "hidden",
        backdropFilter: "blur(12px)",
        opacity: env.value,
        transform: `translate3d(${isRight ? -translateX : translateX}px, 0, 0) scale(${scale})`,
        transformOrigin: isRight ? "right center" : "left center",
        ...style,
      }}
    >
      <div
        style={{
          width: 5,
          backgroundColor: accentColor,
          ...lineGrowTransform(env.enter * (1 - env.exit), "y", "top"),
        }}
      />
      <div
        style={{
          padding: "14px 22px",
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        {tag ? (
          <span
            style={{
              ...VISUAL_HIERARCHY.eyebrow,
              fontSize: 12,
              color: accentColor,
              letterSpacing: "0.18em",
            }}
          >
            {tag}
          </span>
        ) : null}
        <span
          style={{
            fontFamily: STUDIO_FONTS.display,
            fontSize: 22,
            fontWeight: 700,
            color: textColor,
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontFamily: STUDIO_FONTS.mono,
            fontSize: 14,
            color: secondaryColor,
            letterSpacing: "0.04em",
          }}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
};
