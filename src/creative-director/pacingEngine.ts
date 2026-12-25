import type { NarrativeRole } from "./narrativeArcs";

export type PacingEnergy = "low" | "medium" | "high";

export interface PacedSceneTiming {
  readonly role: NarrativeRole;
  readonly energy: PacingEnergy;
  readonly durationInFrames: number;
  readonly energyMultiplier: number;
}

const ROLE_ENERGY: Record<NarrativeRole, PacingEnergy> = {
  HOOK: "high",
  CONTEXT: "low",
  HERO_PRODUCT: "medium",
  FEATURE_PROOF: "high",
  OFFER: "high",
  CTA: "medium",
};

const ROLE_BASE_FRAMES: Record<NarrativeRole, number> = {
  /** Gancho ágil nos primeiros 2.5–3s para retenção mobile. */
  HOOK: 92,
  /** Respiro confortável para absorver história ou lookbook. */
  CONTEXT: 140,
  /** Tempo de contemplação equilibrado no produto hero. */
  HERO_PRODUCT: 146,
  /** Ritmo dinâmico para prova/benefícios. */
  FEATURE_PROOF: 132,
  /** Impacto direto no preço/condição. */
  OFFER: 112,
  /** Fechamento firme sem arrastar. */
  CTA: 116,
};

/**
 * Calcula duração não uniforme por papel narrativo, densidade de texto e
 * ritmo da MotionGrammar (respeitando leitura confortável em 30 fps).
 */
export const computePacedTiming = (
  role: NarrativeRole,
  wordCount: number,
  tempoMultiplier: number,
  fps = 30,
  externalTtsDurationSec?: number,
): PacedSceneTiming => {
  const energy = ROLE_ENERGY[role];
  const energyMultiplier = energy === "high" ? 1.1 : energy === "medium" ? 0.92 : 0.72;

  if (typeof externalTtsDurationSec === "number" && externalTtsDurationSec > 0) {
    return {
      role,
      energy,
      durationInFrames: Math.max(60, Math.round(externalTtsDurationSec * fps + 18)),
      energyMultiplier,
    };
  }

  const readingBonus = Math.min(48, Math.max(0, (wordCount - 6) * 3.0));
  const raw = (ROLE_BASE_FRAMES[role] + readingBonus) * tempoMultiplier;
  // Hook sempre enxuto para entregar impacto visual rápido nos primeiros segundos.
  const minFrames = role === "HOOK" ? 78 : 96;
  const maxFrames = role === "HOOK" ? 132 : 200;

  return {
    role,
    energy,
    durationInFrames: Math.max(minFrames, Math.min(maxFrames, Math.round(raw))),
    energyMultiplier,
  };
};
