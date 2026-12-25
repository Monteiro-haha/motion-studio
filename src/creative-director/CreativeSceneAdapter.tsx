import { useVideoConfig } from "remotion";
import { AssetFrame, type AssetSlotId, type ResolvedAsset } from "../assets";
import {
  AnimatedCounter,
  AnimatedHeadline,
  FeatureCards,
  KineticTypography,
  LowerThird,
  ProductShowcase,
  TextReveal,
} from "../components/lib";
import {
  CallToActionScene,
  CinematicOpeningScene,
  SceneWrapper,
} from "../scenes";
import { getLayoutMetrics, type StudioPalette, VISUAL_HIERARCHY } from "../styles/designSystem";
import type { CreativeStyleProfile, StoryboardScene } from "./types";

export interface CreativeSceneAdapterProps {
  scene: StoryboardScene;
  brandName: string;
  palette: StudioPalette;
  styleProfile: CreativeStyleProfile;
  assets: Record<AssetSlotId, ResolvedAsset>;
}

/**
 * Converte um StoryboardScene em UI usando exclusivamente os componentes e
 * presets já existentes da Fase 2 + AssetFrame (zero duplicação de primitivas).
 */
export const CreativeSceneAdapter: React.FC<CreativeSceneAdapterProps> = ({
  scene,
  brandName,
  palette,
  styleProfile,
  assets,
}) => {
  const { width, height } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);
  const exitStart = scene.durationInFrames - 22;
  const activeAsset = scene.assetSlot ? assets[scene.assetSlot] : undefined;

  switch (scene.archetype) {
    case "opening-hook":
      return (
        <CinematicOpeningScene
          sceneNumber={scene.sceneNumber}
          durationInFrames={scene.durationInFrames}
          palette={palette}
          content={{
            brandName,
            eyebrow: scene.eyebrow,
            headline: scene.headline,
            highlightWords: scene.highlightWords,
            tagline: scene.tagline ?? "",
            serifHighlight: styleProfile.useSerifHighlight,
          }}
        />
      );

    case "cta-finale":
      return (
        <CallToActionScene
          sceneNumber={scene.sceneNumber}
          durationInFrames={scene.durationInFrames}
          palette={palette}
          content={{
            brandName,
            eyebrow: scene.eyebrow,
            headline: scene.headline,
            highlightWords: scene.highlightWords,
            buttonLabel: scene.ctaButtonLabel ?? "Saiba mais",
            urlText: scene.ctaUrl ?? "",
            helperText: scene.ctaHelper ?? "",
            serifHighlight: styleProfile.useSerifHighlight,
          }}
        />
      );

    case "visual-desire":
      return (
        <SceneWrapper
          palette={palette}
          sceneNumber={scene.sceneNumber}
          sceneLabel={scene.label}
          particleCount={Math.round(28 * styleProfile.energyLevel)}
          particleIntensity={styleProfile.energyLevel}
          seed={scene.id}
          showSweep
          sweepStart={18}
          cameraScaleFrom={1.06}
          cameraScaleTo={1.0}
        >
          <div
            style={{
              display: "flex",
              flexDirection: layout.isPortrait ? "column" : "row",
              alignItems: "center",
              justifyContent: "center",
              gap: layout.isPortrait ? 40 : 56,
            }}
          >
            <div
              style={{
                flex: layout.isPortrait ? "0 0 auto" : "1 1 48%",
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <TextReveal delay={2} durationInFrames={16} exitStart={exitStart}>
                <div
                  style={{
                    ...VISUAL_HIERARCHY.eyebrow,
                    fontSize: layout.isPortrait ? 17 : 15,
                    color: palette.highlight,
                  }}
                >
                  {scene.eyebrow}
                </div>
              </TextReveal>

              <KineticTypography
                text={scene.headline}
                highlightWords={scene.highlightWords}
                delay={6}
                staggerFrames={3}
                itemDuration={20}
                exitStart={exitStart}
                fontSize={layout.isPortrait ? 84 : 92}
                color={palette.textPrimary}
                accentColor={palette.accent}
                serifHighlight={styleProfile.useSerifHighlight}
                pattern={styleProfile.preferredStagger}
              />

              {scene.body ? (
                <TextReveal delay={18} durationInFrames={16} exitStart={exitStart}>
                  <div
                    style={{
                      fontSize: layout.isPortrait ? 26 : 24,
                      color: palette.textSecondary,
                    }}
                  >
                    {scene.body}
                  </div>
                </TextReveal>
              ) : null}
            </div>

            {activeAsset ? (
              <div style={{ flex: layout.isPortrait ? "0 0 auto" : "1 1 48%", width: "100%" }}>
                <AssetFrame
                  asset={activeAsset}
                  palette={palette}
                  delay={8}
                  caption={scene.assetCaption}
                />
              </div>
            ) : null}
          </div>
        </SceneWrapper>
      );

    case "story-proof":
    case "editorial-lookbook":
      return (
        <SceneWrapper
          palette={palette}
          sceneNumber={scene.sceneNumber}
          sceneLabel={scene.label}
          particleCount={Math.round(18 * styleProfile.energyLevel + 8)}
          particleIntensity={Math.max(0.35, styleProfile.energyLevel)}
          seed={scene.id}
          showSweep={scene.archetype === "editorial-lookbook"}
          sweepStart={26}
          cameraScaleFrom={1.03}
          cameraScaleTo={1.0}
        >
          <div
            style={{
              display: "flex",
              flexDirection: layout.isPortrait
                ? "column"
                : scene.archetype === "editorial-lookbook"
                  ? "row-reverse"
                  : "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: layout.isPortrait ? 40 : 62,
            }}
          >
            <div
              style={{
                flex: layout.isPortrait ? "0 0 auto" : "1 1 50%",
                display: "flex",
                flexDirection: "column",
                gap: layout.isPortrait ? 24 : 30,
              }}
            >
              <AnimatedHeadline
                eyebrow={scene.eyebrow}
                title={scene.headline}
                highlightWords={scene.highlightWords}
                subtitle={scene.body}
                delay={4}
                exitStart={exitStart}
                titleSize={layout.isPortrait ? 68 : 76}
                subtitleSize={layout.isPortrait ? 24 : 23}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={styleProfile.useSerifHighlight}
              />

              {scene.lowerThird ? (
                <div>
                  <LowerThird
                    tag={scene.lowerThird.tag}
                    title={scene.lowerThird.title}
                    subtitle={scene.lowerThird.subtitle}
                    delay={22}
                    exitStart={exitStart}
                    accentColor={palette.highlight}
                    backgroundColor={palette.surfaceGlass}
                    textColor={palette.textPrimary}
                    secondaryColor={palette.textSecondary}
                    scale={layout.isPortrait ? 0.94 : 0.96}
                  />
                </div>
              ) : null}
            </div>

            {activeAsset ? (
              <div
                style={{
                  flex: layout.isPortrait ? "0 0 auto" : "0 0 auto",
                  width: layout.isPortrait ? "78%" : "auto",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <AssetFrame
                  asset={activeAsset}
                  palette={palette}
                  delay={10}
                  height={layout.isPortrait ? undefined : Math.round(layout.innerHeight - 170)}
                  width={layout.isPortrait ? "100%" : undefined}
                  caption={scene.assetCaption}
                  style={layout.isPortrait ? undefined : { aspectRatio: activeAsset.aspectRatio }}
                />
              </div>
            ) : null}
          </div>
        </SceneWrapper>
      );

    case "product-hero":
      return (
        <SceneWrapper
          palette={palette}
          sceneNumber={scene.sceneNumber}
          sceneLabel={scene.label}
          particleCount={22}
          particleIntensity={styleProfile.energyLevel}
          seed={scene.id}
          cameraScaleFrom={1.02}
          cameraScaleTo={1.0}
        >
          <div
            style={{
              display: "flex",
              flexDirection: layout.isPortrait ? "column" : "row",
              alignItems: layout.isPortrait ? "stretch" : "center",
              justifyContent: "space-between",
              gap: layout.isPortrait ? 38 : 58,
            }}
          >
            <div
              style={{
                flex: layout.isPortrait ? "0 0 auto" : "1 1 48%",
                display: "flex",
                flexDirection: "column",
                gap: layout.isPortrait ? 24 : 30,
              }}
            >
              <AnimatedHeadline
                eyebrow={scene.eyebrow}
                title={scene.headline}
                highlightWords={scene.highlightWords}
                subtitle={scene.body}
                delay={4}
                exitStart={exitStart}
                titleSize={layout.isPortrait ? 70 : 78}
                subtitleSize={layout.isPortrait ? 22 : 22}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={styleProfile.useSerifHighlight}
              />

              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 28 }}>
                {scene.metric ? (
                  <AnimatedCounter
                    value={scene.metric.value}
                    prefix={scene.metric.prefix}
                    suffix={scene.metric.suffix}
                    decimals={scene.metric.decimals}
                    label={scene.metric.label}
                    delay={20}
                    fontSize={layout.isPortrait ? 48 : 54}
                    color={palette.textPrimary}
                    accentColor={palette.accent}
                    labelColor={palette.textMuted}
                  />
                ) : null}
                {scene.lowerThird ? (
                  <LowerThird
                    tag={scene.lowerThird.tag}
                    title={scene.lowerThird.title}
                    subtitle={scene.lowerThird.subtitle}
                    delay={26}
                    exitStart={exitStart}
                    accentColor={palette.highlight}
                    backgroundColor={palette.surfaceGlass}
                    textColor={palette.textPrimary}
                    secondaryColor={palette.textSecondary}
                    scale={layout.isPortrait ? 0.9 : 0.92}
                  />
                ) : null}
              </div>
            </div>

            <div style={{ flex: layout.isPortrait ? "0 0 auto" : "1 1 48%", display: "flex", justifyContent: "center" }}>
              <ProductShowcase
                title={scene.headline.toUpperCase()}
                subtitle={scene.productSubtitle ?? "SISTEMA ATIVO"}
                badge={scene.productBadge ?? "LIVE"}
                delay={10}
                accentColor={palette.accent}
                highlightColor={palette.highlight}
                surfaceColor={palette.surfaceGlass}
                intensity={styleProfile.energyLevel}
                isCompact={layout.isPortrait}
                width={layout.isPortrait ? "100%" : 700}
              />
            </div>
          </div>
        </SceneWrapper>
      );

    case "offer-spotlight":
      return (
        <SceneWrapper
          palette={palette}
          sceneNumber={scene.sceneNumber}
          sceneLabel={scene.label}
          particleCount={24}
          particleIntensity={styleProfile.energyLevel}
          seed={scene.id}
          showSweep
          sweepStart={20}
          cameraScaleFrom={1.03}
          cameraScaleTo={1.0}
        >
          <div
            style={{
              display: "flex",
              flexDirection: layout.isPortrait ? "column" : "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: layout.isPortrait ? 40 : 60,
            }}
          >
            <div
              style={{
                flex: layout.isPortrait ? "0 0 auto" : "1 1 50%",
                display: "flex",
                flexDirection: "column",
                alignItems: layout.isPortrait ? "center" : "flex-start",
                textAlign: layout.isPortrait ? "center" : "left",
                gap: 22,
              }}
            >
              <TextReveal delay={2} durationInFrames={16} exitStart={exitStart}>
                <div
                  style={{
                    ...VISUAL_HIERARCHY.eyebrow,
                    fontSize: layout.isPortrait ? 17 : 15,
                    color: palette.highlight,
                  }}
                >
                  {scene.eyebrow}
                </div>
              </TextReveal>

              {scene.metric ? (
                <AnimatedCounter
                  value={scene.metric.value}
                  prefix={scene.metric.prefix}
                  suffix={scene.metric.suffix}
                  decimals={scene.metric.decimals}
                  label={scene.metric.label}
                  delay={8}
                  durationInFrames={32}
                  fontSize={layout.isPortrait ? 96 : 112}
                  color={palette.textPrimary}
                  accentColor={palette.accent}
                  labelColor={palette.highlight}
                  align={layout.isPortrait ? "center" : "left"}
                />
              ) : null}

              <AnimatedHeadline
                title={scene.headline}
                highlightWords={scene.highlightWords}
                subtitle={scene.body}
                delay={14}
                exitStart={exitStart}
                titleSize={layout.isPortrait ? 52 : 58}
                subtitleSize={layout.isPortrait ? 22 : 22}
                align={layout.isPortrait ? "center" : "left"}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={styleProfile.useSerifHighlight}
                showRule={false}
              />
            </div>

            {activeAsset ? (
              <div style={{ flex: layout.isPortrait ? "0 0 auto" : "0 0 44%", width: "100%" }}>
                <AssetFrame
                  asset={activeAsset}
                  palette={palette}
                  delay={12}
                  caption={scene.assetCaption}
                />
              </div>
            ) : null}
          </div>
        </SceneWrapper>
      );

    case "benefits-grid":
    default:
      return (
        <SceneWrapper
          palette={palette}
          sceneNumber={scene.sceneNumber}
          sceneLabel={scene.label}
          particleCount={20}
          particleIntensity={styleProfile.energyLevel * 0.85}
          seed={scene.id}
          showSweep
          sweepStart={36}
          cameraScaleFrom={1.0}
          cameraScaleTo={1.024}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: layout.isPortrait ? 34 : 42 }}>
            <div
              style={{
                display: "flex",
                flexDirection: layout.isPortrait ? "column" : "row",
                justifyContent: "space-between",
                alignItems: layout.isPortrait ? "flex-start" : "flex-end",
                gap: layout.isPortrait ? 24 : 38,
              }}
            >
              <AnimatedHeadline
                eyebrow={scene.eyebrow}
                title={scene.headline}
                highlightWords={scene.highlightWords}
                subtitle={scene.body}
                delay={4}
                exitStart={exitStart}
                titleSize={layout.isPortrait ? 64 : 72}
                subtitleSize={layout.isPortrait ? 22 : 21}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={styleProfile.useSerifHighlight}
                maxWidth={layout.isPortrait ? "100%" : 940}
              />

              {scene.secondaryMetrics && scene.secondaryMetrics.length > 0 ? (
                <div style={{ display: "flex", gap: layout.isPortrait ? 34 : 42, flexShrink: 0 }}>
                  {scene.secondaryMetrics.map((metric, idx) => (
                    <AnimatedCounter
                      key={metric.label}
                      value={metric.value}
                      prefix={metric.prefix}
                      suffix={metric.suffix}
                      decimals={metric.decimals}
                      label={metric.label}
                      delay={16 + idx * 7}
                      fontSize={layout.isPortrait ? 46 : 52}
                      color={palette.textPrimary}
                      accentColor={idx === 0 ? palette.accent : palette.highlight}
                      labelColor={palette.textMuted}
                    />
                  ))}
                </div>
              ) : null}
            </div>

            {scene.cards && scene.cards.length > 0 ? (
              <FeatureCards
                items={scene.cards}
                columns={layout.isPortrait ? 1 : 3}
                delay={20}
                staggerFrames={7}
                accentColor={palette.accent}
                highlightColor={palette.highlight}
                surfaceColor={palette.surfaceGlass}
                compact={layout.isPortrait}
              />
            ) : null}
          </div>
        </SceneWrapper>
      );
  }
};
