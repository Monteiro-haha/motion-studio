import { AbsoluteFill, type CalculateMetadataFunction, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { CornerBrackets } from "../components/PathAccent";
import { ProgressRail } from "../components/ProgressRail";
import {
  campaignBriefSchema,
  DEMO_BRIEFS,
  generateCreativePlan,
  planCreativeScenes,
} from "../creative-director";
import { rangeProgress } from "../engine";
import { DebugOverlay } from "../layout";
import { SceneTimeline } from "../scenes";
import { getLayoutMetrics, Z_INDEX } from "../styles/designSystem";

export const aiCreativeAdSchema = z.object({
  /** Preset demonstrativo caso um briefing customizado não seja passado. */
  preset: z.enum(["restaurant", "fashion", "technology"]),
  /** Briefing publicitário completo e tipado (opcional; sobrescreve o preset). */
  brief: campaignBriefSchema.optional(),
  /** Sobrescreve manualmente a proporção (16:9 ou 9:16). */
  aspectRatioOverride: z.enum(["16:9", "9:16"]).optional(),
  /** Sobrescreve o estilo de direção de arte (útil para comparação lado a lado). */
  styleOverride: z
    .enum([
      "cinematic",
      "editorial",
      "minimalist",
      "luxury",
      "bold-commercial",
      "kinetic-typography",
      "tech-futuristic",
    ])
    .optional(),
  /** Exibe grade editorial (12/6 colunas) e safe zones da plataforma para inspeção. */
  debugOverlay: z.boolean().optional(),
});

export type AICreativeAdProps = z.infer<typeof aiCreativeAdSchema>;

export const DEFAULT_AI_AD_PROPS: AICreativeAdProps = {
  preset: "technology",
};

const resolveBriefFromProps = (props: AICreativeAdProps) => {
  const baseBrief = props.brief ?? DEMO_BRIEFS[props.preset];
  return {
    ...baseBrief,
    ...(props.aspectRatioOverride ? { aspectRatioOverride: props.aspectRatioOverride } : {}),
    ...(props.styleOverride ? { preferredStyle: props.styleOverride } : {}),
  };
};

/** Calcula dinamicamente duração e dimensões da composição a partir do plano criativo. */
export const calculateAICreativeAdMetadata: CalculateMetadataFunction<AICreativeAdProps> = ({
  props,
}) => {
  const plan = generateCreativePlan(resolveBriefFromProps(props));
  return {
    durationInFrames: plan.totalDurationInFrames,
    fps: plan.fps,
    width: plan.width,
    height: plan.height,
  };
};

export const AICreativeAd: React.FC<AICreativeAdProps> = (props) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const brief = resolveBriefFromProps(props);
  const plan = generateCreativePlan(brief);
  const planned = planCreativeScenes(plan, width, height);
  const layout = getLayoutMetrics(width, height);

  const globalFadeOut =
    1 - rangeProgress(frame, durationInFrames - 12, durationInFrames, "inOutCubic");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: plan.palette.bg,
        opacity: globalFadeOut,
      }}
    >
      <SceneTimeline
        scenes={planned.scenes}
        palette={plan.palette}
        width={width}
        height={height}
      />

      {/* Moldura técnica e barra de progresso persistentes */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: Z_INDEX.hud,
          pointerEvents: "none",
        }}
      >
        <CornerBrackets
          width={width}
          height={height}
          top={layout.safeArea.top - 16}
          right={layout.safeArea.right - 16}
          bottom={layout.safeArea.bottom - 16}
          left={layout.safeArea.left - 16}
          size={layout.isPortrait ? 26 : 22}
          delay={2}
          color={plan.palette.borderStrong}
          accentColor={plan.palette.accent}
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
            leftLabel={`${plan.brief.brandName} · ${plan.style.label}`}
            beats={planned.beatMarkers}
            fontSize={layout.isPortrait ? 15 : 13}
            accentColor={plan.palette.accent}
          />
        </div>
      </div>

      <DebugOverlay
        enabled={Boolean(props.debugOverlay)}
        platformHint={plan.brief.targetPlatform}
        label={plan.style.label}
      />
    </AbsoluteFill>
  );
};
