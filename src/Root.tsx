import { Composition, Folder } from "remotion";
import {
  AICreativeAd,
  aiCreativeAdSchema,
  calculateAICreativeAdMetadata,
  DEFAULT_AI_AD_PROPS,
} from "./compositions/AICreativeAd";
import {
  DEFAULT_DEMO_PROPS,
  MOTION_STUDIO_DEMO_FRAMES,
  MotionStudioDemo,
  motionStudioDemoSchema,
} from "./compositions/MotionStudioDemo";
import {
  DEFAULT_DOM_PELLO_PROPS,
  DOM_PELLO_DURATION_FRAMES,
  DomPelloAd,
  domPelloAdSchema,
} from "./compositions/DomPelloAd";
import {
  DEFAULT_DOM_PELLO_BOLD_PROPS,
  DOM_PELLO_BOLD_DURATION_FRAMES,
  DomPelloBoldAd,
  domPelloBoldSchema,
} from "./compositions/DomPelloBoldAd";
import {
  DEFAULT_SHOWCASE_PROPS,
  StudioShowcase,
  studioShowcaseSchema,
} from "./compositions/StudioShowcase";
import { FORMAT_PRESETS, secondsToFrames } from "./utils/format";

const SHOWCASE_DURATION_SECONDS = 6;

export const RemotionRoot: React.FC = () => {
  const landscape = FORMAT_PRESETS.landscape;
  const portrait = FORMAT_PRESETS.portrait;

  return (
    <>
      {/* Fase 4 — Composição dinâmica do Diretor Criativo */}
      <Composition
        id="AI-Creative-Ad"
        component={AICreativeAd}
        schema={aiCreativeAdSchema}
        calculateMetadata={calculateAICreativeAdMetadata}
        durationInFrames={480}
        fps={landscape.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={DEFAULT_AI_AD_PROPS}
      />

      {/* Fase 2 — Demonstração principal do Motor Profissional (18s, 16:9) */}
      <Composition
        id="MotionStudio-Demo"
        component={MotionStudioDemo}
        schema={motionStudioDemoSchema}
        durationInFrames={MOTION_STUDIO_DEMO_FRAMES}
        fps={landscape.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={DEFAULT_DEMO_PROPS}
      />

      {/* Fase 1 — Preservada intacta */}
      <Composition
        id="StudioShowcase-16x9"
        component={StudioShowcase}
        schema={studioShowcaseSchema}
        durationInFrames={secondsToFrames(SHOWCASE_DURATION_SECONDS, landscape.fps)}
        fps={landscape.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={DEFAULT_SHOWCASE_PROPS}
      />

      {/* Fase 4 — 3 briefings demonstrativos distintos */}
      <Folder name="Creative-Director-Demos">
        <Composition
          id="AI-Creative-Ad-Restaurante"
          component={AICreativeAd}
          schema={aiCreativeAdSchema}
          calculateMetadata={calculateAICreativeAdMetadata}
          durationInFrames={480}
          fps={portrait.fps}
          width={portrait.width}
          height={portrait.height}
          defaultProps={{ preset: "restaurant" }}
        />
        <Composition
          id="AI-Creative-Ad-Moda"
          component={AICreativeAd}
          schema={aiCreativeAdSchema}
          calculateMetadata={calculateAICreativeAdMetadata}
          durationInFrames={480}
          fps={landscape.fps}
          width={landscape.width}
          height={landscape.height}
          defaultProps={{ preset: "fashion" }}
        />
        <Composition
          id="AI-Creative-Ad-Tech"
          component={AICreativeAd}
          schema={aiCreativeAdSchema}
          calculateMetadata={calculateAICreativeAdMetadata}
          durationInFrames={480}
          fps={landscape.fps}
          width={landscape.width}
          height={landscape.height}
          defaultProps={{ preset: "technology" }}
        />
      </Folder>

      {/* Versões agrupadas por formato para escalar o estúdio com organização */}
      <Folder name="Vertical-9x16">
        <Composition
          id="DomPello-Bold-9x16"
          component={DomPelloBoldAd}
          schema={domPelloBoldSchema}
          durationInFrames={DOM_PELLO_BOLD_DURATION_FRAMES}
          fps={portrait.fps}
          width={portrait.width}
          height={portrait.height}
          defaultProps={DEFAULT_DOM_PELLO_BOLD_PROPS}
        />
        <Composition
          id="DomPello-9x16"
          component={DomPelloAd}
          schema={domPelloAdSchema}
          durationInFrames={DOM_PELLO_DURATION_FRAMES}
          fps={portrait.fps}
          width={portrait.width}
          height={portrait.height}
          defaultProps={DEFAULT_DOM_PELLO_PROPS}
        />
        <Composition
          id="AI-Creative-Ad-9x16"
          component={AICreativeAd}
          schema={aiCreativeAdSchema}
          calculateMetadata={calculateAICreativeAdMetadata}
          durationInFrames={480}
          fps={portrait.fps}
          width={portrait.width}
          height={portrait.height}
          defaultProps={{ preset: "restaurant", aspectRatioOverride: "9:16" }}
        />
        <Composition
          id="MotionStudio-Demo-9x16"
          component={MotionStudioDemo}
          schema={motionStudioDemoSchema}
          durationInFrames={MOTION_STUDIO_DEMO_FRAMES}
          fps={portrait.fps}
          width={portrait.width}
          height={portrait.height}
          defaultProps={DEFAULT_DEMO_PROPS}
        />
        <Composition
          id="StudioShowcase-9x16"
          component={StudioShowcase}
          schema={studioShowcaseSchema}
          durationInFrames={secondsToFrames(SHOWCASE_DURATION_SECONDS, portrait.fps)}
          fps={portrait.fps}
          width={portrait.width}
          height={portrait.height}
          defaultProps={DEFAULT_SHOWCASE_PROPS}
        />
      </Folder>
    </>
  );
};
