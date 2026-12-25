import type { StudioTransitionKind } from "../engine";

export type TransitionEnergy = "soft" | "medium" | "high";

export interface TransitionRegistryEntry {
  readonly kind: StudioTransitionKind;
  readonly label: string;
  readonly energy: TransitionEnergy;
  readonly bestFor: readonly string[];
  readonly defaultFrames: number;
  readonly momentumNote: string;
}

export const TRANSITION_REGISTRY: Record<StudioTransitionKind, TransitionRegistryEntry> = {
  fade: {
    kind: "fade",
    label: "Soft Dissolve",
    energy: "soft",
    bestFor: ["fashion", "luxury", "editorial", "minimalist"],
    defaultFrames: 20,
    momentumNote: "Dissolução neutra para respiro editorial sem ruptura.",
  },
  iris: {
    kind: "iris",
    label: "Aperture Iris",
    energy: "soft",
    bestFor: ["cinematic", "luxury", "editorial"],
    defaultFrames: 20,
    momentumNote: "Abertura circular concentrando atenção no ponto focal.",
  },
  "match-cut": {
    kind: "match-cut",
    label: "Match-Cut Bridge",
    energy: "soft",
    bestFor: ["fashion", "luxury", "editorial", "minimalist"],
    defaultFrames: 18,
    momentumNote: "Linha guia compartilhada conecta eixo visual entre duas cenas.",
  },
  diagonal: {
    kind: "diagonal",
    label: "Diagonal Sweep",
    energy: "medium",
    bestFor: ["restaurant", "technology", "cinematic"],
    defaultFrames: 16,
    momentumNote: "Varredura oblíqua conduzindo o olhar para o próximo bloco.",
  },
  "wipe-right": {
    kind: "wipe-right",
    label: "Directional Wipe",
    energy: "medium",
    bestFor: ["technology", "kinetic-typography", "editorial"],
    defaultFrames: 15,
    momentumNote: "Máscara direcional com borda cromática alinhada ao fluxo de leitura.",
  },
  "slide-left": {
    kind: "slide-left",
    label: "Slide Left",
    energy: "medium",
    bestFor: ["restaurant", "local-service"],
    defaultFrames: 16,
    momentumNote: "Entrada lateral mantendo continuidade de momento horizontal.",
  },
  "slide-up": {
    kind: "slide-up",
    label: "Slide Up",
    energy: "medium",
    bestFor: ["minimalist", "local-service"],
    defaultFrames: 16,
    momentumNote: "Elevação vertical limpa para revelar a próxima informação.",
  },
  shutter: {
    kind: "shutter",
    label: "Architectural Shutter",
    energy: "high",
    bestFor: ["technology", "kinetic-typography", "bold-commercial"],
    defaultFrames: 15,
    momentumNote: "Lâminas rápidas marcando virada narrativa de alto impacto.",
  },
  "whip-pan": {
    kind: "whip-pan",
    label: "Whip-Pan",
    energy: "high",
    bestFor: ["restaurant", "bold-commercial", "kinetic-typography"],
    defaultFrames: 12,
    momentumNote: "Chicote de câmera com conservação de velocidade horizontal.",
  },
  "zoom-through": {
    kind: "zoom-through",
    label: "Zoom-Through",
    energy: "high",
    bestFor: ["technology", "cinematic", "bold-commercial"],
    defaultFrames: 16,
    momentumNote: "Aceleração de profundidade conectando produto e revelação.",
  },
};

export const getTransitionFamilyForCategory = (
  category: string,
): readonly StudioTransitionKind[] => {
  switch (category) {
    case "fashion":
    case "premium-product":
      return ["match-cut", "fade", "iris", "wipe-right"];
    case "technology":
      return ["wipe-right", "zoom-through", "shutter", "diagonal"];
    case "restaurant":
      return ["whip-pan", "diagonal", "shutter", "zoom-through"];
    default:
      return ["fade", "diagonal", "slide-up", "match-cut"];
  }
};
