import { computeSeriesDuration, hashSeed } from "../engine";
import { resolveLayout } from "../layout";
import type { StudioPalette } from "../styles/designSystem";
import { getTransitionFamilyForCategory } from "../transitions";
import { FORMAT_PRESETS } from "../utils/format";
import { mapArchetypeToNarrativeRole } from "./narrativeArcs";
import { computePacedTiming } from "./pacingEngine";
import { CATEGORY_PLAYBOOKS, inferBusinessCategory } from "./playbooks";
import { CREATIVE_STYLES, resolveStyleFromReferences } from "./styles";
import type {
  BusinessCategory,
  CampaignBrief,
  CreativeDirectionReport,
  CreativeDirectorProvider,
  CreativePlan,
  CreativeStyleProfile,
  StoryboardArchetype,
  StoryboardCard,
  StoryboardScene,
  TargetPlatform,
} from "./types";
import { enforceVisualVariety } from "./varietyGuard";

const FPS = 30;

const resolveAspectRatio = (
  platform: TargetPlatform,
  override?: "16:9" | "9:16",
): "16:9" | "9:16" => {
  if (override) return override;
  if (platform === "instagram-reels" || platform === "tiktok") {
    return "9:16";
  }
  return "16:9";
};

const mergeBrandPalette = (
  style: CreativeStyleProfile,
  brief: CampaignBrief,
): StudioPalette => {
  const id = brief.brandIdentity;
  if (!id) return style.palette;

  return {
    ...style.palette,
    accent: id.primaryColor ?? style.palette.accent,
    highlight: id.secondaryColor ?? style.palette.highlight,
    bg: id.backgroundColor ?? style.palette.bg,
    textPrimary: id.textColor ?? style.palette.textPrimary,
  };
};

const estimateSceneFrames = (
  archetype: StoryboardArchetype,
  wordCount: number,
  style: CreativeStyleProfile,
): number => {
  const role = mapArchetypeToNarrativeRole(archetype);
  return computePacedTiming(role, wordCount, style.motionGrammar.timing.tempoMultiplier, FPS).durationInFrames;
};

const splitFeatureCard = (raw: string, index: number): StoryboardCard => {
  const parts = raw.split(/\s*[:—–-]\s*/);
  if (parts.length >= 2) {
    return {
      index: String(index + 1).padStart(2, "0"),
      title: parts[0].trim(),
      description: parts.slice(1).join(" — ").trim(),
    };
  }
  return {
    index: String(index + 1).padStart(2, "0"),
    title: raw.trim(),
    description: "Pensado para elevar a percepção da marca.",
  };
};

const pickHighlightWord = (text: string): string[] => {
  const words = text
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 3);
  if (words.length === 0) return [];
  return [words[words.length - 1]];
};

const buildHookCopy = (
  brief: CampaignBrief,
  category: BusinessCategory,
): { eyebrow: string; headline: string; highlight: string[]; tagline: string } => {
  const brandUpper = brief.brandName.toUpperCase();
  const baseTagline = brief.brandIdentity?.tagline ?? brief.targetAudience;

  switch (category) {
    case "restaurant":
      return {
        eyebrow: `${brandUpper} • EXPERIÊNCIA NA BRASA`,
        headline: "Fogo real. Sabor que marca.",
        highlight: ["marca."],
        tagline: baseTagline,
      };
    case "fashion":
      return {
        eyebrow: `${brandUpper} • NOVA COLEÇÃO`,
        headline: "Silhueta essencial.",
        highlight: ["essencial."],
        tagline: baseTagline,
      };
    case "technology":
      return {
        eyebrow: `${brandUpper} • LANÇAMENTO`,
        headline: "Precisão em cada detalhe.",
        highlight: ["Precisão"],
        tagline: baseTagline,
      };
    case "premium-product":
      return {
        eyebrow: `${brandUpper} • EDIÇÃO ASSINATURA`,
        headline: "Feito para permanecer.",
        highlight: ["permanecer."],
        tagline: baseTagline,
      };
    case "local-service":
    default:
      return {
        eyebrow: `${brandUpper} • CONFIANÇA LOCAL`,
        headline: "Solução certa, sem demora.",
        highlight: ["certa,"],
        tagline: baseTagline,
      };
  }
};

