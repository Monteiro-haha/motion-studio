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
import { createSeededRng, deriveSeed } from "../engine";
import { resolveSafeZone } from "../layout";
import {
  CallToActionScene,
  CinematicOpeningScene,
  SceneWrapper,
} from "../scenes";
import { getLayoutMetrics, type StudioPalette, VISUAL_HIERARCHY } from "../styles/designSystem";
import { computeTypeRamp } from "../styles/typographyScale";
import type { CreativeStyleProfile, StoryboardScene } from "./types";

export interface CreativeSceneAdapterProps {
  scene: StoryboardScene;
  brandName: string;
  palette: StudioPalette;
  styleProfile: CreativeStyleProfile;
  assets: Record<AssetSlotId, ResolvedAsset>;
  seed?: number;
}

/**
 * Converte um StoryboardScene em UI usando exclusivamente os componentes e
 * presets já existentes da Fase 2 + AssetFrame, aplicando integralmente a
 * Direção de Arte da Fase 1 (MotionGrammar, SurfaceProfile, TypographyScale e seed).
 */
export const CreativeSceneAdapter: React.FC<CreativeSceneAdapterProps> = ({
  scene,
  brandName,
  palette,
  styleProfile,
  assets,
  seed = 7,
}) => {
  const { width, height } = useVideoConfig();
  const layout = getLayoutMetrics(width, height);
  const safeZoneInsets = resolveSafeZone(width, height).titleSafe;
  const { motionGrammar, surface, typographyScale } = styleProfile;
  const ramp = computeTypeRamp(typographyScale, layout.format);

  // Variação sutil e 100% determinística por cena (ex.: direção de drift de câmera).
  const sceneRng = createSeededRng(deriveSeed(seed, scene.id));
  const panSign = sceneRng.next() > 0.5 ? 1 : -1;
  const scenePanX = layout.isPortrait ? 0 : Math.round(motionGrammar.camera.panRangePx * 0.6 * panSign);
  const grainSeed = sceneRng.int(1, 900);

  const exitStart = scene.durationInFrames - (motionGrammar.timing.exitFrames + 6);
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
            serifHighlight: typographyScale.useSerifHighlight,
            surface,
            motionGrammar,
            seedNumber: grainSeed,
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
            serifHighlight: typographyScale.useSerifHighlight,
            surface,
            motionGrammar,
            seedNumber: grainSeed,
          }}
        />
      );

    case "visual-desire":
      return (
        <SceneWrapper
          palette={palette}
          sceneNumber={scene.sceneNumber}
          sceneLabel={scene.label}
          particleIntensity={motionGrammar.energyLevel}
          seed={scene.id}
          seedNumber={grainSeed}
          surface={surface}
          motionGrammar={motionGrammar}
          showSweep
          sweepStart={Math.round(motionGrammar.timing.enterFrames * 0.85)}
          cameraPanX={scenePanX}
          contentInsets={safeZoneInsets}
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
              <TextReveal
                delay={2}
                durationInFrames={motionGrammar.timing.enterFrames}
                exitStart={exitStart}
                exitDuration={motionGrammar.timing.exitFrames}
                easing={motionGrammar.enterEasing}
              >
                <div
                  style={{
                    ...VISUAL_HIERARCHY.eyebrow,
                    fontSize: ramp.eyebrow,
                    letterSpacing: typographyScale.eyebrowTracking,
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
                staggerFrames={motionGrammar.timing.staggerFrames}
                itemDuration={motionGrammar.timing.enterFrames}
                exitStart={exitStart}
                exitDuration={motionGrammar.timing.exitFrames}
                fontSize={Math.round(ramp.hero * 0.84)}
                lineHeight={typographyScale.headlineLineHeight}
                letterSpacing={typographyScale.headlineTracking}
                fontWeight={typographyScale.headlineWeight}
                color={palette.textPrimary}
                accentColor={palette.accent}
                serifHighlight={typographyScale.useSerifHighlight}
                pattern={motionGrammar.staggerPattern}
                easing={motionGrammar.enterEasing}
              />

              {scene.body ? (
                <TextReveal
                  delay={18}
                  durationInFrames={motionGrammar.timing.enterFrames}
                  exitStart={exitStart}
                  exitDuration={motionGrammar.timing.exitFrames}
                  easing={motionGrammar.enterEasing}
                >
                  <div
                    style={{
                      fontSize: ramp.body,
                      lineHeight: typographyScale.bodyLineHeight,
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
          particleIntensity={Math.max(0.32, motionGrammar.energyLevel)}
          seed={scene.id}
          seedNumber={grainSeed}
          surface={surface}
          motionGrammar={motionGrammar}
          showSweep={scene.archetype === "editorial-lookbook"}
          sweepStart={24}
          cameraPanX={scenePanX}
          contentInsets={safeZoneInsets}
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
                titleSize={ramp.headline}
                subtitleSize={ramp.body}
                eyebrowSize={ramp.eyebrow}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={typographyScale.useSerifHighlight}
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
                  flex: "0 0 auto",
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
          particleIntensity={motionGrammar.energyLevel}
          seed={scene.id}
          seedNumber={grainSeed}
          surface={surface}
          motionGrammar={motionGrammar}
          cameraPanX={scenePanX}
          contentInsets={safeZoneInsets}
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
                titleSize={ramp.headline}
                subtitleSize={ramp.body}
                eyebrowSize={ramp.eyebrow}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={typographyScale.useSerifHighlight}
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
                    easing={motionGrammar.enterEasing}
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
                intensity={motionGrammar.energyLevel}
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
          particleIntensity={motionGrammar.energyLevel}
          seed={scene.id}
          seedNumber={grainSeed}
          surface={surface}
          motionGrammar={motionGrammar}
          showSweep
          sweepStart={20}
          cameraPanX={scenePanX}
          contentInsets={safeZoneInsets}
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
              <TextReveal
                delay={2}
                durationInFrames={motionGrammar.timing.enterFrames}
                exitStart={exitStart}
                easing={motionGrammar.enterEasing}
              >
                <div
                  style={{
                    ...VISUAL_HIERARCHY.eyebrow,
                    fontSize: ramp.eyebrow,
                    letterSpacing: typographyScale.eyebrowTracking,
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
                  durationInFrames={Math.round(30 * motionGrammar.timing.tempoMultiplier)}
                  easing={motionGrammar.enterEasing}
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
                titleSize={Math.round(ramp.headline * 0.8)}
                subtitleSize={ramp.body}
                align={layout.isPortrait ? "center" : "left"}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={typographyScale.useSerifHighlight}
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
          particleIntensity={motionGrammar.energyLevel * 0.85}
          seed={scene.id}
          seedNumber={grainSeed}
          surface={surface}
          motionGrammar={motionGrammar}
          showSweep
          sweepStart={36}
          cameraPanX={scenePanX}
          contentInsets={safeZoneInsets}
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
                titleSize={Math.round(ramp.headline * 0.96)}
                subtitleSize={ramp.body}
                eyebrowSize={ramp.eyebrow}
                accentColor={palette.accent}
                color={palette.textPrimary}
                subtitleColor={palette.textSecondary}
                serifHighlight={typographyScale.useSerifHighlight}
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
                      delay={16 + idx * motionGrammar.timing.staggerFrames * 2}
                      easing={motionGrammar.enterEasing}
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
                staggerFrames={motionGrammar.timing.staggerFrames + 3}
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
