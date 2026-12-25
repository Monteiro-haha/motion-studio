import { useCurrentFrame, useVideoConfig } from "remotion";
import { KineticTypography, LogoReveal, TextReveal } from "../../components/lib";
import { lineGrowTransform, rangeProgress } from "../../engine";
import { getLayoutMetrics, VISUAL_HIERARCHY } from "../../styles/designSystem";
import { SceneWrapper } from "../SceneWrapper";
import type { SceneRenderProps } from "../types";

import type { MotionGrammar, SurfaceProfile } from "../../styles/artDirection.types";

export interface CinematicOpeningContent {
  brandName: string;
  eyebrow: string;
  headline: string;
  highlightWords: readonly string[];
  tagline: string;
  serifHighlight?: boolean;
  surface?: SurfaceProfile;
  motionGrammar?: MotionGrammar;
  seedNumber?: number;
}

export const CinematicOpeningScene: React.FC<SceneRenderProps<CinematicOpeningContent>> = ({
  content,
  palette,
  sceneNumber = "01",
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);

  const exitStart = durationInFrames - (content.motionGrammar ? content.motionGrammar.timing.exitFrames + 6 : 24);
  const lineScale = rangeProgress(frame, 36, 62, "outExpo") * (1 - rangeProgress(frame, exitStart, exitStart + 14, "inQuart"));

  return (
    <SceneWrapper
      palette={palette}
      sceneNumber={sceneNumber}
      sceneLabel="ABERTURA"
      particleCount={30}
      particleIntensity={content.motionGrammar ? content.motionGrammar.energyLevel : 0.95}
      seed="opening"
      seedNumber={content.seedNumber}
      surface={content.surface}
      motionGrammar={content.motionGrammar}
      showSweep
      sweepStart={28}
      cameraScaleFrom={1.06}
      cameraScaleTo={1.0}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: layout.isPortrait ? 34 : 28,
        }}
      >
        <LogoReveal
          brandName={content.brandName}
          size={layout.isPortrait ? 116 : 104}
          showText={false}
          delay={4}
          accentColor={palette.accent}
          strokeColor={palette.textPrimary}
        />

        <TextReveal delay={18} durationInFrames={16} exitStart={exitStart} direction="up">
          <div
            style={{
              ...VISUAL_HIERARCHY.eyebrow,
              fontSize: layout.isPortrait ? 18 : 16,
              color: palette.highlight,
              letterSpacing: "0.26em",
            }}
          >
            {content.eyebrow}
          </div>
        </TextReveal>

        <div style={{ maxWidth: layout.isPortrait ? 900 : 1280 }}>
          <KineticTypography
            text={content.headline}
            highlightWords={content.highlightWords}
            delay={24}
            staggerFrames={4}
            itemDuration={22}
            exitStart={exitStart}
            fontSize={layout.isPortrait ? 98 : 114}
            lineHeight={0.96}
            align="center"
            color={palette.textPrimary}
            accentColor={palette.accent}
            serifHighlight={content.serifHighlight ?? true}
            pattern="center-out"
          />
        </div>

        <div
          style={{
            width: layout.isPortrait ? 260 : 340,
            height: 2,
            backgroundColor: palette.accent,
            ...lineGrowTransform(lineScale, "x", "center"),
          }}
        />

        <TextReveal delay={42} durationInFrames={18} exitStart={exitStart} direction="up">
          <div
            style={{
              ...VISUAL_HIERARCHY.eyebrow,
              fontSize: layout.isPortrait ? 17 : 15,
              color: palette.textSecondary,
              letterSpacing: "0.22em",
            }}
          >
            {content.tagline}
          </div>
        </TextReveal>
      </div>
    </SceneWrapper>
  );
};
