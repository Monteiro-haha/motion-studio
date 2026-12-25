import type { CSSProperties } from "react";
import { useCurrentFrame } from "remotion";
import { lineGrowTransform, rangeProgress } from "../../engine";
import { STUDIO_FONTS, STUDIO_THEMES, VISUAL_HIERARCHY } from "../../styles/designSystem";
import { KineticTypography } from "./KineticTypography";
import { TextReveal } from "./TextReveal";

export interface AnimatedHeadlineProps {
  eyebrow?: string;
  title: string;
  highlightWords?: readonly string[];
  subtitle?: string;
  delay?: number;
  exitStart?: number;
  titleSize?: number;
  subtitleSize?: number;
  eyebrowSize?: number;
  align?: "left" | "center" | "right";
  color?: string;
  subtitleColor?: string;
  accentColor?: string;
  serifHighlight?: boolean;
  showRule?: boolean;
  maxWidth?: number | string;
  style?: CSSProperties;
}

export const AnimatedHeadline: React.FC<AnimatedHeadlineProps> = ({
  eyebrow,
  title,
  highlightWords = [],
  subtitle,
  delay = 0,
  exitStart,
  titleSize = 86,
  subtitleSize = 24,
  eyebrowSize = 17,
  align = "left",
  color = STUDIO_THEMES.obsidian.textPrimary,
  subtitleColor = STUDIO_THEMES.obsidian.textSecondary,
  accentColor = STUDIO_THEMES.obsidian.accent,
  serifHighlight = true,
  showRule = true,
  maxWidth = "100%",
  style,
}) => {
  const frame = useCurrentFrame();
  const ruleProgress = rangeProgress(frame, delay + 16, delay + 38, "outExpo");
  const ruleExit =
    exitStart !== undefined ? rangeProgress(frame, exitStart, exitStart + 12, "inQuart") : 0;
  const ruleScale = Math.max(0, ruleProgress * (1 - ruleExit));

  const alignItems =
    align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";
  const ruleOrigin = align === "center" ? "center" : align === "right" ? "right" : "left";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems,
        textAlign: align,
        maxWidth,
        gap: 18,
        ...style,
      }}
    >
      {eyebrow ? (
        <TextReveal delay={delay} durationInFrames={16} exitStart={exitStart} direction="up">
          <div
            style={{
              ...VISUAL_HIERARCHY.eyebrow,
              fontSize: eyebrowSize,
              color: accentColor,
            }}
          >
            {eyebrow}
          </div>
        </TextReveal>
      ) : null}

      <KineticTypography
        text={title}
        highlightWords={highlightWords}
        delay={delay + 5}
        staggerFrames={3}
        itemDuration={20}
        exitStart={exitStart}
        fontSize={titleSize}
        color={color}
        accentColor={accentColor}
        serifHighlight={serifHighlight}
        align={align}
      />

      {showRule ? (
        <div
          style={{
            width: align === "center" ? 260 : "62%",
            maxWidth: 420,
            height: 3,
            backgroundColor: "rgba(244, 245, 242, 0.12)",
            overflow: "hidden",
            opacity: ruleScale > 0.01 ? 1 : 0,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              background: `linear-gradient(90deg, ${accentColor} 0%, ${STUDIO_THEMES.obsidian.highlight} 100%)`,
              ...lineGrowTransform(ruleScale, "x", ruleOrigin),
            }}
          />
        </div>
      ) : null}

      {subtitle ? (
        <TextReveal
          delay={delay + 18}
          durationInFrames={18}
          exitStart={exitStart}
          direction="up"
        >
          <div
            style={{
              fontFamily: STUDIO_FONTS.display,
              fontSize: subtitleSize,
              lineHeight: 1.42,
              color: subtitleColor,
              maxWidth: align === "center" ? 760 : 620,
            }}
          >
            {subtitle}
          </div>
        </TextReveal>
      ) : null}
    </div>
  );
};
