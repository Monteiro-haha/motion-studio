import {
  type SceneGraphNode,
  type SceneGraphV1,
  sceneGraphV1Schema,
} from "../../schema/sceneGraph.schema";
import { generateCreativePlan } from "../director";
import type { CampaignBrief } from "../types";
import { enforceVisualVariety } from "../varietyGuard";
import { buildSceneGraphFromPlan } from "./sceneGraphBuilder";

export interface FallbackGuardResult {
  readonly graph: SceneGraphV1;
  readonly usedFallback: boolean;
  readonly warnings: readonly string[];
}

const VALID_LAYOUTS = new Set<SceneGraphNode["layout"]>([
  "editorial-split",
  "full-bleed-hero",
  "swiss-poster",
  "framed-showcase",
  "modular-bento",
  "minimalist-focus",
]);

const VALID_TRANSITIONS = new Set<NonNullable<SceneGraphNode["transitionAfter"]>["kind"]>([
  "shutter",
  "diagonal",
  "iris",
  "slide-left",
  "slide-up",
  "fade",
  "wipe-right",
  "whip-pan",
  "zoom-through",
  "match-cut",
]);

const VALID_CAMERAS = new Set<SceneGraphNode["camera"]>([
  "push-in",
  "pull-out",
  "pan-left",
  "pan-right",
]);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const truncate = (value: unknown, max: number, fallback: string, warn: () => void): string => {
  if (typeof value !== "string" || value.trim().length === 0) {
    warn();
    return fallback;
  }
  const clean = value.trim();
  if (clean.length > max) {
    warn();
    return `${clean.slice(0, max - 1)}…`;
  }
  return clean;
};

const safeHex = (value: unknown, fallback: string, warn: () => void): string => {
  if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim();
  }
  warn();
  return fallback;
};

const clampInt = (value: unknown, min: number, max: number, fallback: number, warn: () => void): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    warn();
    return fallback;
  }
  const rounded = Math.round(value);
  if (rounded < min || rounded > max) {
    warn();
    return Math.min(max, Math.max(min, rounded));
  }
  return rounded;
};

/**
 * Sanitizador e guarda de fallback para saídas futuras de LLM/VLM.
 * - JSON válido -> preserva diretamente.
 * - JSON parcial / textos gigantes / cores inválidas / layouts inexistentes -> corrige com avisos.
 * - Entrada malformada -> fallback completo e seguro para o motor determinístico.
 */
