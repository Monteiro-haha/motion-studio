import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BackgroundParticles, LightSweep } from "../components/lib";
import { cameraDrift } from "../engine";
import {
  getLayoutMetrics,
  STUDIO_FONTS,
  type StudioPalette,
  VISUAL_HIERARCHY,
  Z_INDEX,
} from "../styles/designSystem";

export interface SceneWrapperProps {
  palette: StudioPalette;
  sceneNumber?: string;
  sceneLabel?: string;
  particleCount?: number;
  particleIntensity?: number;
  seed?: string;
  showGrid?: boolean;
  showSweep?: boolean;
  sweepStart?: number;
  cameraScaleFrom?: number;
  cameraScaleTo?: number;
  cameraPanX?: number;
  cameraPanY?: number;
  children: React.ReactNode;
}

export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  palette,
  sceneNumber,
  sceneLabel,
  particleCount = 24,
  particleIntensity = 0.85,
  seed = "scene",
  showGrid = true,
  showSweep = false,
  sweepStart = 20,
  cameraScaleFrom = 1.03,
  cameraScaleTo = 1.0,
  cameraPanX = 0,
  cameraPanY = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);

  const cameraTransform = cameraDrift(frame, durationInFrames, {
    scaleFrom: cameraScaleFrom,
    scaleTo: cameraScaleTo,
    panX: cameraPanX,
    panY: cameraPanY,
    microFloat: 3,
    seed,
  });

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
          count={particleCount}
          color={palette.textPrimary}
          accentColor={palette.accent}
          gridColor={palette.gridLine}
          backgroundColor={palette.bg}
          intensity={particleIntensity}
          showGrid={showGrid}
          gridSize={layout.isPortrait ? 84 : 96}
          seed={seed}
        />
      </div>

      {/* Palco com leve movimento de câmera */}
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
            top: layout.safeArea.top + (layout.isPortrait ? 46 : 44),
            right: layout.safeArea.right,
            bottom: layout.safeArea.bottom + (layout.isPortrait ? 38 : 34),
            left: layout.safeArea.left,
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
            durationInFrames={42}
            intensity={0.14}
            color={palette.highlight}
          />
        </div>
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