const buildTransitionRationale = (
  from: StoryboardArchetype,
  to: StoryboardArchetype,
  kind: string,
): string => {
  if (kind === "shutter") {
    return `Corte geométrico ágil de ${from} para ${to}, preservando energia visual.`;
  }
  if (kind === "diagonal") {
    return `Varredura diagonal direciona o olhar do produto para a prova/benefício em ${to}.`;
  }
  if (kind === "iris") {
    return `Abertura circular cria foco cinematográfico ao revelar ${to}.`;
  }
  if (kind === "fade") {
    return `Dissolução suave respeita o respiro editorial entre ${from} e ${to}.`;
  }
  return `Transição ${kind} mantém continuidade rítmica de ${from} para ${to}.`;
};

const buildStoryboard = (
  brief: CampaignBrief,
  category: BusinessCategory,
  style: CreativeStyleProfile,
): StoryboardScene[] => {
  const playbook = CATEGORY_PLAYBOOKS[category];
  const hook = buildHookCopy(brief, category);
  const cards = brief.differentiators.slice(0, 3).map(splitFeatureCard);
  const hasNumericOffer = typeof brief.offer?.numericPrice === "number";

  // Mantém a sequência fiel ao playbook da categoria, incluindo cena de oferta somente quando há oferta relevante.
  const sequence = playbook.sceneBlueprints.filter((archetype) => {
    if (archetype === "offer-spotlight" && !brief.offer?.priceText && !hasNumericOffer) {
      return false;
    }
    return true;
  });

  const scenes: StoryboardScene[] = sequence.map((archetype, idx) => {
    const sceneNumber = String(idx + 1).padStart(2, "0");
    const isLast = idx === sequence.length - 1;
    const transitionKind = style.transitions[idx % style.transitions.length];
    const nextArchetype = sequence[idx + 1];

    const transitionAfter =
      !isLast && nextArchetype
        ? {
            kind: transitionKind,
            durationInFrames: style.transitionFrames,
            rationale: buildTransitionRationale(archetype, nextArchetype, transitionKind),
          }
        : undefined;

    switch (archetype) {
      case "visual-desire": {
        const words = `${hook.headline} ${brief.productName} ${brief.productDescription}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype,
          label: "DESEJO VISUAL",
          eyebrow: hook.eyebrow,
          headline: hook.headline,
          highlightWords: hook.highlight,
          body: brief.productName,
          assetSlot: "hero",
          assetCaption: playbook.defaultAssetLabels.hero,
          durationInFrames: estimateSceneFrames(archetype, words, style),
          transitionAfter,
          animationNote: "Gancho visual imediato combinando fotografia hero e headline de alto contraste.",
        };
      }

      case "opening-hook": {
        const words = `${hook.headline} ${hook.tagline}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype,
          label: "ABERTURA",
          eyebrow: hook.eyebrow,
          headline: hook.headline,
          highlightWords: hook.highlight,
          tagline: hook.tagline,
          durationInFrames: estimateSceneFrames(archetype, words, style),
          transitionAfter,
          animationNote: "Abertura de marca com emblema geométrico, varredura de luz e tipografia cinética.",
        };
      }

      case "story-proof": {
        const title =
          category === "restaurant"
            ? "Artesanal em cada etapa."
            : "Confiança que se comprova.";
        const words = `${title} ${brief.productDescription}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype,
          label: category === "restaurant" ? "PREPARO" : "PROVA",
          eyebrow: `${brief.brandName.toUpperCase()} • ESSÊNCIA`,
          headline: title,
          highlightWords: pickHighlightWord(title),
          body: brief.productDescription,
          assetSlot: "lifestyle",
          assetCaption: playbook.defaultAssetLabels.lifestyle,
          lowerThird: {
            tag: category === "restaurant" ? "NO FORNO E NA BRASA" : "ATENDIMENTO DEDICADO",
            title: brief.productName,
            subtitle: brief.targetAudience,
          },
          durationInFrames: estimateSceneFrames(archetype, words, style),
          transitionAfter,
          animationNote: "Enquadramento dividido com imagem editorial, narrativa curta e lower third.",
        };
      }

      case "editorial-lookbook": {
        const title = brief.productName;
        const words = `${title} ${brief.productDescription}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype,
          label: "LOOKBOOK",
          eyebrow: `${brief.brandName.toUpperCase()} • APRESENTAÇÃO`,
          headline: title,
          highlightWords: pickHighlightWord(title),
          body: brief.productDescription,
          assetSlot: "lifestyle",
          assetCaption: playbook.defaultAssetLabels.lifestyle,
          lowerThird: {
            tag: "CURADORIA",
            title: brief.brandIdentity?.toneOfVoice ?? "Estética contemporânea",
            subtitle: brief.targetAudience,
          },
          durationInFrames: estimateSceneFrames(archetype, words, style),
          transitionAfter,
          animationNote: "Apresentação editorial arejada com retrato vertical 4:5 e reveal silencioso.",
        };
      }

      case "product-hero": {
        const title = brief.productName;
        const words = `${title} ${brief.productDescription}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype,
          label: "PRODUTO",
          eyebrow: "ARQUITETURA & PRECISÃO",
          headline: title,
          highlightWords: pickHighlightWord(title),
          body: brief.productDescription,
          productBadge: "ESPECIFICAÇÃO LIVE",
          productSubtitle: "PERFORMANCE EM TEMPO REAL",
          lowerThird: {
            tag: "PÚBLICO-ALVO",
            title: brief.targetAudience,
            subtitle: brief.offer?.priceText ?? brief.brandIdentity?.tagline ?? "Alta precisão",
          },
          metric: {
            value: 30,
            suffix: " FPS",
            label: "RENDER REAL",
          },
          durationInFrames: estimateSceneFrames(archetype, words, style),
          transitionAfter,
          animationNote: "Módulo ProductShowcase com curva evolutiva ao vivo, timeline e lower third.",
        };
      }

      case "benefits-grid": {
        const headline =
          category === "fashion"
            ? "Textura, corte e presença."
            : category === "restaurant"
              ? "Motivos para pedir hoje."
              : "Feito para superar o padrão.";
        const words = `${headline} ${cards.map((c) => `${c.title} ${c.description}`).join(" ")}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype,
          label: "DIFERENCIAIS",
          eyebrow: "POR QUE ESCOLHER",
          headline,
          highlightWords: pickHighlightWord(headline),
          body: `Projetado para ${brief.targetAudience.toLowerCase()}.`,
          cards,
          secondaryMetrics: [
            { value: cards.length, suffix: "×", label: "PILARES" },
            ...(hasNumericOffer && category === "technology" && brief.offer?.numericPrice
              ? [{ value: brief.offer.numericPrice, prefix: brief.offer.currencyPrefix ?? "R$ ", label: "LANÇAMENTO" }]
              : [{ value: 100, suffix: "%", label: "FOCO" }]),
          ],
          durationInFrames: estimateSceneFrames(archetype, words, style),
          transitionAfter,
          animationNote: "Grade FeatureCards com stagger sequencial adaptada para 16:9 e 9:16.",
        };
      }

      case "offer-spotlight": {
        const offerTitle = brief.offer?.label ?? "Oferta especial";
        const headline = brief.offer?.priceText
          ? offerTitle
          : `Condição especial para ${brief.productName}`;
        const words = `${headline} ${brief.offer?.note ?? ""}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype,
          label: "OFERTA",
          eyebrow: `${brief.brandName.toUpperCase()} • CONDIÇÃO DE HOJE`,
          headline,
          highlightWords: pickHighlightWord(headline),
          body: brief.offer?.note ?? brief.productDescription,
          metric: hasNumericOffer
            ? {
                value: brief.offer?.numericPrice ?? 0,
                prefix: brief.offer?.currencyPrefix ?? "R$ ",
                label: "CONDIÇÃO ESPECIAL",
              }
            : undefined,
          assetSlot: "product",
          assetCaption: playbook.defaultAssetLabels.product,
          durationInFrames: estimateSceneFrames(archetype, words, style),
          transitionAfter,
          animationNote: "Destaque de preço com contador tabular, foto do produto e LightSweep.",
        };
      }

      case "cta-finale":
      default: {
        const headline =
          brief.objective === "conversion" || brief.objective === "offer"
            ? "Garanta o seu hoje."
            : brief.objective === "product-launch"
              ? "Conheça a nova geração."
              : "Descubra a coleção.";
        const words = `${headline} ${brief.ctaLabel} ${brief.ctaUrl ?? ""}`.split(/\s+/).length;
        return {
          id: `scene-${sceneNumber}-${archetype}`,
          sceneNumber,
          archetype: "cta-finale",
          label: "CHAMADA FINAL",
          eyebrow: brief.brandName.toUpperCase(),
          headline,
          highlightWords: pickHighlightWord(headline),
          ctaButtonLabel: brief.ctaLabel,
          ctaUrl: brief.ctaUrl,
          ctaHelper: brief.offer?.priceText
            ? `${brief.offer.label ?? "OFERTA"} · ${brief.offer.priceText}`
            : brief.brandIdentity?.tagline ?? brief.targetAudience,
          durationInFrames: estimateSceneFrames("cta-finale", words, style),
          animationNote: "Lockup final centralizado com logotipo, CTA com mola tátil e sweep periódico.",
        };
      }
    }
  });

  const targetIsPortrait = resolveAspectRatio(brief.targetPlatform, brief.aspectRatioOverride) === "9:16";
  const w = targetIsPortrait ? 1080 : 1920;
  const h = targetIsPortrait ? 1920 : 1080;
  const transitionFamily = getTransitionFamilyForCategory(category);

  const rawSignatures = scenes.map((scene, idx) => {
    const roleMap = {
      "opening-hook": "hook",
      "visual-desire": "visual-desire",
      "editorial-lookbook": "lookbook",
      "product-hero": "product-hero",
      "story-proof": "story-proof",
      "benefits-grid": "benefits",
      "offer-spotlight": "offer",
      "cta-finale": "cta",
    } as const;
    const layoutRes = resolveLayout({
      width: w,
      height: h,
      role: roleMap[scene.archetype],
      wordCount: `${scene.headline} ${scene.body ?? ""}`.split(/\s+/).length,
      hasMedia: Boolean(scene.assetSlot),
      platformHint: brief.targetPlatform,
    });
    return {
      id: scene.id,
      layout: layoutRes.archetype,
      camera: (["push-in", "pan-left", "pull-out", "pan-right"] as const)[idx % 4],
      transitionAfter:
        idx < scenes.length - 1
          ? transitionFamily[idx % transitionFamily.length]
          : undefined,
    };
  });

  const guarded = enforceVisualVariety(rawSignatures, undefined, transitionFamily);

  return scenes.map((scene, idx) => {
    const nextTransition = guarded.scenes[idx].transitionAfter;
    if (!nextTransition || !scene.transitionAfter) return scene;
    return {
      ...scene,
      transitionAfter: {
        ...scene.transitionAfter,
        kind: nextTransition,
        rationale: buildTransitionRationale(
          scene.archetype,
          scenes[idx + 1]?.archetype ?? "cta-finale",
          nextTransition,
        ),
      },
    };
  });
};

/**
 * Motor Criativo determinístico baseado em regras de direção de arte e publicidade.
 * Implementa CreativeDirectorProvider para permitir substituição futura por um LLM real.
 */
export class DeterministicCreativeDirector implements CreativeDirectorProvider {
  readonly name = "Deterministic Creative Director v1";
  readonly kind = "deterministic-rules" as const;

  generatePlan(brief: CampaignBrief): CreativePlan {
    const businessCategory = inferBusinessCategory(brief);
    const playbook = CATEGORY_PLAYBOOKS[businessCategory];
    const resolvedStyleId =
      resolveStyleFromReferences(brief.preferredStyle, brief.styleReferences) ??
      playbook.defaultStyle;
    const style = CREATIVE_STYLES[resolvedStyleId];
    const palette = mergeBrandPalette(style, brief);

    const targetAspectRatio = resolveAspectRatio(
      brief.targetPlatform,
      brief.aspectRatioOverride,
    );
    const formatPreset =
      targetAspectRatio === "9:16" ? FORMAT_PRESETS.portrait : FORMAT_PRESETS.landscape;

    const scenes = buildStoryboard(brief, businessCategory, style);
    const transitionDurations = scenes
      .slice(0, -1)
      .map((scene) => scene.transitionAfter?.durationInFrames ?? 0);
    const totalDurationInFrames = computeSeriesDuration(
      scenes.map((scene) => scene.durationInFrames),
      transitionDurations,
    );

    const hook = buildHookCopy(brief, businessCategory);
    const fullScript = scenes.map(
      (scene) =>
        `[${scene.sceneNumber} · ${scene.label}] ${scene.headline}${scene.body ? ` — ${scene.body}` : ""}${scene.ctaButtonLabel ? ` → CTA: ${scene.ctaButtonLabel}` : ""}`,
    );

    const seedKey = `${brief.brandName.trim().toLowerCase()}:${brief.productName.trim().toLowerCase()}:${businessCategory}:${style.id}:${targetAspectRatio}`;
    const seed = hashSeed(seedKey);

    const direction: CreativeDirectionReport = {
      engineKind: this.kind,
      businessCategory,
      styleId: style.id,
      styleLabel: style.label,
      motionGrammarId: style.motionGrammar.id,
      surfaceId: style.surface.id,
      typographyScaleId: style.typographyScale.id,
      targetAspectRatio,
      creativeConcept: playbook.conceptTemplate(brief),
      advertisingAngle: playbook.advertisingAngle,
      openingHook: hook.headline,
      fullScript,
      visualDirection: `${playbook.visualDirection} Estilo: ${style.label} — Superfície: ${style.surface.label} — ${style.compositionRule}`,
      rhythmAndIntensity: `${playbook.rhythmNote} Gramática: ${style.motionGrammar.label} · Tempo ×${style.motionGrammar.timing.tempoMultiplier.toFixed(2)} · Energia ${Math.round(style.motionGrammar.energyLevel * 100)}%.`,
      animationRecommendations: [
        ...playbook.animationRecommendations,
        `Física: ${style.motionGrammar.physicalCharacter}`,
        `Easing: ${style.motionGrammar.enterEasing} / ${style.motionGrammar.exitEasing} · Spring: ${style.motionGrammar.springPreset} · Stagger: ${style.motionGrammar.staggerPattern} · Overshoot: ${style.motionGrammar.allowOvershoot ? "sim" : "não"}.`,
        `Escala tipográfica: ${style.typographyScale.label} (razão ${style.typographyScale.modularRatio}).`,
      ],
      ctaStrategy: `Encerramento direto com botão "${brief.ctaLabel}"${brief.ctaUrl ? ` apontando para ${brief.ctaUrl}` : ""}${brief.offer?.priceText ? ` reforçando ${brief.offer.priceText}` : ""}.`,
    };

    return {
      seedKey,
      seed,
      brief,
      style,
      palette,
      direction,
      scenes,
      totalDurationInFrames,
      fps: FPS,
      width: formatPreset.width,
      height: formatPreset.height,
    };
  }
}

export const defaultCreativeDirector: CreativeDirectorProvider =
  new DeterministicCreativeDirector();

export const generateCreativePlan = (
  brief: CampaignBrief,
  provider: CreativeDirectorProvider = defaultCreativeDirector,
): CreativePlan => provider.generatePlan(brief);
