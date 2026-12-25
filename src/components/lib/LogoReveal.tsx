import { makePolygon } from "@remotion/shapes";
import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { arcDashProps, computeSpring, drawPathProps, rangeProgress } from "../../engine";
import { STUDIO_FONTS, STUDIO_THEMES, VISUAL_HIERARCHY } from "../../styles/designSystem";
import { LightSweep } from "./LightSweep";

export interface LogoRevealProps {
  brandName: string;
  tagline?: string;
  delay?: number;
  size?: number;
  showText?: boolean;
  orientation?: "vertical" | "horizontal";
  accentColor?: string;
  strokeColor?: string;
  textColor?: string;
  style?: CSSProperties;
}

export const LogoReveal: React.FC<LogoRevealProps> = ({
  brandName,
  tagline,
  delay = 0,
  size = 112,
  showText = true,
  orientation = "vertical",
  accentColor = STUDIO_THEMES.obsidian.accent,
  strokeColor = STUDIO_THEMES.obsidian.textPrimary,
  textColor = STUDIO_THEMES.obsidian.textPrimary,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawOuter = rangeProgress(frame, delay, delay + 26, "outExpo");
  const drawInner = rangeProgress(frame, delay + 8, delay + 30, "outExpo");
  const ringDraw = rangeProgress(frame, delay + 4, delay + 32, "inOutCubic");
  const settle = computeSpring(frame, fps, { delay: delay + 6, preset: "weighted" });
  const textEnter = rangeProgress(frame, delay + 14, delay + 34, "outExpo");
  const rotation = interpolate(drawOuter, [0, 1], [-28, 0]);

  const oct = makePolygon({ points: 8, radius: size * 0.36 });
  const diamond = makePolygon({ points: 4, radius: size * 0.19 });
  const center = size / 2;

  const isRow = orientation === "horizontal";

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: isRow ? "row" : "column",
        alignItems: "center",
        gap: isRow ? 24 : 20,
        textAlign: isRow ? "left" : "center",
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${interpolate(settle, [0, 1], [0.84, 1])})`,
          flexShrink: 0,
        }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={center}
            cy={center}
            r={size * 0.46}
            fill="none"
            stroke="rgba(244, 245, 242, 0.2)"
            strokeWidth={1.5}
            transform={`rotate(-90 ${center} ${center})`}
            {...arcDashProps(ringDraw, size * 0.46)}
          />
          <g
            transform={`translate(${center - oct.width / 2}, ${center - oct.height / 2}) rotate(${rotation}, ${oct.width / 2}, ${oct.height / 2})`}
          >
            <path
              d={oct.path}
              fill="none"
              stroke={strokeColor}
              strokeWidth={2.5}
              {...drawPathProps(drawOuter, oct.path)}
            />
          </g>
          <g
            transform={`translate(${center - diamond.width / 2}, ${center - diamond.height / 2}) rotate(${-rotation * 1.4}, ${diamond.width / 2}, ${diamond.height / 2})`}
          >
            <path
              d={diamond.path}
              fill={`color-mix(in srgb, ${accentColor} 18%, transparent)`}
              stroke={accentColor}
              strokeWidth={2.5}
              {...drawPathProps(drawInner, diamond.path)}
            />
          </g>
          <circle
            cx={center}
            cy={center}
            r={size * 0.048}
            fill={strokeColor}
            opacity={drawInner}
          />
        </svg>
        <LightSweep
          startFrame={delay + 20}
          durationInFrames={26}
          intensity={0.35}
          color={accentColor}
          style={{ borderRadius: 999 }}
        />
      </div>

      {showText ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: isRow ? "flex-start" : "center",
            gap: 8,
            opacity: textEnter,
            transform: `translate3d(0, ${interpolate(textEnter, [0, 1], [14, 0])}px, 0)`,
          }}
        >
          <div
            style={{
              fontFamily: STUDIO_FONTS.display,
              fontSize: Math.round(size * (isRow ? 0.36 : 0.46)),
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.0,
              color: textColor,
            }}
          >
            {brandName}
          </div>
          {tagline ? (
            <div
              style={{
                ...VISUAL_HIERARCHY.eyebrow,
                fontSize: Math.max(13, Math.round(size * 0.145)),
                color: STUDIO_THEMES.obsidian.textSecondary,
                letterSpacing: "0.22em",
              }}
            >
              {tagline}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
