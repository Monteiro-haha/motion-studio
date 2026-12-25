import { AbsoluteFill } from "remotion";
import { useCameraRig } from "./CameraRig";

export type DepthPlane = "background" | "midground" | "foreground";

const DEFAULT_PARALLAX_FACTOR: Record<DepthPlane, number> = {
  background: 0.35,
  midground: 1.0,
  foreground: 1.45,
};

export interface DepthLayerProps {
  plane: DepthPlane;
  /** Fator customizado de parallax (opcional). */
  factor?: number;
  /** Limite estrito de desfoque para elementos decorativos de fundo (CPU-safe, max 6px). */
  subtleBlurPx?: number;
  children: React.ReactNode;
}

export const DepthLayer: React.FC<DepthLayerProps> = ({
  plane,
  factor,
  subtleBlurPx = 0,
  children,
}) => {
  const cam = useCameraRig();
  const mult = factor ?? DEFAULT_PARALLAX_FACTOR[plane];
  const tx = cam.x * mult;
  const ty = cam.y * mult;
  const scaleDelta = (cam.scale - 1) * mult;
  const scale = 1 + scaleDelta;
  const rotate = cam.rotateDeg * (plane === "background" ? 0.4 : plane === "midground" ? 0.75 : 1.0);
  const clampedBlur = plane === "background" ? Math.min(6, Math.max(0, subtleBlurPx)) : 0;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rotate.toFixed(3)}deg)`,
        transformOrigin: "center center",
        filter: clampedBlur > 0 ? `blur(${clampedBlur}px)` : undefined,
        pointerEvents: plane === "background" ? "none" : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export interface DepthStageProps {
  background?: React.ReactNode;
  midground: React.ReactNode;
  foreground?: React.ReactNode;
  backgroundBlurPx?: number;
}

/** Palco em 3 planos Z sincronizado ao CameraRig. */
export const DepthStage: React.FC<DepthStageProps> = ({
  background,
  midground,
  foreground,
  backgroundBlurPx = 0,
}) => (
  <AbsoluteFill>
    {background ? (
      <DepthLayer plane="background" subtleBlurPx={backgroundBlurPx}>
        {background}
      </DepthLayer>
    ) : null}
    <DepthLayer plane="midground">{midground}</DepthLayer>
    {foreground ? <DepthLayer plane="foreground">{foreground}</DepthLayer> : null}
  </AbsoluteFill>
);
