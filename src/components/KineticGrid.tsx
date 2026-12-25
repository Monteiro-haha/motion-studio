import { noise2D } from "@remotion/noise";
import type { CSSProperties } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../styles/tokens";

interface KineticGridProps {
  /** Intensidade geral do brilho e movimento (0 a 1). */
  intensity?: number;
  /** Espaçamento da grade arquitetural em pixels. */
  cellSize?: number;
}

const DOT_INDICES = Array.from({ length: 18 }, (_, index) => index);

export const KineticGrid: React.FC<KineticGridProps> = ({
  intensity = 1,
  cellSize = 96,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const progress = frame / Math.max(1, durationInFrames);
  const driftX = interpolate(progress, [0, 1], [0, -cellSize * 0.45]);
  const driftY = interpolate(progress, [0, 1], [0, -cellSize * 0.25]);

  // Luz ambiente editorial que desliza sutilmente sem chamar atenção demais.
  const glowOneX = 24 + noise2D("glow-1-x", frame * 0.008, 0.2) * 14;
  const glowOneY = 26 + noise2D("glow-1-y", 0.4, frame * 0.008) * 12;
  const glowTwoX = 78 + noise2D("glow-2-x", frame * 0.007, 1.3) * 12;
  const glowTwoY = 74 + noise2D("glow-2-y", 1.7, frame * 0.007) * 14;

  const gridStyle: CSSProperties = {
    position: "absolute",
    inset: -cellSize,
    backgroundImage: `
      linear-gradient(to right, ${COLORS.gridLine} 1px, transparent 1px),
      linear-gradient(to bottom, ${COLORS.gridLine} 1px, transparent 1px)
    `,
    backgroundSize: `${cellSize}px ${cellSize}px`,
    transform: `translate3d(${driftX}px, ${driftY}px, 0)`,
    opacity: 0.72 * intensity,
    maskImage:
      "radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0.95) 20%, rgba(0,0,0,0.12) 100%)",
    WebkitMaskImage:
      "radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0.95) 20%, rgba(0,0,0,0.12) 100%)",
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(circle at ${glowOneX}% ${glowOneY}%, rgba(255, 77, 46, ${0.14 * intensity}) 0%, transparent 46%),
            radial-gradient(circle at ${glowTwoX}% ${glowTwoY}%, rgba(56, 189, 248, ${0.09 * intensity}) 0%, transparent 44%),
            radial-gradient(ellipse 100% 90% at 50% 50%, #10141B 0%, ${COLORS.bg} 72%)
          `,
        }}
      />

      <div style={gridStyle} />

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
        }}
      >
        {DOT_INDICES.map((index) => {
          const seed = index * 1.37;
          const baseX = ((index * 19.7 + 11) % 90) / 100;
          const baseY = ((index * 29.3 + 17) % 86) / 100;
          const nx = noise2D(`dot-x-${index}`, frame * 0.011, seed);
          const ny = noise2D(`dot-y-${index}`, seed, frame * 0.011);
          const pulse = 0.5 + 0.5 * noise2D(`dot-p-${index}`, frame * 0.03, seed);

          const cx = (baseX + 0.05) * width + nx * 28;
          const cy = (baseY + 0.07) * height + ny * 22;
          const isAccent = index % 6 === 0;

          return (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={isAccent ? 3.2 : 1.9}
              fill={isAccent ? COLORS.accent : COLORS.textPrimary}
              opacity={(isAccent ? 0.52 : 0.24) * pulse * intensity}
            />
          );
        })}
      </svg>

      {/* Vinheta cinematográfica discreta nas bordas */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 82% at 50% 50%, transparent 45%, rgba(0, 0, 0, 0.52) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
