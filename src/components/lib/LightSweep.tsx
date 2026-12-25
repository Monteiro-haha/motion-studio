import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { rangeProgress } from "../../engine";

export interface LightSweepProps {
  /** Frame inicial da varredura. */
  startFrame?: number;
  /** Duração em frames da passagem de luz. */
  durationInFrames?: number;
  /** Ângulo do feixe luminoso em graus. */
  angleDeg?: number;
  /** Cor principal do reflexo. */
  color?: string;
  /** Intensidade / opacidade máxima (0 a 1). */
  intensity?: number;
  /** Largura percentual da faixa de brilho. */
  bandWidthPct?: number;
  /** Repetição periódica em frames (ex.: 90). Se omitido, roda uma única vez. */
  repeatEvery?: number;
  style?: CSSProperties;
}

export const LightSweep: React.FC<LightSweepProps> = ({
  startFrame = 18,
  durationInFrames = 34,
  angleDeg = 112,
  color = "#FFFFFF",
  intensity = 0.22,
  bandWidthPct = 28,
  repeatEvery,
  style,
}) => {
  const frame = useCurrentFrame();

  const localFrame =
    repeatEvery && frame >= startFrame
      ? (frame - startFrame) % repeatEvery
      : frame - startFrame;

  const progress = rangeProgress(localFrame, 0, durationInFrames, "editorialSweep");
  const active = localFrame >= 0 && localFrame <= durationInFrames;

  if (!active) {
    return null;
  }

  const translateX = interpolate(progress, [0, 1], [-120, 120]);
  const fade = interpolate(progress, [0, 0.22, 0.78, 1], [0, 1, 1, 0]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "-20%",
          transform: `translate3d(${translateX}%, 0, 0)`,
          opacity: fade * intensity,
          background: `linear-gradient(${angleDeg}deg, transparent ${50 - bandWidthPct / 2}%, ${color} 50%, transparent ${50 + bandWidthPct / 2}%)`,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};
