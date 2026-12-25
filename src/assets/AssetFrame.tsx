import type { CSSProperties } from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { LightSweep } from "../components/lib";
import { computeSpring, drawPathProps, rangeProgress } from "../engine";
import {
  RADII,
  STUDIO_FONTS,
  type StudioPalette,
  VISUAL_HIERARCHY,
} from "../styles/designSystem";
import type { ResolvedAsset } from "./types";

export interface AssetFrameProps {
  asset: ResolvedAsset;
  palette: StudioPalette;
  delay?: number;
  width?: number | string;
  height?: number | string;
  radius?: number;
  showSweep?: boolean;
  caption?: string;
  style?: CSSProperties;
}

/**
 * Exibe um asset real de public/ via staticFile + Img ou um placeholder
 * editorial claramente identificado (sem URLs falsas ou imagens inventadas).
 */
export const AssetFrame: React.FC<AssetFrameProps> = ({
  asset,
  palette,
  delay = 8,
  width = "100%",
  height,
  radius = RADII.lg,
  showSweep = true,
  caption,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = computeSpring(frame, fps, { delay, preset: "weighted" });
  const zoom = interpolate(rangeProgress(frame, delay, delay + 140, "outQuint"), [0, 1], [1.06, 1.0]);
  const crossDraw = rangeProgress(frame, delay + 6, delay + 36, "outExpo");

  const containerStyle: CSSProperties = {
    position: "relative",
    width,
    ...(height !== undefined ? { height } : { aspectRatio: asset.aspectRatio }),
    borderRadius: radius,
    overflow: "hidden",
    border: `1px ${asset.hasFile ? "solid" : "dashed"} ${asset.hasFile ? palette.borderStrong : palette.highlight}`,
    backgroundColor: palette.surface,
    boxShadow: "0 28px 72px rgba(0, 0, 0, 0.45)",
    opacity: enter,
    transform: `translate3d(0, ${interpolate(enter, [0, 1], [28, 0]).toFixed(2)}px, 0) scale(${interpolate(enter, [0, 1], [0.95, 1]).toFixed(4)})`,
    ...style,
  };

  if (asset.hasFile && asset.src) {
    return (
      <div style={containerStyle}>
        <Img
          src={staticFile(asset.src)}
          alt={asset.alt}
          style={{
            width: "100%",
            height: "100%",
            objectFit: asset.fit,
            objectPosition: asset.focalPoint,
            transform: asset.fit === "cover" ? `scale(${zoom.toFixed(4)})` : undefined,
          }}
        />
        {caption ? (
          <div
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: 14,
              padding: "8px 14px",
              borderRadius: RADII.sm,
              backgroundColor: "rgba(8, 10, 13, 0.72)",
              backdropFilter: "blur(8px)",
              ...VISUAL_HIERARCHY.meta,
              fontSize: 12,
              color: palette.textPrimary,
            }}
          >
            {caption}
          </div>
        ) : null}
        {showSweep ? (
          <LightSweep
            startFrame={delay + 18}
            durationInFrames={36}
            intensity={0.16}
            color={palette.highlight}
          />
        ) : null}
      </div>
    );
  }

  // Placeholder visual claramente identificado para assets ainda não fornecidos.
  const diagA = "M 18 18 L 182 102";
  const diagB = "M 182 18 L 18 102";

  return (
    <div
      style={{
        ...containerStyle,
        background: `
          radial-gradient(circle at 28% 22%, color-mix(in srgb, ${palette.accent} 18%, transparent) 0%, transparent 56%),
          radial-gradient(circle at 78% 76%, color-mix(in srgb, ${palette.highlight} 16%, transparent) 0%, transparent 54%),
          linear-gradient(145deg, ${palette.surfaceElevated} 0%, ${palette.bgDeep} 100%)
        `,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 28,
        textAlign: "center",
        gap: 14,
      }}
    >
      {/* Grade geométrica discreta de enquadramento */}
      <svg
        viewBox="0 0 200 120"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.22,
          pointerEvents: "none",
        }}
      >
        <path d={diagA} fill="none" stroke={palette.borderStrong} strokeWidth={0.7} {...drawPathProps(crossDraw, diagA)} />
        <path d={diagB} fill="none" stroke={palette.borderStrong} strokeWidth={0.7} {...drawPathProps(crossDraw, diagB)} />
        <rect x={18} y={18} width={164} height={84} fill="none" stroke={palette.highlight} strokeWidth={0.6} strokeDasharray="3 4" />
      </svg>

      {/* Tag explícita de placeholder */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          padding: "5px 12px",
          borderRadius: RADII.pill,
          backgroundColor: "rgba(8, 10, 13, 0.72)",
          border: `1px solid ${palette.highlight}`,
          ...VISUAL_HIERARCHY.meta,
          fontSize: 12,
          color: palette.highlight,
        }}
      >
        PLACEHOLDER · {asset.slot.toUpperCase()}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          fontFamily: STUDIO_FONTS.display,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "-0.025em",
          lineHeight: 1.15,
          color: palette.textPrimary,
          maxWidth: "85%",
        }}
      >
        {asset.label}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          fontFamily: STUDIO_FONTS.mono,
          fontSize: 12,
          letterSpacing: "0.08em",
          color: palette.textSecondary,
          maxWidth: "88%",
          lineHeight: 1.4,
        }}
      >
        {caption ?? `Substituir via public/assets/ (${asset.aspectRatio})`}
      </div>

      {showSweep ? (
        <LightSweep
          startFrame={delay + 18}
          durationInFrames={36}
          intensity={0.14}
          color={palette.highlight}
        />
      ) : null}
    </div>
  );
};
