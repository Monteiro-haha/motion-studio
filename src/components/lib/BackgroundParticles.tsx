import { noise2D } from "@remotion/noise";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { STUDIO_THEMES } from "../../styles/designSystem";

export interface BackgroundParticlesProps {
  /** Quantidade de partículas determinísticas. */
  count?: number;
  /** Cor primária das partículas. */
  color?: string;
  /** Cor de destaque para uma fração das partículas. */
  accentColor?: string;
  /** Cor da grade sutil de fundo. */
  gridColor?: string;
  /** Intensidade geral de opacidade e brilho (0 a 1). */
  intensity?: number;
  /** Mostra ou oculta a grade arquitetural. */
  showGrid?: boolean;
  /** Espaçamento da grade em pixels. */
  gridSize?: number;
  /** Velocidade do movimento orgânico. */
  speed?: number;
  /** Semente única por cena para evitar repetição visual idêntica. */
  seed?: string;
  /** Cor de fundo da camada (opcional). */
  backgroundColor?: string;
}

export const BackgroundParticles: React.FC<BackgroundParticlesProps> = ({
  count = 26,
  color = STUDIO_THEMES.obsidian.textPrimary,
  accentColor = STUDIO_THEMES.obsidian.accent,
  gridColor = STUDIO_THEMES.obsidian.gridLine,
  intensity = 1,
  showGrid = true,
  gridSize = 96,
  speed = 1,
  seed = "studio",
  backgroundColor = STUDIO_THEMES.obsidian.bg,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const progress = frame / Math.max(1, durationInFrames);
  const driftX = interpolate(progress, [0, 1], [0, -gridSize * 0.4 * speed]);
  const driftY = interpolate(progress, [0, 1], [0, -gridSize * 0.22 * speed]);

  const glowAX = 22 + noise2D(`${seed}-gx1`, frame * 0.006 * speed, 0.2) * 16;
  const glowAY = 26 + noise2D(`${seed}-gy1`, 0.4, frame * 0.006 * speed) * 14;
  const glowBX = 78 + noise2D(`${seed}-gx2`, frame * 0.005 * speed, 1.4) * 14;
  const glowBY = 72 + noise2D(`${seed}-gy2`, 1.7, frame * 0.005 * speed) * 14;

  const particles = Array.from({ length: count }, (_, index) => index);

  return (
    <AbsoluteFill style={{ backgroundColor, overflow: "hidden" }}>
      {/* Luz atmosférica radial suave */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(circle at ${glowAX}% ${glowAY}%, color-mix(in srgb, ${accentColor} ${Math.round(16 * intensity)}%, transparent) 0%, transparent 48%),
            radial-gradient(circle at ${glowBX}% ${glowBY}%, rgba(217, 199, 163, ${0.09 * intensity}) 0%, transparent 46%),
            radial-gradient(ellipse 100% 95% at 50% 50%, rgba(255,255,255,0.03) 0%, ${backgroundColor} 72%)
          `,
        }}
      />

      {showGrid ? (
        <div
          style={{
            position: "absolute",
            inset: -gridSize,
            backgroundImage: `
              linear-gradient(to right, ${gridColor} 1px, transparent 1px),
              linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)
            `,
            backgroundSize: `${gridSize}px ${gridSize}px`,
            transform: `translate3d(${driftX}px, ${driftY}px, 0)`,
            opacity: 0.76 * intensity,
            maskImage:
              "radial-gradient(ellipse 84% 78% at 50% 50%, rgba(0,0,0,0.92) 20%, rgba(0,0,0,0.12) 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 84% 78% at 50% 50%, rgba(0,0,0,0.92) 20%, rgba(0,0,0,0.12) 100%)",
          }}
        />
      ) : null}

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {particles.map((index) => {
          const itemSeed = `${seed}-${index}`;
          const baseX = ((index * 23.4 + 9) % 92) / 100 + 0.04;
          const baseY = ((index * 37.8 + 13) % 88) / 100 + 0.06;
          const nx = noise2D(`${itemSeed}-x`, frame * 0.009 * speed, index * 0.37);
          const ny = noise2D(`${itemSeed}-y`, index * 0.41, frame * 0.009 * speed);
          const pulse = 0.45 + 0.55 * Math.abs(noise2D(`${itemSeed}-p`, frame * 0.022 * speed, index));

          const cx = baseX * width + nx * 36;
          const cy = baseY * height + ny * 28;
          const isAccent = index % 5 === 0;
          const radius = isAccent ? 2.8 + pulse * 1.4 : 1.4 + pulse * 1.1;

          return (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={radius}
              fill={isAccent ? accentColor : color}
              opacity={(isAccent ? 0.55 : 0.24) * pulse * intensity}
            />
          );
        })}
      </svg>

      {/* Vinheta discreta para foco editorial */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 84% at 50% 50%, transparent 44%, rgba(0,0,0,0.52) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
