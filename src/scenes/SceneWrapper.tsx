import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BackgroundParticles, LightSweep } from "../components/lib";
import { cameraDrift } from "../engine";
import type { Insets } from "../layout";
import type { MotionGrammar, SurfaceProfile } from "../styles/artDirection.types";
import {
  getLayoutMetrics,
  STUDIO_FONTS,
  type StudioPalette,
  VISUAL_HIERARCHY,
  Z_INDEX,
} from "../styles/designSystem";
import { buildDirectionalBackdrop, buildGrainSvgDataUri } from "../styles/surfaceSystem";

export interface SceneWrapperProps {
  palette: StudioPalette;
  sceneNumber?: string;
  sceneLabel?: string;
  particleCount?: number;
  particleIntensity?: number;
  seed?: string;
  seedNumber?: number;
  showGrid?: boolean;
  showSweep?: boolean;
  sweepStart?: number;
  cameraScaleFrom?: number;
  cameraScaleTo?: number;
  cameraPanX?: number;
  cameraPanY?: number;
  /** Perfis opcionais da Fase 1 (quando omitidos, mantém comportamento idêntico à Fase 2). */
  surface?: SurfaceProfile;
  motionGrammar?: MotionGrammar;
  /** Margens opcionais de safe zone por plataforma (Fase 2); quando omitidas, usa layout.safeArea. */
  contentInsets?: Partial<Insets>;
  children: React.ReactNode;
}

export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  palette,
  sceneNumber,
  sceneLabel,
  particleCount = 24,
  particleIntensity = 0.85,
  seed = "scene",
  seedNumber = 7,
  showGrid = true,
  showSweep = false,
  sweepStart = 20,
  cameraScaleFrom = 1.03,
  cameraScaleTo = 1.0,
  cameraPanX = 0,
  cameraPanY = 0,
  surface,
  motionGrammar,
  contentInsets,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);

  const resolvedScaleFrom = motionGrammar
    ? 1 + motionGrammar.camera.pushAmount
    : cameraScaleFrom;
  const resolvedScaleTo = motionGrammar ? 1.0 : cameraScaleTo;
  const resolvedMicroFloat = motionGrammar ? motionGrammar.camera.microFloatPx : 3;
  const resolvedCameraEasing = motionGrammar ? motionGrammar.cameraEasing : "outQuint";

  const cameraTransform = cameraDrift(frame, durationInFrames, {
    scaleFrom: resolvedScaleFrom,
    scaleTo: resolvedScaleTo,
    panX: cameraPanX,
    panY: cameraPanY,
    easing: resolvedCameraEasing,
    microFloat: resolvedMicroFloat,
    seed,
  });

  const resolvedShowGrid = surface ? surface.showGrid : showGrid;
  const resolvedParticleCount = surface ? surface.particleCount : particleCount;
  const resolvedSheen = surface ? surface.sheenIntensity : 0.14;
  const grainUri =
    surface && surface.grainOpacity > 0
      ? buildGrainSvgDataUri(surface.grainFrequency, seedNumber)
      : undefined;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bg,
        color: palette.textPrimary,
        fontFamily: STUDIO_FONTS.display,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, zIndex: Z_INDEX.background }}>
        <BackgroundParticles
          count={resolvedParticleCount}
          color={palette.textPrimary}
          accentColor={palette.accent}
          gridColor={palette.gridLine}
          backgroundColor={palette.bg}
          intensity={particleIntensity}
          showGrid={resolvedShowGrid}
          gridSize={layout.isPortrait ? 84 : 96}
          seed={seed}
        />

        {/* Tratamento direcional de luz da superfície (Fase 1) */}
        {surface ? (
          <AbsoluteFill
            style={{
              background: buildDirectionalBackdrop(palette, surface),
              opacity: 0.72,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        ) : null}

        {/* Vinheta óptica configurável por superfície */}
        {surface && surface.vignetteStrength > 0 ? (
          <AbsoluteFill
            style={{
              background: `radial-gradient(ellipse 84% 80% at 50% 50%, transparent 38%, rgba(0, 0, 0, ${surface.vignetteStrength.toFixed(2)}) 100%)`,
              pointerEvents: "none",
            }}
          />
        ) : null}
      </div>

      {/* Palco com movimento de câmera dirigido pela MotionGrammar */}
      <AbsoluteFill
        style={{
          zIndex: Z_INDEX.content,
          transform: cameraTransform,
          transformOrigin: "center center",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: Math.max(layout.safeArea.top + (layout.isPortrait ? 46 : 44), contentInsets?.top ?? 0),
            right: Math.max(layout.safeArea.right, contentInsets?.right ?? 0),
            bottom: Math.max(layout.safeArea.bottom + (layout.isPortrait ? 38 : 34), contentInsets?.bottom ?? 0),
            left: Math.max(layout.safeArea.left, contentInsets?.left ?? 0),
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {children}
        </div>
      </AbsoluteFill>

      {showSweep ? (
        <div style={{ position: "absolute", inset: 0, zIndex: Z_INDEX.overlay, pointerEvents: "none" }}>
          <LightSweep
            startFrame={sweepStart}
            durationInFrames={motionGrammar ? motionGrammar.timing.enterFrames + 14 : 42}
            intensity={resolvedSheen}
            color={palette.highlight}
          />
        </div>
      ) : null}

      {/* Granulação SVG leve determinística (desligada se surface não especificada) */}
      {grainUri && surface ? (
        <AbsoluteFill
          style={{
            zIndex: Z_INDEX.overlay + 1,
            backgroundImage: `url("${grainUri}")`,
            backgroundRepeat: "repeat",
            backgroundSize: "160px 160px",
            opacity: surface.grainOpacity,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Cabeçalho discreto da cena (recuado para não encostar nos CornerBrackets) */}
      {sceneNumber || sceneLabel ? (
        <div
          style={{
            position: "absolute",
            top: layout.safeArea.top + 4,
            left: layout.safeArea.left + 16,
            right: layout.safeArea.right + 16,
            zIndex: Z_INDEX.hud,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            ...VISUAL_HIERARCHY.meta,
            fontSize: layout.isPortrait ? 15 : 13,
            color: palette.textMuted,
            pointerEvents: "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {sceneNumber ? (
              <span style={{ color: palette.accent, fontWeight: 600 }}>
                {sceneNumber}
              </span>
            ) : null}
            {sceneLabel ? (
              <>
                <span>/</span>
                <span style={{ color: palette.textSecondary }}>{sceneLabel}</span>
              </>
            ) : null}
          </div>
          <span style={{ color: palette.textSecondary }}>
            {layout.isPortrait ? "9:16" : "16:9"} · {fps} FPS
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
