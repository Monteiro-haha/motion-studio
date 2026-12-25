import { createGridSystem } from "./gridSystem";
import {
  LAYOUT_ARCHETYPES,
  type LayoutArchetypeId,
  type LayoutRegions,
} from "./layoutArchetypes";

export interface LayoutRequest {
  readonly width: number;
  readonly height: number;
  readonly role:
    | "hook"
    | "visual-desire"
    | "lookbook"
    | "product-hero"
    | "story-proof"
    | "benefits"
    | "offer"
    | "cta";
  readonly wordCount: number;
  readonly hasMedia: boolean;
  readonly platformHint?: string;
  readonly preferredArchetype?: LayoutArchetypeId;
  /** Evita repetição visual com a cena imediatamente anterior. */
  readonly avoidArchetype?: LayoutArchetypeId;
}

export interface ResolvedLayout {
  readonly archetype: LayoutArchetypeId;
  readonly regions: LayoutRegions;
  readonly safeZoneId: string;
  readonly rationale: string;
}

const ROLE_CANDIDATES: Record<LayoutRequest["role"], readonly LayoutArchetypeId[]> = {
  hook: ["swiss-poster", "minimalist-focus", "full-bleed-hero"],
  "visual-desire": ["full-bleed-hero", "framed-showcase", "editorial-split"],
  lookbook: ["framed-showcase", "editorial-split", "full-bleed-hero"],
  "product-hero": ["editorial-split", "framed-showcase", "modular-bento"],
  "story-proof": ["editorial-split", "framed-showcase", "swiss-poster"],
  benefits: ["modular-bento", "editorial-split"],
  offer: ["framed-showcase", "minimalist-focus", "editorial-split"],
  cta: ["minimalist-focus", "swiss-poster"],
};

/**
 * Seleciona o melhor arquétipo estrutural considerando papel narrativo,
 * volume de texto, presença de mídia, formato (16:9 / 9:16) e anti-repetição.
 */
export const resolveLayout = (request: LayoutRequest): ResolvedLayout => {
  const grid = createGridSystem(request.width, request.height, request.platformHint);

  let chosen: LayoutArchetypeId;
  let rationale: string;

  if (request.preferredArchetype) {
    const spec = LAYOUT_ARCHETYPES[request.preferredArchetype];
    if (request.wordCount > spec.maxRecommendedWords && request.role === "benefits") {
      chosen = "modular-bento";
      rationale = `Texto extenso (${request.wordCount} palavras) promovido para modular-bento.`;
    } else if (spec.supportsMedia && !request.hasMedia && request.role !== "product-hero") {
      chosen = "swiss-poster";
      rationale = `${request.preferredArchetype} requer mídia; fallback limpo para swiss-poster.`;
    } else {
      chosen = request.preferredArchetype;
      rationale = `Arquétipo preferido aplicado: ${spec.label}.`;
    }
  } else {
    const candidates = ROLE_CANDIDATES[request.role];
    const filtered = candidates.filter((id) => {
      if (id === request.avoidArchetype && candidates.length > 1) return false;
      const spec = LAYOUT_ARCHETYPES[id];
      if (!request.hasMedia && spec.supportsMedia && request.role !== "product-hero") {
        return false;
      }
      return true;
    });

    if (filtered.length === 0 && !request.hasMedia && request.role !== "product-hero") {
      chosen = "swiss-poster";
      rationale = `Role "${request.role}" sem mídia → fallback limpo para Swiss Typography Poster.`;
    } else {
      const pool = filtered.length > 0 ? filtered : candidates;
      // Se o texto é muito longo, prefere o candidato com maior capacidade de palavras.
      const bestFit =
        request.wordCount > 24
          ? [...pool].sort(
              (a, b) =>
                LAYOUT_ARCHETYPES[b].maxRecommendedWords -
                LAYOUT_ARCHETYPES[a].maxRecommendedWords,
            )[0]
          : pool[0];

      chosen = bestFit;
      rationale = `Role "${request.role}" (${request.wordCount}w, media=${request.hasMedia}) → ${LAYOUT_ARCHETYPES[chosen].label}.`;
    }
  }

  return {
    archetype: chosen,
    regions: LAYOUT_ARCHETYPES[chosen].compute(grid),
    safeZoneId: grid.safeZone.id,
    rationale,
  };
};
