import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  computeEnvelope,
  getStaggerDelay,
  type MotionEasingName,
  type StaggerPattern,
} from "../../engine";
import { STUDIO_FONTS, STUDIO_THEMES } from "../../styles/designSystem";

export interface KineticTypographyProps {
  text: string;
  /** Palavras ou trechos a destacar na cor de acento. */
  highlightWords?: readonly string[];
  /** Quebra por palavra ou por caractere. */
  mode?: "words" | "chars";
  pattern?: StaggerPattern;
  delay?: number;
  staggerFrames?: number;
  itemDuration?: number;
  exitStart?: number;
  exitDuration?: number;
  fontSize?: number;
  lineHeight?: number;
  letterSpacing?: string;
  fontWeight?: number;
  color?: string;
  accentColor?: string;
  /** Usa fonte serifada itálica nas palavras destacadas para contraste editorial. */
  serifHighlight?: boolean;
  align?: "left" | "center" | "right";
  easing?: MotionEasingName;
  style?: CSSProperties;
}

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  text,
  highlightWords = [],
  mode = "words",
  pattern = "forward",
  delay = 0,
  staggerFrames = 4,
  itemDuration = 20,
  exitStart,
  exitDuration = 14,
  fontSize = 96,
  lineHeight = 0.96,
  letterSpacing = "-0.04em",
  fontWeight = 700,
  color = STUDIO_THEMES.obsidian.textPrimary,
  accentColor = STUDIO_THEMES.obsidian.accent,
  serifHighlight = false,
  align = "left",
  easing = "outExpo",
  style,
}) => {
  const frame = useCurrentFrame();
  const normalizedHighlights = new Set(
    highlightWords.map((word) => word.toLowerCase().replace(/[.,!?;:]/g, "")),
  );

  const tokens = mode === "chars" ? Array.from(text) : text.split(/\s+/);
  const justifyContent =
    align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent,
        columnGap: mode === "chars" ? 0 : "0.24em",
        rowGap: "0.08em",
        fontFamily: STUDIO_FONTS.display,
        fontSize,
        lineHeight,
        letterSpacing,
        fontWeight,
        color,
        textAlign: align,
        ...style,
      }}
    >
      {tokens.map((token, index) => {
        const clean = token.toLowerCase().replace(/[.,!?;:]/g, "");
        const isHighlighted = mode === "words" && normalizedHighlights.has(clean);
        const enterStart = getStaggerDelay(index, tokens.length, {
          baseDelay: delay,
          stepFrames: staggerFrames,
          pattern,
        });
        const env = computeEnvelope(frame, {
          enterStart,
          enterDuration: itemDuration,
          exitStart:
            exitStart !== undefined ? exitStart + Math.floor(index * 1.4) : undefined,
          exitDuration,
          enterEasing: easing,
          exitEasing: "inQuart",
        });

        const yPct = interpolate(env.enter, [0, 1], [108, 0]) - interpolate(env.exit, [0, 1], [0, 90]);
        const rotate = interpolate(env.enter, [0, 1], [3.5, 0]);
        const opacity = env.enter > 0.01 ? Math.min(1, env.enter * 1.45) * (1 - env.exit) : 0;

        return (
          <span
            key={`${token}-${index}`}
            style={{
              display: "inline-block",
              overflow: "hidden",
              paddingBottom: "0.08em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                transform: `translate3d(0, ${yPct.toFixed(2)}%, 0) rotate(${rotate.toFixed(2)}deg)`,
                transformOrigin: "left bottom",
                opacity,
                color: isHighlighted ? accentColor : color,
                fontFamily: isHighlighted && serifHighlight ? STUDIO_FONTS.serif : STUDIO_FONTS.display,
                fontStyle: isHighlighted && serifHighlight ? "italic" : "normal",
                fontWeight: isHighlighted && serifHighlight ? 400 : fontWeight,
                fontSize: isHighlighted && serifHighlight ? fontSize * 1.08 : fontSize,
                whiteSpace: token === " " ? "pre" : "normal",
              }}
            >
              {token}
            </span>
          </span>
        );
      })}
    </div>
  );
};
