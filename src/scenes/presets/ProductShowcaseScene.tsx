import { useVideoConfig } from "remotion";
import {
  AnimatedCounter,
  AnimatedHeadline,
  LowerThird,
  ProductShowcase,
} from "../../components/lib";
import { getLayoutMetrics } from "../../styles/designSystem";
import { SceneWrapper } from "../SceneWrapper";
import type { SceneRenderProps } from "../types";

export interface ProductShowcaseContent {
  eyebrow: string;
  headline: string;
  highlightWords: readonly string[];
  subtitle: string;
  productTitle: string;
  productSubtitle: string;
  productBadge: string;
  lowerThirdTag: string;
  lowerThirdTitle: string;
  lowerThirdSubtitle: string;
  metricValue: number;
  metricSuffix: string;
  metricLabel: string;
}

export const ProductShowcaseScene: React.FC<SceneRenderProps<ProductShowcaseContent>> = ({
  content,
  palette,
  sceneNumber = "02",
  durationInFrames,
}) => {
  const { width, height } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);
  const exitStart = durationInFrames - 24;

  return (
    <SceneWrapper
      palette={palette}
      sceneNumber={sceneNumber}
      sceneLabel="PRODUTO"
      particleCount={20}
      particleIntensity={0.75}
      seed="product"
      cameraScaleFrom={1.02}
      cameraScaleTo={1.0}
      cameraPanX={layout.isPortrait ? 0 : -14}
    >
      <div
        style={{
          display: "flex",
          flexDirection: layout.isPortrait ? "column" : "row",
          alignItems: layout.isPortrait ? "stretch" : "center",
          justifyContent: layout.isPortrait ? "center" : "space-between",
          gap: layout.isPortrait ? 44 : 62,
        }}
      >
        {/* Coluna Editorial */}
        <div
          style={{
            flex: layout.isPortrait ? "0 0 auto" : "1 1 48%",
            display: "flex",
            flexDirection: "column",
            gap: layout.isPortrait ? 26 : 32,
          }}
        >
          <AnimatedHeadline
            eyebrow={content.eyebrow}
            title={content.headline}
            highlightWords={content.highlightWords}
            subtitle={content.subtitle}
            delay={4}
            exitStart={exitStart}
            titleSize={layout.isPortrait ? 72 : 80}
            subtitleSize={layout.isPortrait ? 23 : 22}
            eyebrowSize={layout.isPortrait ? 16 : 15}
            accentColor={palette.accent}
            color={palette.textPrimary}
            subtitleColor={palette.textSecondary}
          />

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              gap: layout.isPortrait ? 24 : 36,
            }}
          >
            <AnimatedCounter
              value={content.metricValue}
              suffix={content.metricSuffix}
              label={content.metricLabel}
              delay={22}
              durationInFrames={42}
              fontSize={layout.isPortrait ? 52 : 58}
              color={palette.textPrimary}
              accentColor={palette.accent}
              labelColor={palette.textMuted}
            />

            <LowerThird
              tag={content.lowerThirdTag}
              title={content.lowerThirdTitle}
              subtitle={content.lowerThirdSubtitle}
              delay={30}
              exitStart={exitStart}
              accentColor={palette.highlight}
              scale={layout.isPortrait ? 0.9 : 0.94}
            />
          </div>
        </div>

        {/* Módulo do Produto */}
        <div
          style={{
            flex: layout.isPortrait ? "0 0 auto" : "1 1 48%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <ProductShowcase
            title={content.productTitle}
            subtitle={content.productSubtitle}
            badge={content.productBadge}
            delay={12}
            accentColor={palette.accent}
            highlightColor={palette.highlight}
            isCompact={layout.isPortrait}
            width={layout.isPortrait ? "100%" : 720}
          />
        </div>
      </div>
    </SceneWrapper>
  );
};
