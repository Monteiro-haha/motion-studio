export type NarrativeRole =
  | "HOOK"
  | "CONTEXT"
  | "HERO_PRODUCT"
  | "FEATURE_PROOF"
  | "OFFER"
  | "CTA";

export type NarrativeArcId =
  | "direct-ad-15s"
  | "brand-story-20s"
  | "product-launch-30s";

export interface NarrativeBeatSpec {
  readonly role: NarrativeRole;
  /** Fração relativa do tempo total antes da normalização. */
  readonly weight: number;
  readonly energy: "low" | "medium" | "high";
  readonly purpose: string;
}

export interface NarrativeArcTemplate {
  readonly id: NarrativeArcId;
  readonly label: string;
  readonly targetDurationSec: number;
  readonly beats: readonly NarrativeBeatSpec[];
}

export const NARRATIVE_ARCS: Record<NarrativeArcId, NarrativeArcTemplate> = {
  "direct-ad-15s": {
    id: "direct-ad-15s",
    label: "Anúncio Direto (15s)",
    targetDurationSec: 15,
    beats: [
      { role: "HOOK", weight: 0.16, energy: "high", purpose: "Gancho visual imediato nos primeiros 2–2.5s" },
      { role: "HERO_PRODUCT", weight: 0.24, energy: "medium", purpose: "Produto/experiência em destaque" },
      { role: "FEATURE_PROOF", weight: 0.22, energy: "high", purpose: "Benefícios objetivos em ritmo rápido" },
      { role: "OFFER", weight: 0.20, energy: "high", purpose: "Oferta ou condição clara" },
      { role: "CTA", weight: 0.18, energy: "medium", purpose: "Fechamento firme com chamada direta" },
    ],
  },
  "brand-story-20s": {
    id: "brand-story-20s",
    label: "Institucional / Brand (20s)",
    targetDurationSec: 20,
    beats: [
      { role: "HOOK", weight: 0.18, energy: "medium", purpose: "Atmosfera e frase assinatura" },
      { role: "CONTEXT", weight: 0.30, energy: "low", purpose: "Respiro editorial apresentando o conceito" },
      { role: "FEATURE_PROOF", weight: 0.28, energy: "medium", purpose: "Pilares de qualidade e curadoria" },
      { role: "CTA", weight: 0.24, energy: "low", purpose: "Convite sereno para explorar a marca" },
    ],
  },
  "product-launch-30s": {
    id: "product-launch-30s",
    label: "Lançamento / Produto (30s)",
    targetDurationSec: 30,
    beats: [
      { role: "HOOK", weight: 0.13, energy: "high", purpose: "Abertura de impacto técnico" },
      { role: "CONTEXT", weight: 0.18, energy: "medium", purpose: "Contexto ou problema resolvido" },
      { role: "HERO_PRODUCT", weight: 0.24, energy: "medium", purpose: "Demonstração principal com métricas" },
      { role: "FEATURE_PROOF", weight: 0.20, energy: "high", purpose: "Engenharia e diferenciais comprovados" },
      { role: "OFFER", weight: 0.12, energy: "medium", purpose: "Pré-venda / condição de lançamento" },
      { role: "CTA", weight: 0.13, energy: "medium", purpose: "Ação clara de reserva ou conversão" },
    ],
  },
};

export const mapArchetypeToNarrativeRole = (archetype: string): NarrativeRole => {
  switch (archetype) {
    case "opening-hook":
    case "visual-desire":
      return "HOOK";
    case "editorial-lookbook":
    case "story-proof":
      return "CONTEXT";
    case "product-hero":
      return "HERO_PRODUCT";
    case "benefits-grid":
      return "FEATURE_PROOF";
    case "offer-spotlight":
      return "OFFER";
    case "cta-finale":
    default:
      return "CTA";
  }
};
