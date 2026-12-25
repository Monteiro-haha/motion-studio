import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { CornerBrackets } from "../components/PathAccent";
import { ProgressRail } from "../components/ProgressRail";
import {
  computeSeriesDuration,
  DEFAULT_TRANSITION_FRAMES,
  rangeProgress,
} from "../engine";
import {
  BenefitsOfferScene,
  CallToActionScene,
  CinematicOpeningScene,
  ProductShowcaseScene,
  type SceneDefinition,
  SceneTimeline,
} from "../scenes";
import {
  getLayoutMetrics,
  STUDIO_THEMES,
  Z_INDEX,
} from "../styles/designSystem";

export const DEMO_SCENE_DURATIONS = {
  opening: 138,
  product: 168,
  benefits: 156,
  cta: 132,
} as const;

export const DEMO_TRANSITION_FRAMES = DEFAULT_TRANSITION_FRAMES;

export const MOTION_STUDIO_DEMO_FRAMES = computeSeriesDuration(
  [
    DEMO_SCENE_DURATIONS.opening,
    DEMO_SCENE_DURATIONS.product,
    DEMO_SCENE_DURATIONS.benefits,
    DEMO_SCENE_DURATIONS.cta,
  ],
  [DEMO_TRANSITION_FRAMES, DEMO_TRANSITION_FRAMES, DEMO_TRANSITION_FRAMES],
);

export const motionStudioDemoSchema = z.object({
  theme: z.enum(["obsidian", "graphiteWarm"]),
  brandName: z.string().min(1),
  openingEyebrow: z.string().min(1),
  openingHeadline: z.string().min(1),
  openingTagline: z.string().min(1),
  productTitle: z.string().min(1),
  productHeadline: z.string().min(1),
  ctaHeadline: z.string().min(1),
  ctaButtonLabel: z.string().min(1),
  ctaUrl: z.string().min(1),
});

export type MotionStudioDemoProps = z.infer<typeof motionStudioDemoSchema>;

export const DEFAULT_DEMO_PROPS: MotionStudioDemoProps = {
  theme: "obsidian",
  brandName: "MONTEIRO MOTION STUDIO",
  openingEyebrow: "ENGINE v2.0 • REMOTION + TYPESCRIPT",
  openingHeadline: "Direção de arte em movimento.",
  openingTagline: "MOTION DESIGN PROGRAMÁVEL • 16:9 & 9:16",
  productTitle: "MOTION ENGINE 2.0",
  productHeadline: "Um sistema feito para escalar.",
  ctaHeadline: "Pronto para elevar seu vídeo?",
  ctaButtonLabel: "Iniciar projeto",
  ctaUrl: "github.com/Monteiro-haha/motion-studio",
};

