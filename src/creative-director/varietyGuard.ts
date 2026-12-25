import type { CameraDirection } from "../components/motion";
import type { StudioTransitionKind } from "../engine";
import type { LayoutArchetypeId } from "../layout";

export interface SceneVisualSignature {
  readonly id: string;
  readonly layout: LayoutArchetypeId;
  readonly camera: CameraDirection;
  readonly transitionAfter?: StudioTransitionKind;
}

export interface VarietyAdjustment {
  readonly sceneId: string;
  readonly field: "layout" | "camera" | "transitionAfter";
  readonly from: string;
  readonly to: string;
  readonly reason: string;
}

export interface VarietyGuardResult {
  readonly scenes: readonly SceneVisualSignature[];
  readonly adjustments: readonly VarietyAdjustment[];
}

const CAMERA_CYCLE: readonly CameraDirection[] = [
  "push-in",
  "pan-left",
  "pull-out",
  "pan-right",
];

const LAYOUT_FALLBACKS: readonly LayoutArchetypeId[] = [
  "editorial-split",
  "framed-showcase",
  "swiss-poster",
  "modular-bento",
  "minimalist-focus",
  "full-bleed-hero",
];

const TRANSITION_FALLBACKS: readonly StudioTransitionKind[] = [
  "diagonal",
  "wipe-right",
  "iris",
  "match-cut",
  "shutter",
  "fade",
];

/**
 * Motor determinístico anti-repetição: impede que cenas consecutivas compartilhem
 * o mesmo arquétipo de layout, direção de câmera ou transição.
 */
export const enforceVisualVariety = (
  input: readonly SceneVisualSignature[],
  preferredLayouts: readonly LayoutArchetypeId[] = LAYOUT_FALLBACKS,
  preferredTransitions: readonly StudioTransitionKind[] = TRANSITION_FALLBACKS,
): VarietyGuardResult => {
  const output: SceneVisualSignature[] = [];
  const adjustments: VarietyAdjustment[] = [];

  for (let i = 0; i < input.length; i++) {
    const current = input[i];
    const prev = output[i - 1];

    let layout = current.layout;
    let camera = current.camera;
    let transitionAfter = current.transitionAfter;

    if (prev) {
      if (layout === prev.layout) {
        const replacement =
          preferredLayouts.find((cand) => cand !== prev.layout) ??
          LAYOUT_FALLBACKS.find((cand) => cand !== prev.layout) ??
          layout;
        if (replacement !== layout) {
          adjustments.push({
            sceneId: current.id,
            field: "layout",
            from: layout,
            to: replacement,
            reason: `Layout "${layout}" repetido na cena anterior (${prev.id}).`,
          });
          layout = replacement;
        }
      }

      if (camera === prev.camera) {
        const replacement =
          CAMERA_CYCLE.find((cand) => cand !== prev.camera) ?? "pan-left";
        adjustments.push({
          sceneId: current.id,
          field: "camera",
          from: camera,
          to: replacement,
          reason: `Direção de câmera "${camera}" repetida na cena anterior (${prev.id}).`,
        });
        camera = replacement;
      }

      if (transitionAfter && prev.transitionAfter && transitionAfter === prev.transitionAfter) {
        const replacement =
          preferredTransitions.find((cand) => cand !== prev.transitionAfter) ??
          TRANSITION_FALLBACKS.find((cand) => cand !== prev.transitionAfter) ??
          transitionAfter;
        if (replacement !== transitionAfter) {
          adjustments.push({
            sceneId: current.id,
            field: "transitionAfter",
            from: transitionAfter,
            to: replacement,
            reason: `Transição "${transitionAfter}" repetida consecutivamente (${prev.id}).`,
          });
          transitionAfter = replacement;
        }
      }
    }

    output.push({
      id: current.id,
      layout,
      camera,
      transitionAfter,
    });
  }

  return { scenes: output, adjustments };
};
