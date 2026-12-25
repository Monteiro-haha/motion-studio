import { noise2D } from "@remotion/noise";
import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { computeSpring, drawPathProps, rangeProgress, samplePathPoint } from "../../engine";
import { RADII, STUDIO_FONTS, STUDIO_THEMES, VISUAL_HIERARCHY } from "../../styles/designSystem";
import { LightSweep } from "./LightSweep";

export interface ProductCallout {
  label: string;
  value: string;
}

export interface ProductShowcaseProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  callouts?: readonly ProductCallout[];
  delay?: number;
  width?: number | string;
  accentColor?: string;
  highlightColor?: string;
  surfaceColor?: string;
  intensity?: number;
  isCompact?: boolean;
  style?: CSSProperties;
}

const WAVE_W = 460;
const WAVE_H = 148;
const WAVE_PATH = `M 16 116 C 92 114, 128 36, 210 62 C 292 88, 344 26, 444 38`;

const TIMELINE_TRACKS = [
  { label: "SC-01", start: 0.04, span: 0.26, accent: true },
  { label: "SC-02", start: 0.26, span: 0.34, accent: false },
  { label: "SC-03", start: 0.56, span: 0.28, accent: true },
  { label: "SC-04", start: 0.78, span: 0.20, accent: false },
];

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  title = "ENGINE v2.0",
  subtitle = "RENDER DETERMINÍSTICO",
  badge = "LIVE PIPELINE",
  callouts = [
    { label: "PRECISÃO", value: "30 FPS" },
    { label: "SAÍDA", value: "H.264" },
    { label: "ESCALA", value: "16:9 / 9:16" },
  ],
  delay = 10,
  width = "100%",
  accentColor = STUDIO_THEMES.obsidian.accent,
  highlightColor = STUDIO_THEMES.obsidian.highlight,
  surfaceColor = "rgba(16, 20, 26, 0.90)",
  intensity = 1,
  isCompact = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = computeSpring(frame, fps, { delay, preset: "weighted" });
  const floatY = noise2D("prod-float-y", frame * 0.018, 0.5) * 6 * intensity;
  const tilt = interpolate(enter, [0, 1], [3.5, 0]);
  const scale = interpolate(enter, [0, 1], [0.92, 1]);

  const curveProgress = rangeProgress(frame, delay + 14, delay + 66, "inOutCubic");
  const head = samplePathPoint(curveProgress, WAVE_PATH, { x: 16, y: 116 });
  const playhead = rangeProgress(frame, delay + 10, delay + 120, "linear");

  return (
    <div
      style={{
        position: "relative",
        width,
        opacity: enter,
        transform: `translate3d(0, ${(interpolate(enter, [0, 1], [44, 0]) + floatY).toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${tilt.toFixed(2)}deg)`,
        transformOrigin: "center center",
        ...style,
      }}
    >
      {/* Aura sutil atrás do módulo */}
      <div
        style={{
          position: "absolute",
          inset: -24,
          borderRadius: RADII.xl + 16,
          background: `radial-gradient(ellipse 72% 60% at 50% 42%, color-mix(in srgb, ${accentColor} ${Math.round(22 * intensity)}%, transparent) 0%, transparent 72%)`,
          filter: "blur(24px)",
          pointerEvents: "none",
        }}
      />

      {/* Moldura principal do produto */}
      <div
        style={{
          position: "relative",
          borderRadius: RADII.xl,
          backgroundColor: surfaceColor,
          border: `1px solid ${STUDIO_THEMES.obsidian.borderStrong}`,
          boxShadow: "0 38px 96px rgba(0, 0, 0, 0.55)",
          overflow: "hidden",
          padding: isCompact ? 22 : 28,
          display: "flex",
          flexDirection: "column",
          gap: isCompact ? 16 : 20,
          backdropFilter: "blur(14px)",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 14,
            borderBottom: `1px solid ${STUDIO_THEMES.obsidian.border}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: RADII.pill,
                backgroundColor: accentColor,
                boxShadow: `0 0 12px ${accentColor}`,
              }}
            />
            <span
              style={{
                fontFamily: STUDIO_FONTS.display,
                fontSize: isCompact ? 18 : 20,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: STUDIO_THEMES.obsidian.textPrimary,
              }}
            >
              {title}
            </span>
          </div>

          <span
            style={{
              ...VISUAL_HIERARCHY.eyebrow,
              fontSize: 12,
              padding: "5px 10px",
              borderRadius: RADII.pill,
              color: highlightColor,
              border: `1px solid rgba(217, 199, 163, 0.34)`,
              backgroundColor: "rgba(217, 199, 163, 0.08)",
            }}
          >
            {badge}
          </span>
        </div>

        {/* Viewport interno com curva de interpolação ao vivo */}
        <div
          style={{
            position: "relative",
            borderRadius: RADII.md,
            backgroundColor: "rgba(5, 7, 10, 0.85)",
            border: `1px solid ${STUDIO_THEMES.obsidian.border}`,
            padding: isCompact ? "14px 16px" : "18px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              ...VISUAL_HIERARCHY.meta,
              fontSize: 12,
              color: STUDIO_THEMES.obsidian.textMuted,
            }}
          >
            <span>{subtitle}</span>
            <span style={{ color: STUDIO_THEMES.obsidian.tech }}>
              {Math.round(curveProgress * 100)}%
            </span>
          </div>

          <svg
            width="100%"
            viewBox={`0 0 ${WAVE_W} ${WAVE_H}`}
            style={{ display: "block", overflow: "visible" }}
          >
            {[36, 74, 112].map((y) => (
              <line
                key={y}
                x1={12}
                y1={y}
                x2={WAVE_W - 12}
                y2={y}
                stroke="rgba(244,245,242,0.07)"
                strokeDasharray="4 6"
              />
            ))}
            <path
              d={WAVE_PATH}
              fill="none"
              stroke="rgba(244, 245, 242, 0.14)"
              strokeWidth={2.5}
            />
            <path
              d={WAVE_PATH}
              fill="none"
              stroke={accentColor}
              strokeWidth={3.5}
              strokeLinecap="round"
              {...drawPathProps(curveProgress, WAVE_PATH)}
            />
            <circle cx={head.x} cy={head.y} r={11} fill={`color-mix(in srgb, ${accentColor} 28%, transparent)`} />
            <circle cx={head.x} cy={head.y} r={5.5} fill={STUDIO_THEMES.obsidian.textPrimary} stroke={accentColor} strokeWidth={2.5} />
          </svg>
        </div>

        {/* Mini timeline de cenas */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: "4px 0",
          }}
        >
          {TIMELINE_TRACKS.map((track, index) => {
            const barEnter = rangeProgress(frame, delay + 18 + index * 5, delay + 38 + index * 5, "outExpo");
            return (
              <div
                key={track.label}
                style={{
                  display: "grid",
                  gridTemplateColumns: "56px 1fr",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <span
                  style={{
                    ...VISUAL_HIERARCHY.meta,
                    fontSize: 12,
                    color: STUDIO_THEMES.obsidian.textMuted,
                  }}
                >
                  {track.label}
                </span>
                <div
                  style={{
                    position: "relative",
                    height: isCompact ? 12 : 14,
                    borderRadius: RADII.xs,
                    backgroundColor: "rgba(244, 245, 242, 0.05)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: `${track.start * 100}%`,
                      width: `${track.span * barEnter * 100}%`,
                      top: 0,
                      bottom: 0,
                      borderRadius: RADII.xs,
                      background: track.accent
                        ? `linear-gradient(90deg, ${accentColor}, ${highlightColor})`
                        : "rgba(244, 245, 242, 0.24)",
                    }}
                  />
                </div>
              </div>
            );
          })}
          {/* Agulha da timeline */}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `calc(66px + (100% - 66px) * ${playhead.toFixed(4)})`,
              width: 2,
              backgroundColor: STUDIO_THEMES.obsidian.textPrimary,
              boxShadow: "0 0 10px rgba(255,255,255,0.65)",
              opacity: 0.78,
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Linha de especificações */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${callouts.length}, 1fr)`,
            gap: 12,
            paddingTop: 14,
            borderTop: `1px solid ${STUDIO_THEMES.obsidian.border}`,
          }}
        >
          {callouts.map((item, index) => {
            const itemOpacity = rangeProgress(frame, delay + 28 + index * 5, delay + 42 + index * 5, "outExpo");
            return (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                  opacity: itemOpacity,
                }}
              >
                <span
                  style={{
                    ...VISUAL_HIERARCHY.meta,
                    fontSize: 12,
                    color: STUDIO_THEMES.obsidian.textMuted,
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontFamily: STUDIO_FONTS.mono,
                    fontSize: isCompact ? 15 : 17,
                    fontWeight: 600,
                    color: STUDIO_THEMES.obsidian.textPrimary,
                  }}
                >
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>

        <LightSweep
          startFrame={delay + 26}
          durationInFrames={36}
          intensity={0.18}
          color={highlightColor}
        />
      </div>
    </div>
  );
};
