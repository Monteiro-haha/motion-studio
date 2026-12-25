import { useVideoConfig } from "remotion";
import {
  AnimatedCounter,
  AnimatedHeadline,
  type FeatureCardItem,
  FeatureCards,
} from "../../components/lib";
import { getLayoutMetrics } from "../../styles/designSystem";
import { SceneWrapper } from "../SceneWrapper";
import type { SceneRenderProps } from "../types";

export interface BenefitsOfferContent {
  eyebrow: string;
  headline: string;
  highlightWords: readonly string[];
  subtitle: string;
  features: readonly FeatureCardItem[];
  stats: readonly {
    value: number;
    prefix?: string;
    suffix?: string;
    label: string;
  }[];
}

export const BenefitsOfferScene: React.FC<SceneRenderProps<BenefitsOfferContent>> = ({
  content,
  palette,
  sceneNumber = "03",
  durationInFrames,
}) => {
  const { width, height } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);
  const exitStart = durationInFrames - 24;

  return (
    <SceneWrapper
      palette={palette}
      sceneNumber={sceneNumber}
      sceneLabel="BENEFÍCIOS"
      particleCount={22}
      particleIntensity={0.78}
      seed="benefits"
      showSweep
      sweepStart={42}
      cameraScaleFrom={1.0}
      cameraScaleTo={1.028}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: layout.isPortrait ? 38 : 42,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: layout.isPortrait ? "column" : "row",
            justifyContent: "space-between",
            alignItems: layout.isPortrait ? "flex-start" : "flex-end",
            gap: layout.isPortrait ? 24 : 40,
          }}
        >
          <AnimatedHeadline
            eyebrow={content.eyebrow}
            title={content.headline}
            highlightWords={content.highlightWords}
            subtitle={content.subtitle}
            delay={4}
            exitStart={exitStart}
            titleSize={layout.isPortrait ? 68 : 74}
            subtitleSize={layout.isPortrait ? 22 : 21}
            eyebrowSize={layout.isPortrait ? 16 : 15}
            accentColor={palette.accent}
            color={palette.textPrimary}
            subtitleColor={palette.textSecondary}
            maxWidth={layout.isPortrait ? "100%" : 940}
          />

          <div
            style={{
              display: "flex",
              gap: layout.isPortrait ? 36 : 44,
              flexShrink: 0,
            }}
          >
            {content.stats.map((stat, idx) => (
              <AnimatedCounter
                key={stat.label}
                value={stat.value}
                prefix={stat.prefix}
                suffix={stat.suffix}
                label={stat.label}
                delay={18 + idx * 8}
                durationInFrames={36}
                fontSize={layout.isPortrait ? 48 : 54}
                color={palette.textPrimary}
                accentColor={idx === 0 ? palette.accent : palette.highlight}
                labelColor={palette.textMuted}
              />
            ))}
          </div>
        </div>

        <FeatureCards
          items={content.features}
          columns={layout.isPortrait ? 1 : 3}
          delay={22}
          staggerFrames={8}
          accentColor={palette.accent}
          highlightColor={palette.highlight}
          compact={layout.isPortrait}
        />
      </div>
    </SceneWrapper>
  );
};
