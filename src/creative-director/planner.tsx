import { type AssetSlotId, type ResolvedAsset, resolveManifest } from "../assets";
import type { SceneDefinition } from "../scenes";
import { CATEGORY_PLAYBOOKS } from "./playbooks";
import { CreativeSceneAdapter } from "./CreativeSceneAdapter";
import type { CreativePlan, StoryboardScene } from "./types";

export interface PlannedCampaign {
  readonly scenes: readonly SceneDefinition<StoryboardScene>[];
  readonly assets: Record<AssetSlotId, ResolvedAsset>;
  readonly beatMarkers: readonly number[];
}

/**
 * Converte um CreativePlan em SceneDefinition[] compatível com o SceneTimeline
 * da Fase 2, resolvendo assets e marcadores de transição sem duplicar componentes.
 */
export const planCreativeScenes = (
  plan: CreativePlan,
  width: number,
  height: number,
): PlannedCampaign => {
  const isPortrait = height > width;
  const playbook = CATEGORY_PLAYBOOKS[plan.direction.businessCategory];
  const assets = resolveManifest(
    plan.brief.assets,
    {
      logo: plan.brief.brandName,
      ...playbook.defaultAssetLabels,
    },
    isPortrait,
  );

  const scenes: SceneDefinition<StoryboardScene>[] = plan.scenes.map((scene) => ({
    id: scene.id,
    sceneNumber: scene.sceneNumber,
    durationInFrames: scene.durationInFrames,
    content: scene,
    render: ({ content, palette }) => (
      <CreativeSceneAdapter
        scene={content}
        brandName={plan.brief.brandName}
        palette={palette}
        styleProfile={plan.style}
        assets={assets}
        seed={plan.seed}
      />
    ),
    transitionAfter: scene.transitionAfter
      ? {
          kind: scene.transitionAfter.kind,
          durationInFrames: scene.transitionAfter.durationInFrames,
          accentColor: plan.palette.accent,
        }
      : undefined,
  }));

  // Calcula posições exatas dos cortes na barra de progresso global.
  const beatMarkers: number[] = [];
  let cursor = 0;
  for (let i = 0; i < plan.scenes.length - 1; i++) {
    const scene = plan.scenes[i];
    const overlap = scene.transitionAfter?.durationInFrames ?? 0;
    cursor += scene.durationInFrames - overlap;
    beatMarkers.push(cursor / Math.max(1, plan.totalDurationInFrames));
  }

  return { scenes, assets, beatMarkers };
};
