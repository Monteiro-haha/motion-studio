import type { GridRect, GridSystem } from "./gridSystem";

export type LayoutArchetypeId =
  | "editorial-split"
  | "full-bleed-hero"
  | "swiss-poster"
  | "framed-showcase"
  | "modular-bento"
  | "minimalist-focus";

export interface LayoutRegions {
  readonly archetype: LayoutArchetypeId;
  readonly isPortrait: boolean;
  readonly copy: GridRect;
  readonly media?: GridRect;
  readonly secondary?: GridRect;
  readonly alignment: "left" | "center" | "right";
  readonly copyMaxWidth: number;
  readonly headlineScaleFactor: number;
  readonly scrimGradient?: string;
}

export interface LayoutArchetypeSpec {
  readonly id: LayoutArchetypeId;
  readonly label: string;
  readonly description: string;
  readonly bestFor: readonly string[];
  readonly supportsMedia: boolean;
  readonly maxRecommendedWords: number;
  readonly compute: (grid: GridSystem) => LayoutRegions;
}

/**
 * 6 arquétipos estruturais reais onde 9:16 reorganiza a geometria do grid
 * (ex.: split horizontal vira split vertical) em vez de encolher o 16:9.
 */
export const LAYOUT_ARCHETYPES: Record<LayoutArchetypeId, LayoutArchetypeSpec> = {
  "editorial-split": {
    id: "editorial-split",
    label: "Editorial Split",
    description: "Divisão assimétrica (60/40) entre bloco tipográfico ancorado e mídia em destaque.",
    bestFor: ["lookbook", "story", "product-hero"],
    supportsMedia: true,
    maxRecommendedWords: 38,
    compute: (grid) =>
      grid.isPortrait
        ? {
            archetype: "editorial-split",
            isPortrait: true,
            copy: grid.span(1, 6, 1, 5),
            media: grid.span(1, 6, 6, 12),
            alignment: "left",
            copyMaxWidth: grid.contentArea.width,
            headlineScaleFactor: 0.94,
          }
        : {
            archetype: "editorial-split",
            isPortrait: false,
            copy: grid.span(1, 7, 1, 8),
            media: grid.span(8, 12, 1, 8),
            alignment: "left",
            copyMaxWidth: grid.span(1, 7).width,
            headlineScaleFactor: 1.0,
          },
  },

  "full-bleed-hero": {
    id: "full-bleed-hero",
    label: "Full-Bleed Hero + Floating Caption",
    description: "Mídia ocupando o quadro todo com scrim de contraste protegido e tipografia flutuante.",
    bestFor: ["hook", "visual-desire", "restaurant"],
    supportsMedia: true,
    maxRecommendedWords: 20,
    compute: (grid) => ({
      archetype: "full-bleed-hero",
      isPortrait: grid.isPortrait,
      media: { x: 0, y: 0, width: grid.width, height: grid.height },
      copy: grid.isPortrait ? grid.span(1, 6, 7, 12) : grid.span(1, 8, 4, 8),
      alignment: "left",
      copyMaxWidth: grid.isPortrait ? grid.contentArea.width : grid.span(1, 7).width,
      headlineScaleFactor: grid.isPortrait ? 1.04 : 1.08,
      scrimGradient: grid.isPortrait
        ? "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.18) 38%, rgba(0,0,0,0.82) 100%)"
        : "linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.46) 52%, rgba(0,0,0,0.16) 100%)",
    }),
  },

  "swiss-poster": {
    id: "swiss-poster",
    label: "Swiss Typography Poster",
    description: "Tipografia dominante em múltiplas escalas, alinhamento rigoroso e fios de apoio.",
    bestFor: ["hook", "statement", "kinetic"],
    supportsMedia: false,
    maxRecommendedWords: 18,
    compute: (grid) => ({
      archetype: "swiss-poster",
      isPortrait: grid.isPortrait,
      copy: grid.isPortrait ? grid.span(1, 6, 2, 10) : grid.span(1, 11, 2, 7),
      secondary: grid.isPortrait ? grid.span(1, 6, 10, 12) : grid.span(9, 12, 6, 8),
      alignment: "left",
      copyMaxWidth: grid.isPortrait ? grid.contentArea.width : grid.span(1, 10).width,
      headlineScaleFactor: 1.16,
    }),
  },

  "framed-showcase": {
    id: "framed-showcase",
    label: "Framed Showcase (Passe-partout)",
    description: "Mídia dentro de moldura com respiro editorial amplo e legenda externa.",
    bestFor: ["fashion", "luxury", "lookbook", "offer"],
    supportsMedia: true,
    maxRecommendedWords: 28,
    compute: (grid) =>
      grid.isPortrait
        ? {
            archetype: "framed-showcase",
            isPortrait: true,
            media: grid.span(1, 6, 1, 7),
            copy: grid.span(1, 6, 8, 12),
            alignment: "center",
            copyMaxWidth: grid.contentArea.width * 0.94,
            headlineScaleFactor: 0.92,
          }
        : {
            archetype: "framed-showcase",
            isPortrait: false,
            media: grid.span(1, 5, 1, 8),
            copy: grid.span(7, 12, 2, 7),
            alignment: "left",
            copyMaxWidth: grid.span(7, 12).width,
            headlineScaleFactor: 0.96,
          },
  },

  "modular-bento": {
    id: "modular-bento",
    label: "Modular Bento / Multi-Card",
    description: "Composição em 2 a 3 blocos simultâneos para atributos, benefícios ou especificações.",
    bestFor: ["benefits", "features", "specs"],
    supportsMedia: false,
    maxRecommendedWords: 60,
    compute: (grid) =>
      grid.isPortrait
        ? {
            archetype: "modular-bento",
            isPortrait: true,
            copy: grid.span(1, 6, 1, 4),
            secondary: grid.span(1, 6, 5, 12),
            alignment: "left",
            copyMaxWidth: grid.contentArea.width,
            headlineScaleFactor: 0.88,
          }
        : {
            archetype: "modular-bento",
            isPortrait: false,
            copy: grid.span(1, 12, 1, 3),
            secondary: grid.span(1, 12, 4, 8),
            alignment: "left",
            copyMaxWidth: grid.span(1, 8).width,
            headlineScaleFactor: 0.9,
          },
  },

  "minimalist-focus": {
    id: "minimalist-focus",
    label: "Minimalist Focus / CTA Stage",
    description: "Enquadramento limpo de alto contraste centrado em marca, oferta ou chamada para ação.",
    bestFor: ["cta", "opening", "luxury", "offer"],
    supportsMedia: false,
    maxRecommendedWords: 22,
    compute: (grid) => ({
      archetype: "minimalist-focus",
      isPortrait: grid.isPortrait,
      copy: grid.isPortrait ? grid.span(1, 6, 2, 11) : grid.span(2, 11, 2, 7),
      alignment: "center",
      copyMaxWidth: grid.isPortrait ? grid.contentArea.width * 0.92 : grid.span(2, 11).width,
      headlineScaleFactor: 1.06,
    }),
  },
};

export const LAYOUT_ARCHETYPE_IDS: readonly LayoutArchetypeId[] = Object.keys(
  LAYOUT_ARCHETYPES,
) as LayoutArchetypeId[];
