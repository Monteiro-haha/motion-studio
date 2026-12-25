import { useVideoConfig } from "remotion";
import { CallToAction, KineticTypography, LogoReveal, TextReveal } from "../../components/lib";
import { getLayoutMetrics, VISUAL_HIERARCHY } from "../../styles/designSystem";
import { SceneWrapper } from "../SceneWrapper";
import type { SceneRenderProps } from "../types";

import type { MotionGrammar, SurfaceProfile } from "../../styles/artDirection.types";

export interface CallToActionContent {
  brandName: string;
  eyebrow: string;
  headline: string;
  highlightWords: readonly string[];
  buttonLabel: string;
  urlText: string;
  helperText: string;
  serifHighlight?: boolean;
  surface?: SurfaceProfile;
  motionGrammar?: MotionGrammar;
  seedNumber?: number;
}

export const CallToActionScene: React.FC<SceneRenderProps<CallToActionContent>> = ({
  content,
  palette,
  sceneNumber = "04",
}) => {
  const { width, height } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);

  return (
    <SceneWrapper
      palette={palette}
      sceneNumber={sceneNumber}
      sceneLabel="ENCERRAMENTO"
      particleCount={32}
      particleIntensity={content.motionGrammar ? content.motionGrammar.energyLevel : 0.9}
      seed="cta"
      seedNumber={content.seedNumber}
      surface={content.surface}
      motionGrammar={content.motionGrammar}
      showSweep
      sweepStart={30}
      cameraScaleFrom={1.04}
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
          size={layout.isPortrait ? 96 : 86}
          showText={false}
          delay={2}
          accentColor={palette.accent}
          strokeColor={palette.textPrimary}
        />

        <TextReveal delay={10} durationInFrames={16} direction="up">
          <div
            style={{
              ...VISUAL_HIERARCHY.eyebrow,
              fontSize: layout.isPortrait ? 18 : 16,
              color: palette.highlight,
              letterSpacing: "0.24em",
            }}
          >
            {content.eyebrow}
          </div>
        </TextReveal>

        <div style={{ maxWidth: layout.isPortrait ? 900 : 1220 }}>
          <KineticTypography
            text={content.headline}
            highlightWords={content.highlightWords}
            delay={14}
            staggerFrames={3}
            itemDuration={20}
            fontSize={layout.isPortrait ? 84 : 96}
            lineHeight={0.98}
            align="center"
            color={palette.textPrimary}
            accentColor={palette.accent}
            serifHighlight={content.serifHighlight ?? true}
            pattern="center-out"
          />
        </div>

        <CallToAction
          buttonLabel={content.buttonLabel}
          urlText={content.urlText}
          helperText={content.helperText}
          delay={30}
          accentColor={palette.accent}
          textColor={palette.textPrimary}
          scale={layout.isPortrait ? 1.05 : 1.0}
          style={{ marginTop: 8 }}
        />
      </div>
    </SceneWrapper>
  );
};