export const MotionStudioDemo: React.FC<MotionStudioDemoProps> = ({
  theme,
  brandName,
  openingEyebrow,
  openingHeadline,
  openingTagline,
  productTitle,
  productHeadline,
  ctaHeadline,
  ctaButtonLabel,
  ctaUrl,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const palette = STUDIO_THEMES[theme];
  const layout = getLayoutMetrics(width, height);

  const scenes: SceneDefinition[] = [
    {
      id: "opening",
      sceneNumber: "01",
      durationInFrames: DEMO_SCENE_DURATIONS.opening,
      content: {
        brandName,
        eyebrow: openingEyebrow,
        headline: openingHeadline,
        highlightWords: ["movimento."],
        tagline: openingTagline,
      },
      render: (props) => (
        <CinematicOpeningScene
          {...props}
          content={props.content as Parameters<typeof CinematicOpeningScene>[0]["content"]}
        />
      ),
      transitionAfter: {
        kind: "shutter",
        durationInFrames: DEMO_TRANSITION_FRAMES,
        accentColor: palette.accent,
      },
    },
    {
      id: "product",
      sceneNumber: "02",
      durationInFrames: DEMO_SCENE_DURATIONS.product,
      content: {
        eyebrow: "ARQUITETURA MODULAR",
        headline: productHeadline,
        highlightWords: ["escalar."],
        subtitle: "Componentes reutilizáveis, animações determinísticas em qualquer frame e exportação H.264 pronta para entrega.",
        productTitle,
        productSubtitle: "CURVA DE INTERPOLAÇÃO",
        productBadge: "30 FPS REAL",
        lowerThirdTag: "SISTEMA DE CENAS",
        lowerThirdTitle: "Entrada • Hold • Saída",
        lowerThirdSubtitle: "12 componentes + 4 presets",
        metricValue: 100,
        metricSuffix: "%",
        metricLabel: "DETERMINÍSTICO",
      },
      render: (props) => (
        <ProductShowcaseScene
          {...props}
          content={props.content as Parameters<typeof ProductShowcaseScene>[0]["content"]}
        />
      ),
      transitionAfter: {
        kind: "diagonal",
        durationInFrames: DEMO_TRANSITION_FRAMES,
        accentColor: palette.highlight,
      },
    },
    {
      id: "benefits",
      sceneNumber: "03",
      durationInFrames: DEMO_SCENE_DURATIONS.benefits,
      content: {
        eyebrow: "DIFERENCIAIS DO ESTÚDIO",
        headline: "Consistência em cada formato.",
        highlightWords: ["cada"],
        subtitle: "Mesmo motor de animação e tokens editoriais adaptados para horizontal e vertical.",
        features: [
          {
            index: "01",
            title: "Motion Engine",
            description: "Curvas bezier, springs, staggers, máscaras e vetores SVG padronizados.",
            metric: "8 módulos",
          },
          {
            index: "02",
            title: "Cenas Reutilizáveis",
            description: "Monte novos vídeos trocando textos, cores, durações e transições.",
            metric: "4 presets",
          },
          {
            index: "03",
            title: "Revisão Rápida",
            description: "Previews leves H.264 otimizados para aprovar cada ajuste no celular.",
            metric: "yuv420p",
          },
        ],
        stats: [
          { value: 12, suffix: "+", label: "COMPONENTES" },
          { value: 2, suffix: "×", label: "FORMATOS" },
        ],
      },
      render: (props) => (
        <BenefitsOfferScene
          {...props}
          content={props.content as Parameters<typeof BenefitsOfferScene>[0]["content"]}
        />
      ),
      transitionAfter: {
        kind: "iris",
        durationInFrames: DEMO_TRANSITION_FRAMES,
        accentColor: palette.accent,
      },
    },
    {
      id: "cta",
      sceneNumber: "04",
      durationInFrames: DEMO_SCENE_DURATIONS.cta,
      content: {
        brandName,
        eyebrow: "PRODUÇÃO PROFISSIONAL",
        headline: ctaHeadline,
        highlightWords: ["elevar"],
        buttonLabel: ctaButtonLabel,
        urlText: ctaUrl,
        helperText: "PRONTO PARA 16:9 FULL HD & 9:16 VERTICAL",
      },
      render: (props) => (
        <CallToActionScene
          {...props}
          content={props.content as Parameters<typeof CallToActionScene>[0]["content"]}
        />
      ),
    },
  ];

  // Suaviza levemente o encerramento global nos últimos 14 frames.
  const globalFadeOut = 1 - rangeProgress(frame, durationInFrames - 14, durationInFrames, "inOutCubic");

  // Posições exatas dos cortes na barra de progresso.
  const beats = [
    (DEMO_SCENE_DURATIONS.opening - DEMO_TRANSITION_FRAMES) / durationInFrames,
    (DEMO_SCENE_DURATIONS.opening + DEMO_SCENE_DURATIONS.product - 2 * DEMO_TRANSITION_FRAMES) /
      durationInFrames,
    (DEMO_SCENE_DURATIONS.opening +
      DEMO_SCENE_DURATIONS.product +
      DEMO_SCENE_DURATIONS.benefits -
      3 * DEMO_TRANSITION_FRAMES) /
      durationInFrames,
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bg,
        opacity: globalFadeOut,
      }}
    >
      <SceneTimeline
        scenes={scenes}
        palette={palette}
        width={width}
        height={height}
      />

      {/* Moldura técnica e barra de progresso persistentes */}
      <div style={{ position: "absolute", inset: 0, zIndex: Z_INDEX.hud, pointerEvents: "none" }}>
        <CornerBrackets
          width={width}
          height={height}
          top={layout.safeArea.top - 16}
          right={layout.safeArea.right - 16}
          bottom={layout.safeArea.bottom - 16}
          left={layout.safeArea.left - 16}
          size={layout.isPortrait ? 26 : 22}
          delay={2}
        />

        <div
          style={{
            position: "absolute",
            bottom: layout.safeArea.bottom,
            left: layout.safeArea.left,
            right: layout.safeArea.right,
          }}
        >
          <ProgressRail
            leftLabel={brandName}
            beats={beats}
            fontSize={layout.isPortrait ? 15 : 13}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
