import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  computeEnvelope,
  getStaggerDelay,
  lineGrowTransform,
  type MotionEasingName,
  rangeProgress,
  type StaggerPattern,
} from "../../engine";
import { STUDIO_FONTS, STUDIO_THEMES } from "../../styles/designSystem";

export type KineticTextBehavior =
  | "baseline-mask"
  | "word-cascade"
  | "keyword-highlight"
  | "tracking-expand";

export interface KineticTextProps {
  text: string;
  behavior?: KineticTextBehavior;
  highlightWords?: readonly string[];
  delay?: number;
  staggerFrames?: number;
  itemDuration?: number;
  exitStart?: number;
  exitDuration?: number;
  pattern?: StaggerPattern;
  easing?: MotionEasingName;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  baseTracking?: string;
  color?: string;
  accentColor?: string;
  serifHighlight?: boolean;
  align?: "left" | "center" | "right";
  style?: CSSProperties;
}

/**
 * Tipografia cinética avançada suportando 4 comportamentos reais:
 * baseline-mask, word-cascade, keyword-highlight (com sublinhado animado) e tracking-expand.
 */
export const KineticText: React.FC<KineticTextProps> = ({
  text,
  behavior = "word-cascade",
  highlightWords = [],
  delay = 0,
  staggerFrames = 4,
  itemDuration = 22,
  exitStart,
  exitDuration = 14,
  pattern = "forward",
  easing = "outExpo",
  fontSize = 84,
  fontWeight = 700,
  lineHeight = 0.96,
  baseTracking = "-0.035em",
  color = STUDIO_THEMES.obsidian.textPrimary,
  accentColor = STUDIO_THEMES.obsidian.accent,
  serifHighlight = true,
  align = "left",
  style,
}) => {
  const frame = useCurrentFrame();
  const normalizedHighlights = new Set(
    highlightWords.map((w) => w.toLowerCase().replace(/[.,!?;:]/g, "")),
  );
  const justifyContent =
    align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";

  if (behavior === "baseline-mask" || behavior === "tracking-expand") {
    const env = computeEnvelope(frame, {
      enterStart: delay,
      enterDuration: itemDuration,
      exitStart,
      exitDuration,
      enterEasing: easing,
      exitEasing: "inQuart",
    });
    const yPct = interpolate(env.enter, [0, 1], [105, 0]) - interpolate(env.exit, [0, 1], [0, 80]);
    const trackingEm =
      behavior === "tracking-expand"
        ? `${interpolate(env.enter, [0, 1], [-0.08, 0.01]).toFixed(4)}em`
        : baseTracking;

    return (
      <div style={{ overflow: "hidden", paddingBottom: "0.08em", textAlign: align, ...style }}>
        <div
          style={{
            fontFamily: STUDIO_FONTS.display,
            fontSize,
            fontWeight,
            lineHeight,
            letterSpacing: trackingEm,
            color,
            opacity: env.visibility > 0.01 ? Math.min(1, env.visibility * 1.4) : 0,
            transform: `translate3d(0, ${yPct.toFixed(2)}%, 0)`,
          }}
        >
          {text}
        </div>
      </div>
    );
  }

  const words = text.split(/\s+/);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent,
        columnGap: "0.24em",
        rowGap: "0.08em",
        fontFamily: STUDIO_FONTS.display,
        fontSize,
        fontWeight,
        lineHeight,
        letterSpacing: baseTracking,
        color,
        textAlign: align,
        ...style,
      }}
    >
      {words.map((word, index) => {
        const clean = word.toLowerCase().replace(/[.,!?;:]/g, "");
        const isKey = normalizedHighlights.has(clean);
        const start = getStaggerDelay(index, words.length, {
          baseDelay: delay,
          stepFrames: staggerFrames,
          pattern,
        });
        const env = computeEnvelope(frame, {
          enterStart: start,
          enterDuration: itemDuration,
          exitStart: exitStart !== undefined ? exitStart + Math.floor(index * 1.2) : undefined,
          exitDuration,
          enterEasing: easing,
          exitEasing: "inQuart",
        });

        const yPct = interpolate(env.enter, [0, 1], [108, 0]) - interpolate(env.exit, [0, 1], [0, 88]);
        const underlineProgress =
          behavior === "keyword-highlight" && isKey
            ? rangeProgress(frame, start + 10, start + 26, "outExpo")
            : 0;
        const scale =
          behavior === "keyword-highlight" && isKey
            ? interpolate(underlineProgress, [0, 0.5, 1], [1, 1.04, 1.02])
            : 1;

        return (
          <span
            key={`${word}-${index}`}
            style={{
              display: "inline-block",
              overflow: "hidden",
              paddingBottom: "0.1em",
              position: "relative",
            }}
          >
            <span
              style={{
                display: "inline-block",
                position: "relative",
                transform: `translate3d(0, ${yPct.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`,
                opacity: env.enter > 0.01 ? Math.min(1, env.enter * 1.45) * (1 - env.exit) : 0,
                color: isKey ? accentColor : color,
                fontFamily: isKey && serifHighlight ? STUDIO_FONTS.serif : STUDIO_FONTS.display,
                fontStyle: isKey && serifHighlight ? "italic" : "normal",
                fontWeight: isKey && serifHighlight ? 400 : fontWeight,
              }}
            >
              {word}
              {underlineProgress > 0.01 ? (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 2,
                    height: 3,
                    backgroundColor: accentColor,
                    ...lineGrowTransform(underlineProgress, "x", "left"),
                  }}
                />
              ) : null}
            </span>
          </span>
        );
      })}
    </div>
  );
};