export const sanitizeSceneGraph = (
  rawInput: unknown,
  fallbackBrief: CampaignBrief,
): FallbackGuardResult => {
  const warnings: string[] = [];

  // Caminho rápido: JSON já válido no contrato SceneGraph v1.
  const direct = sceneGraphV1Schema.safeParse(rawInput);
  if (direct.success) {
    const guarded = enforceVisualVariety(
      direct.data.scenes.map((s) => ({
        id: s.id,
        layout: s.layout,
        camera: s.camera,
        transitionAfter: s.transitionAfter?.kind,
      })),
    );
    guarded.adjustments.forEach((adj) =>
      warnings.push(`VarietyGuard ajustou ${adj.sceneId}.${adj.field}: ${adj.from} → ${adj.to}`),
    );
    return {
      graph: {
        ...direct.data,
        scenes: direct.data.scenes.map((scene, idx) => ({
          ...scene,
          layout: guarded.scenes[idx].layout,
          camera: guarded.scenes[idx].camera,
          transitionAfter:
            scene.transitionAfter && guarded.scenes[idx].transitionAfter
              ? { ...scene.transitionAfter, kind: guarded.scenes[idx].transitionAfter }
              : scene.transitionAfter,
        })),
      },
      usedFallback: false,
      warnings,
    };
  }

  const fallbackPlan = generateCreativePlan(fallbackBrief);
  const fallbackGraph = buildSceneGraphFromPlan(fallbackPlan);

  if (!isObject(rawInput) || !Array.isArray(rawInput.scenes) || rawInput.scenes.length === 0) {
    warnings.push("Entrada SceneGraph malformada ou sem cenas; aplicado fallback determinístico completo.");
    return { graph: fallbackGraph, usedFallback: true, warnings };
  }

  const rawScenes = rawInput.scenes;
  const sanitizedScenes: SceneGraphNode[] = rawScenes.slice(0, 12).map((rawScene, idx) => {
    const fb = fallbackGraph.scenes[Math.min(idx, fallbackGraph.scenes.length - 1)];
    if (!isObject(rawScene)) {
      warnings.push(`Cena #${idx + 1} inválida; substituída pelo fallback.`);
      return fb;
    }

    const layoutRaw = typeof rawScene.layout === "string" ? rawScene.layout : "";
    const layout: SceneGraphNode["layout"] = VALID_LAYOUTS.has(layoutRaw as SceneGraphNode["layout"])
      ? (layoutRaw as SceneGraphNode["layout"])
      : (() => {
          warnings.push(`Cena #${idx + 1}: layout "${layoutRaw}" inválido; usando "${fb.layout}".`);
          return fb.layout;
        })();

    const cameraRaw = typeof rawScene.camera === "string" ? rawScene.camera : "";
    const camera: SceneGraphNode["camera"] = VALID_CAMERAS.has(cameraRaw as SceneGraphNode["camera"])
      ? (cameraRaw as SceneGraphNode["camera"])
      : (() => {
          warnings.push(`Cena #${idx + 1}: câmera "${cameraRaw}" inválida; usando "${fb.camera}".`);
          return fb.camera;
        })();

    const rawTransition = isObject(rawScene.transitionAfter) ? rawScene.transitionAfter : undefined;
    let transitionAfter = fb.transitionAfter;
    if (rawTransition) {
      const kindRaw = typeof rawTransition.kind === "string" ? rawTransition.kind : "";
      const kind = VALID_TRANSITIONS.has(kindRaw as NonNullable<SceneGraphNode["transitionAfter"]>["kind"])
        ? (kindRaw as NonNullable<SceneGraphNode["transitionAfter"]>["kind"])
        : (() => {
            warnings.push(`Cena #${idx + 1}: transição "${kindRaw}" inválida; usando "fade".`);
            return "fade" as const;
          })();
      transitionAfter = {
        kind,
        durationInFrames: clampInt(rawTransition.durationInFrames, 6, 36, 16, () =>
          warnings.push(`Cena #${idx + 1}: duração de transição ajustada para faixa segura (6–36f).`),
        ),
      };
    }

    const roleRaw = rawScene.role;
    const validRoles: readonly SceneGraphNode["role"][] = [
      "HOOK",
      "CONTEXT",
      "HERO_PRODUCT",
      "FEATURE_PROOF",
      "OFFER",
      "CTA",
    ];
    const role = validRoles.includes(roleRaw as SceneGraphNode["role"])
      ? (roleRaw as SceneGraphNode["role"])
      : fb.role;

    const energyRaw = rawScene.energy;
    const energy: SceneGraphNode["energy"] =
      energyRaw === "low" || energyRaw === "medium" || energyRaw === "high"
        ? energyRaw
        : fb.energy;

    return {
      id: typeof rawScene.id === "string" && rawScene.id.trim() ? rawScene.id.trim() : `ai-scene-${idx + 1}`,
      role,
      layout,
      camera,
      energy,
      durationInFrames: clampInt(rawScene.durationInFrames, 60, 300, fb.durationInFrames, () =>
        warnings.push(`Cena #${idx + 1}: durationInFrames ajustada para faixa segura (60–300f).`),
      ),
      eyebrow:
        rawScene.eyebrow !== undefined
          ? truncate(rawScene.eyebrow, 80, fb.eyebrow ?? "", () =>
              warnings.push(`Cena #${idx + 1}: eyebrow truncado/ajustado (max 80).`),
            )
          : fb.eyebrow,
      headline: truncate(rawScene.headline, 120, fb.headline, () =>
        warnings.push(`Cena #${idx + 1}: headline truncada/ajustada (max 120).`),
      ),
      body:
        rawScene.body !== undefined
          ? truncate(rawScene.body, 260, fb.body ?? "", () =>
              warnings.push(`Cena #${idx + 1}: body truncado/ajustado (max 260).`),
            )
          : fb.body,
      ctaLabel:
        rawScene.ctaLabel !== undefined
          ? truncate(rawScene.ctaLabel, 48, fb.ctaLabel ?? fallbackBrief.ctaLabel, () =>
              warnings.push(`Cena #${idx + 1}: ctaLabel truncado/ajustado (max 48).`),
            )
          : fb.ctaLabel,
      transitionAfter: idx < Math.min(rawScenes.length, 12) - 1 ? transitionAfter : undefined,
    };
  });

  const guarded = enforceVisualVariety(
    sanitizedScenes.map((s) => ({
      id: s.id,
      layout: s.layout,
      camera: s.camera,
      transitionAfter: s.transitionAfter?.kind,
    })),
  );
  guarded.adjustments.forEach((adj) =>
    warnings.push(`VarietyGuard ajustou ${adj.sceneId}.${adj.field}: ${adj.from} → ${adj.to}`),
  );

  const repaired: SceneGraphV1 = {
    schemaVersion: "1.0",
    seed: fallbackGraph.seed,
    brandName: truncate(rawInput.brandName, 80, fallbackGraph.brandName, () =>
      warnings.push("brandName ajustado para valor seguro."),
    ),
    styleId: fallbackGraph.styleId,
    aspectRatio:
      rawInput.aspectRatio === "16:9" || rawInput.aspectRatio === "9:16"
        ? rawInput.aspectRatio
        : fallbackGraph.aspectRatio,
    fps: fallbackGraph.fps,
    width: fallbackGraph.width,
    height: fallbackGraph.height,
    accentColor: safeHex(rawInput.accentColor, fallbackGraph.accentColor, () =>
      warnings.push("accentColor inválido; aplicado fallback."),
    ),
    backgroundColor: safeHex(rawInput.backgroundColor, fallbackGraph.backgroundColor, () =>
      warnings.push("backgroundColor inválido; aplicado fallback."),
    ),
    scenes: sanitizedScenes.map((scene, idx) => ({
      ...scene,
      layout: guarded.scenes[idx].layout,
      camera: guarded.scenes[idx].camera,
      transitionAfter:
        scene.transitionAfter && guarded.scenes[idx].transitionAfter
          ? { ...scene.transitionAfter, kind: guarded.scenes[idx].transitionAfter }
          : scene.transitionAfter,
    })),
  };

  return {
    graph: repaired,
    usedFallback: false,
    warnings,
  };
};
