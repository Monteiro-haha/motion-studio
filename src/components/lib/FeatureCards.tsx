import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { computeSpring, getStaggerDelay, lineGrowTransform } from "../../engine";
import { RADII, STUDIO_FONTS, STUDIO_THEMES, VISUAL_HIERARCHY } from "../../styles/designSystem";
import { LightSweep } from "./LightSweep";

export interface FeatureCardItem {
  index: string;
  title: string;
  description: string;
  metric?: string;
}

export interface FeatureCardsProps {
  items: readonly FeatureCardItem[];
  columns?: 1 | 2 | 3;
  delay?: number;
  staggerFrames?: number;
  accentColor?: string;
  highlightColor?: string;
  surfaceColor?: string;
  compact?: boolean;
  style?: CSSProperties;
}

export const FeatureCards: React.FC<FeatureCardsProps> = ({
  items,
  columns = 3,
  delay = 14,
  staggerFrames = 7,
  accentColor = STUDIO_THEMES.obsidian.accent,
  highlightColor = STUDIO_THEMES.obsidian.highlight,
  surfaceColor = STUDIO_THEMES.obsidian.surfaceGlass,
  compact = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: compact ? 18 : 26,
        width: "100%",
        ...style,
      }}
    >
      {items.map((item, idx) => {
        const cardDelay = getStaggerDelay(idx, items.length, {
          baseDelay: delay,
          stepFrames: staggerFrames,
          pattern: "forward",
        });
        const enter = computeSpring(frame, fps, {
          delay: cardDelay,
          preset: "weighted",
        });
        const y = interpolate(enter, [0, 1], [34, 0]);
        const scale = interpolate(enter, [0, 1], [0.95, 1]);

        return (
          <div
            key={`${item.index}-${item.title}`}
            style={{
              position: "relative",
              borderRadius: RADII.lg,
              backgroundColor: surfaceColor,
              border: `1px solid ${idx === 1 ? `color-mix(in srgb, ${accentColor} 45%, transparent)` : STUDIO_THEMES.obsidian.borderStrong}`,
              padding: compact ? "22px 24px" : "30px 28px",
              display: "flex",
              flexDirection: "column",
              gap: compact ? 10 : 16,
              overflow: "hidden",
              opacity: enter,
              transform: `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
              boxShadow: "0 22px 58px rgba(0, 0, 0, 0.36)",
              backdropFilter: "blur(10px)",
            }}
          >
            {/* Filete superior animado */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                backgroundColor: idx === 1 ? accentColor : highlightColor,
                opacity: idx === 1 ? 1 : 0.65,
                ...lineGrowTransform(enter, "x", "left"),
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: 12,
              }}
            >
              <span
                style={{
                  ...VISUAL_HIERARCHY.meta,
                  fontSize: compact ? 13 : 14,
                  color: idx === 1 ? accentColor : highlightColor,
                  fontWeight: 600,
                }}
              >
                {item.index}
              </span>
              {item.metric ? (
                <span
                  style={{
                    fontFamily: STUDIO_FONTS.mono,
                    fontSize: compact ? 13 : 14,
                    color: STUDIO_THEMES.obsidian.textSecondary,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {item.metric}
                </span>
              ) : null}
            </div>

            <div
              style={{
                fontFamily: STUDIO_FONTS.display,
                fontSize: compact ? 26 : 30,
                fontWeight: 700,
                letterSpacing: "-0.025em",
                lineHeight: 1.12,
                color: STUDIO_THEMES.obsidian.textPrimary,
              }}
            >
              {item.title}
            </div>

            <div
              style={{
                fontFamily: STUDIO_FONTS.display,
                fontSize: compact ? 18 : 20,
                lineHeight: 1.4,
                color: STUDIO_THEMES.obsidian.textSecondary,
              }}
            >
              {item.description}
            </div>

            {idx === 1 ? (
              <LightSweep
                startFrame={cardDelay + 22}
                durationInFrames={30}
                intensity={0.18}
                color={accentColor}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
