import type {
  BusinessCategory,
  CampaignBrief,
  CreativeStyleId,
  StoryboardArchetype,
} from "./types";

export interface CategoryPlaybook {
  readonly category: BusinessCategory;
  readonly label: string;
  readonly defaultStyle: CreativeStyleId;
  readonly conceptTemplate: (brief: CampaignBrief) => string;
  readonly advertisingAngle: string;
  readonly visualDirection: string;
  readonly rhythmNote: string;
  readonly animationRecommendations: readonly string[];
  readonly sceneBlueprints: readonly StoryboardArchetype[];
  readonly defaultAssetLabels: {
    readonly hero: string;
    readonly product: string;
    readonly lifestyle: string;
    readonly detail: string;
  };
}

export const CATEGORY_PLAYBOOKS: Record<BusinessCategory, CategoryPlaybook> = {
  restaurant: {
    category: "restaurant",
    label: "Restaurante / Gastronomia",
    defaultStyle: "bold-commercial",
    conceptTemplate: (brief) =>
      `Experiência sensorial imediata destacando o apetite visual, o preparo artesanal e a urgência de pedir ${brief.productName} hoje.`,
    advertisingAngle: "Apelo sensorial, desejo imediato e prova de preparo artesanal.",
    visualDirection:
      "Cores quentes (brasa, âmbar e creme), enquadramento fechado no prato principal e cortes rápidos para estimular apetite.",
    rhythmNote: "Ritmo energético e crescente: gancho quente em menos de 2s, textura/preparo no meio, oferta explícita e CTA direto.",
    animationRecommendations: [
      "Entrada percussiva no gancho inicial com destaque em itálico quente.",
      "LightSweep dourado sobre a foto hero e o card da oferta.",
      "Transições diagonais/shutter curtas (14–16 frames) simulando cortes ágeis de cozinha.",
      "Contador tabular na oferta ou preço para fixar valor imediatamente.",
    ],
    sceneBlueprints: [
      "visual-desire",
      "story-proof",
      "benefits-grid",
      "offer-spotlight",
      "cta-finale",
    ],
    defaultAssetLabels: {
      hero: "PRATO PRINCIPAL EM CLOSE-UP",
      product: "COMBO OU DESTAQUE DO CARDÁPIO",
      lifestyle: "FORNO, BRASA OU PREPARO ARTESANAL",
      detail: "TEXTURA / INGREDIENTES FRESCOS",
    },
  },

  fashion: {
    category: "fashion",
    label: "Loja de Roupas / Moda",
    defaultStyle: "editorial",
    conceptTemplate: (brief) =>
      `Lookbook em movimento que posiciona ${brief.productName} como expressão de identidade, caimento e elegância contemporânea.`,
    advertisingAngle: "Identidade, estilo pessoal e apresentação editorial da peça.",
    visualDirection:
      "Estética de revista contemporânea: respiro generoso, tons neutros quentes, retratos verticais 4:5 e tipografia serifada protagonista.",
    rhythmNote: "Cadência pausada e fluida (galeria em movimento), permitindo admirar silhueta e textura sem pressa de varejo.",
    animationRecommendations: [
      "Fade e iris suaves (20–22 frames) para manter continuidade editorial.",
      "Máscaras verticais silenciosas (TextReveal) sem overshoot agressivo.",
      "Evitar poluição de preços; priorizar atmosfera, manifesto e detalhes da coleção.",
      "Micro-zoom delicado na fotografia lookbook para dar vida ao quadro.",
    ],
    sceneBlueprints: [
      "opening-hook",
      "editorial-lookbook",
      "benefits-grid",
      "cta-finale",
    ],
    defaultAssetLabels: {
      hero: "LOOK PRINCIPAL DA COLEÇÃO",
      product: "PEÇA-CHAVE EM FUNDO NEUTRO",
      lifestyle: "ENSAIO EDITORIAL (4:5)",
      detail: "DETALHE DE TECIDO E COSTURA",
    },
  },

  technology: {
    category: "technology",
    label: "Tecnologia / Produto Digital",
    defaultStyle: "tech-futuristic",
    conceptTemplate: (brief) =>
      `Demonstração de engenharia e clareza mostrando como ${brief.productName} entrega precisão, velocidade e evolução mensurável.`,
    advertisingAngle: "Inovação, precisão técnica e ganho real de performance.",
    visualDirection:
      "Fundo midnight escuro, acentos ciano/azul elétrico, grades finas, painel técnico ao vivo e tipografia mono tabular.",
    rhythmNote: "Ritmo ágil e cirúrgico: gancho de impacto técnico, demonstração modular com métricas, diferenciais objetivos e CTA de lançamento.",
    animationRecommendations: [
      "Springs snappy sem rebote exagerado para sensação de engenharia precisa.",
      "Evolução progressiva de curvas e linhas SVG (evolvePath) no módulo de produto.",
      "LowerThird técnico para destacar arquitetura/especificação-chave.",
      "Transições geométricas shutter/wipe-right sincronizadas com os cortes.",
    ],
    sceneBlueprints: [
      "opening-hook",
      "product-hero",
      "benefits-grid",
      "cta-finale",
    ],
    defaultAssetLabels: {
      hero: "INTERFACE OU HARDWARE HERO",
      product: "VISTA TÉCNICA DO PRODUTO",
      lifestyle: "PRODUTO EM USO NO ESTÚDIO",
      detail: "DETALHE DE ACABAMENTO / CHIP",
    },
  },

  "local-service": {
    category: "local-service",
    label: "Serviços Locais",
    defaultStyle: "cinematic",
    conceptTemplate: (brief) =>
      `Narrativa clara de problema, solução confiável e proximidade regional para gerar pedidos imediatos em ${brief.brandName}.`,
    advertisingAngle: "Problema real, solução prática e confiança comprovada.",
    visualDirection:
      "Enquadramento direto e acolhedor, alto contraste para leitura em celular e destaque limpo para prova social/garantia.",
    rhythmNote: "Ritmo moderado e confiante, garantindo leitura confortável do problema, dos diferenciais e do contato.",
    animationRecommendations: [
      "Tipografia direta com destaque em apenas uma palavra-chave por cena.",
      "LowerThird para selo de garantia, bairro ou horário de atendimento.",
      "Cards objetivos sem excesso de ícones ou brilho.",
      "CTA grande e claro com canal de contato visível.",
    ],
    sceneBlueprints: [
      "opening-hook",
      "story-proof",
      "benefits-grid",
      "cta-finale",
    ],
    defaultAssetLabels: {
      hero: "EQUIPE OU ATENDIMENTO REAL",
      product: "RESULTADO DO SERVIÇO",
      lifestyle: "LOCAL / AMBIENTE DO CLIENTE",
      detail: "SELO OU CERTIFICAÇÃO LOCAL",
    },
  },

  "premium-product": {
    category: "premium-product",
    label: "Produto Premium / Luxo",
    defaultStyle: "luxury",
    conceptTemplate: (brief) =>
      `Filme-conceito minimalista que eleva ${brief.productName} a objeto de desejo através de luz, silêncio e acabamento editorial.`,
    advertisingAngle: "Exclusividade, curadoria de materiais e autoridade estética.",
    visualDirection:
      "Preto aveludado, champanhe metálico, amplo espaço negativo, enquadramento simétrico e detalhes em macro.",
    rhythmNote: "Ritmo contemplativo (cenas mais longas), transmitindo segurança, tempo e sofisticação.",
    animationRecommendations: [
      "Desacelerações longas (outQuint) e springs pesados sem tremor.",
      "LightSweep champanhe sutil cruzando logotipo e produto.",
      "Transições fade/iris longas (22 frames).",
      "Hierarquia tipográfica com amplo tracking nos eyebrows.",
    ],
    sceneBlueprints: [
      "opening-hook",
      "editorial-lookbook",
      "offer-spotlight",
      "cta-finale",
    ],
    defaultAssetLabels: {
      hero: "PRODUTO EM ILUMINAÇÃO DRAMÁTICA",
      product: "PACKSHOT ASSINATURA",
      lifestyle: "EXPERIÊNCIA DE USO EXCLUSIVA",
      detail: "MACRO DE TEXTURA / GRAVAÇÃO",
    },
  },
};

export const inferBusinessCategory = (brief: CampaignBrief): BusinessCategory => {
  if (brief.category) return brief.category;

  const text = `${brief.brandName} ${brief.productName} ${brief.productDescription} ${brief.differentiators.join(" ")}`.toLowerCase();

  if (/pizza|hambúrguer|burger|restaurante|parrilla|brasa|lenha|café|padaria|sushi|forneria|jantar|prato|cardápio|delivery/.test(text)) {
    return "restaurant";
  }
  if (/roupa|moda|vestido|linho|atelier|coleção|alfaiataria|camisa|jaqueta|loja|look|fashion/.test(text)) {
    return "fashion";
  }
  if (/software|app|saas|hardware|monitor|áudio|dsp|synth|ia|tecnolog|chip|sistema|workstation|sensor|api/.test(text)) {
    return "technology";
  }
  if (/luxo|premium|relógio|perfume|edição limitada|exclusiv|joia|couro legítimo/.test(text)) {
    return "premium-product";
  }
  return "local-service";
};
