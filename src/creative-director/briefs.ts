import type { CampaignBrief } from "./types";

export type DemoBriefKey = "restaurant" | "fashion" | "technology";

export const DEMO_BRIEFS: Record<DemoBriefKey, CampaignBrief> = {
  /** 1. Restaurante — apelo sensorial, brasa, desejo e oferta clara (9:16 Reels). */
  restaurant: {
    brandName: "BRASA & LENHA",
    productName: "Combo Noite na Brasa",
    productDescription:
      "Cortes nobres selados em lenha frutífera e massa de fermentação natural de 48h, servidos quentes.",
    targetAudience: "Casais e amigos buscando jantar artesanal hoje",
    objective: "conversion",
    category: "restaurant",
    targetPlatform: "instagram-reels",
    preferredStyle: "bold-commercial",
    styleReferences: ["comercial quente", "apetitoso", "alto impacto"],
    differentiators: [
      "Cortes Nobres: selados em brasa viva com ponto exato",
      "Massa 48h: fermentação natural leve e crocante",
      "Entrega Quente: embalagem térmica direto do forno",
    ],
    offer: {
      label: "COMBO PARA 2 PESSOAS",
      priceText: "R$ 89",
      numericPrice: 89,
      currencyPrefix: "R$ ",
      note: "Válido de quinta a domingo para retirada ou delivery.",
    },
    brandIdentity: {
      primaryColor: "#FF5A26",
      secondaryColor: "#F2B84B",
      tagline: "PARRILLA & FORNERIA ARTESANAL",
      toneOfVoice: "Caloroso, apetitoso e direto",
    },
    ctaLabel: "Peça agora",
    ctaUrl: "brasaelenha.com.br",
    assets: {
      hero: {
        id: "brasa-hero",
        kind: "image",
        label: "Corte na brasa & pizza artesanal",
        aspectRatio: "4 / 3",
      },
      lifestyle: {
        id: "brasa-forno",
        kind: "image",
        label: "Forno a lenha em chamas",
        aspectRatio: "4 / 5",
      },
      product: {
        id: "brasa-combo",
        kind: "product",
        label: "Combo Noite na Brasa (2 pessoas)",
        aspectRatio: "4 / 3",
      },
    },
  },

  /** 2. Loja de Roupas — identidade, estilo e apresentação editorial (16:9). */
  fashion: {
    brandName: "ATELIER VÉRA",
    productName: "Coleção Linho Solar",
    productDescription:
      "Alfaiataria leve em linho europeu puro, pensada para transitar da luz do dia à noite com caimento arquitetural.",
    targetAudience: "Mulheres que valorizam moda atemporal e corte impecável",
    objective: "branding",
    category: "fashion",
    targetPlatform: "youtube",
    preferredStyle: "editorial",
    styleReferences: ["editorial", "revista contemporânea", "lookbook"],
    differentiators: [
      "Linho Europeu: fibra natural fresca e respirável",
      "Corte Preciso: modelagem desenhada em atelier",
      "Edição Limitada: lotes pequenos com acabamento manual",
    ],
    brandIdentity: {
      primaryColor: "#D4B483",
      secondaryColor: "#EFE2CC",
      tagline: "VERÃO CONTEMPORÂNEO",
      toneOfVoice: "Sereno, sofisticado e autoral",
    },
    ctaLabel: "Explorar coleção",
    ctaUrl: "ateliervera.com.br",
    assets: {
      lifestyle: {
        id: "vera-lookbook",
        kind: "image",
        label: "Look editorial em linho puro",
        aspectRatio: "4 / 5",
      },
    },
  },

  /** 3. Produto Tecnológico — inovação, precisão e clareza técnica (16:9). */
  technology: {
    brandName: "KRONOS AUDIO",
    productName: "Kronos Pro DSP",
    productDescription:
      "Estação compacta de processamento de áudio em 64 bits com latência sub-milissegundo e conversores dual-DAC.",
    targetAudience: "Produtores, engenheiros de áudio e criadores exigentes",
    objective: "product-launch",
    category: "technology",
    targetPlatform: "youtube",
    preferredStyle: "tech-futuristic",
    styleReferences: ["tech", "futurista", "hardware de precisão"],
    differentiators: [
      "Latência Zero: processamento DSP dedicado em 0.8 ms",
      "Dual-DAC 32-bit: clareza estéreo com headroom real",
      "Chassi Unibody: alumínio usinado e silencioso",
    ],
    offer: {
      label: "PRÉ-VENDA",
      priceText: "R$ 3.490",
      numericPrice: 3490,
      currencyPrefix: "R$ ",
      note: "Primeiro lote numerado com garantia estendida.",
    },
    brandIdentity: {
      primaryColor: "#22D3EE",
      secondaryColor: "#60A5FA",
      tagline: "ENGENHARIA ACÚSTICA DE PRECISÃO",
      toneOfVoice: "Cirúrgico, confiante e objetivo",
    },
    ctaLabel: "Reservar pré-venda",
    ctaUrl: "kronosaudio.com",
  },
};
