import type { SceneGraphNode, SceneGraphV1 } from "../../schema/sceneGraph.schema";
import { mapArchetypeToNarrativeRole } from "../narrativeArcs";
import { computePacedTiming } from "../pacingEngine";
import type { CreativePlan, StoryboardScene } from "../types";
import { enforceVisualVariety } from "../varietyGuard";

const inferLayoutForStoryboard = (
  scene: StoryboardScene,
): SceneGraphNode["layout"] => {
  switch (scene.archetype) {
    case "visual-desire":
      return "full-bleed-hero";
    case "editorial-lookbook":
      return "framed-showcase";
    case "product-hero":
    case "story-proof":
      return "editorial-split";
    case "benefits-grid":
      return "modular-bento";
    case "offer-spotlight":
      return "framed-showcase";
    case "opening-hook":
      return "swiss-poster";
    case "cta-finale":
    default:
      return "minimalist-focus";
  }
};

const parseFocalPoint = (raw?: string): { x: number; y: number } => {
  if (!raw) return { x: 0.5, y: 0.5 };
  const parts = raw.trim().split(/\s+/);
  const parsePct = (token: string | undefined): number => {
    if (!token) return 0.5;
    if (token === "left" || token === "top") return 0.2;
    if (token === "right" || token === "bottom") return 0.8;
    const match = /^(\d+(?:\.\d+)?)%$/.exec(token);
    if (match) return Math.min(1, Math.max(0, Number(match[1]) / 100));
    return 0.5;
  };
  return { x: parsePct(parts[0]), y: parsePct(parts[1]) };
};

/**
 * Converte um CreativePlan determinístico em SceneGraph v1 serializável
 * (100% compatível com o formato que um futuro LLM deverá produzir).
 */
export const buildSceneGraphFromPlan = (plan: CreativePlan): SceneGraphV1 => {
  const rawSignatures = plan.scenes.map((scene, idx) => ({
    id: scene.id,
    layout: inferLayoutForStoryboard(scene),
    camera: (["push-in", "pan-left", "pull-out", "pan-right"] as const)[idx % 4],
    transitionAfter: scene.transitionAfter?.kind,
  }));

  const guarded = enforceVisualVariety(rawSignatures, undefined, plan.style.transitions);

  const nodes: SceneGraphNode[] = plan.scenes.map((scene, idx) => {
    const sig = guarded.scenes[idx];
    const role = mapArchetypeToNarrativeRole(scene.archetype);
    const words = `${scene.headline} ${scene.body ?? ""}`.split(/\s+/).length;
    const paced = computePacedTiming(
      role,
      words,
      plan.style.motionGrammar.timing.tempoMultiplier,
      plan.fps,
    );

    const slotItem = scene.assetSlot ? plan.brief.assets?.[scene.assetSlot] : undefined;

    return {
      id: scene.id,
      role,
      layout: sig.layout,
      camera: sig.camera,
      energy: paced.energy,
      durationInFrames: scene.durationInFrames,
      eyebrow: scene.eyebrow.slice(0, 80),
      headline: scene.headline.slice(0, 120),
      body: scene.body ? scene.body.slice(0, 260) : undefined,
      ctaLabel: scene.ctaButtonLabel ? scene.ctaButtonLabel.slice(0, 48) : undefined,
      assets: scene.assetSlot
        ? [
            {
              slot: scene.assetSlot,
              kind: slotItem?.kind ?? "image",
              label: (slotItem?.label ?? scene.assetCaption ?? "Asset").slice(0, 120),
              src: slotItem?.src,
              focalPoint: parseFocalPoint(slotItem?.focalPoint),
            },
          ]
        : undefined,
      transitionAfter:
        sig.transitionAfter && scene.transitionAfter
          ? {
              kind: sig.transitionAfter,
              durationInFrames: Math.min(
                36,
                Math.max(6, scene.transitionAfter.durationInFrames),
              ),
            }
          : undefined,
    };
  });

  return {
    schemaVersion: "1.0",
    seed: plan.seed,
    brandName: plan.brief.brandName.slice(0, 80),
    styleId: plan.style.id,
    aspectRatio: plan.direction.targetAspectRatio,
    fps: plan.fps,
    width: plan.width,
    height: plan.height,
    accentColor: /^#[0-9a-fA-F]{6}$/.test(plan.palette.accent)
      ? plan.palette.accent
      : "#FF4D2E",
    backgroundColor: /^#[0-9a-fA-F]{6}$/.test(plan.palette.bg)
      ? plan.palette.bg
      : "#080A0D",
    scenes: nodes,
  };
};
