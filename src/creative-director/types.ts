import type { AssetManifest, AssetSlotId } from "../assets";
import type { MotionEasingName, MotionSpringPreset, StaggerPattern, StudioTransitionKind } from "../engine";
import type {
  MotionGrammar,
  MotionGrammarId,
  SurfaceProfile,
  TypographyScaleProfile,
} from "../styles/artDirection.types";
import type { StudioPalette } from "../styles/designSystem";

export type BusinessCategory =
  | "restaurant"
  | "fashion"
  | "technology"
  | "local-service"
  | "premium-product";

export type CampaignObjective =
  | "awareness"
  | "product-launch"
  | "conversion"
  | "branding"
  | "local-trust"
  | "offer";

export type CreativeStyleId =
  | "cinematic"
  | "editorial"
  | "minimalist"
  | "luxury"
  | "bold-commercial"
  | "kinetic-typography"
  | "tech-futuristic";

export type TargetPlatform =
  | "youtube"
  | "instagram-reels"
  | "tiktok"
  | "linkedin"
  | "website"
  | "presentation";

export type BrandIdentityInput = {
  readonly primaryColor?: string;
  readonly secondaryColor?: string;
  readonly backgroundColor?: string;
  readonly textColor?: string;
  readonly tagline?: string;
  readonly toneOfVoice?: string;
};

export type CampaignOfferInput = {
  readonly label?: string;
  readonly priceText?: string;
  readonly numericPrice?: number;
  readonly currencyPrefix?: string;
  readonly note?: string;
};

/** Estrutura completa e tipada do briefing publicitário (campos opcionais seguros). */
export interface CampaignBrief {
  readonly brandName: string;
  readonly productName: string;
  readonly productDescription: string;
  readonly targetAudience: string;
  readonly objective: CampaignObjective;
  readonly differentiators: readonly string[];
  readonly ctaLabel: string;
  readonly ctaUrl?: string;
  readonly offer?: CampaignOfferInput;
  readonly brandIdentity?: BrandIdentityInput;
  readonly styleReferences?: readonly string[];
  readonly preferredStyle?: CreativeStyleId;
  readonly category?: BusinessCategory;
  readonly assets?: AssetManifest;
  readonly targetPlatform: TargetPlatform;
  /** Permite sobrescrever manualmente a proporção se necessário. */
  readonly aspectRatioOverride?: "16:9" | "9:16";
}

export interface CreativeStyleProfile {
  readonly id: CreativeStyleId;
  readonly label: string;
  readonly description: string;
  readonly palette: StudioPalette;
  readonly motionGrammar: MotionGrammar;
  readonly surface: SurfaceProfile;
  readonly typographyScale: TypographyScaleProfile;
  readonly useSerifHighlight: boolean;
  readonly headlineTracking: string;
  readonly headlineWeight: number;
  /** Fator multiplicador de duração (menor = mais ágil, maior = mais contemplativo). */
  readonly tempoMultiplier: number;
  /** Intensidade visual de partículas, luzes e varreduras (0 a 1). */
  readonly energyLevel: number;
  readonly preferredEasing: MotionEasingName;
  readonly preferredSpring: MotionSpringPreset;
  readonly preferredStagger: StaggerPattern;
  readonly transitions: readonly StudioTransitionKind[];
  readonly transitionFrames: number;
  readonly compositionRule: string;
  readonly motionRule: string;
  readonly typographyRule: string;
}

export type StoryboardArchetype =
  | "opening-hook"
  | "visual-desire"
  | "editorial-lookbook"
  | "product-hero"
  | "story-proof"
  | "benefits-grid"
  | "offer-spotlight"
  | "cta-finale";

export interface StoryboardMetric {
  readonly value: number;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly decimals?: number;
  readonly label: string;
}

export interface StoryboardCard {
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly metric?: string;
}

export interface StoryboardScene {
  readonly id: string;
  readonly sceneNumber: string;
  readonly archetype: StoryboardArchetype;
  readonly label: string;
  readonly eyebrow: string;
  readonly headline: string;
  readonly highlightWords: readonly string[];
  readonly body?: string;
  readonly tagline?: string;
  readonly lowerThird?: {
    readonly tag: string;
    readonly title: string;
    readonly subtitle: string;
  };
  readonly metric?: StoryboardMetric;
  readonly secondaryMetrics?: readonly StoryboardMetric[];
  readonly cards?: readonly StoryboardCard[];
  readonly assetSlot?: AssetSlotId;
  readonly assetCaption?: string;
  readonly ctaButtonLabel?: string;
  readonly ctaUrl?: string;
  readonly ctaHelper?: string;
  readonly productBadge?: string;
  readonly productSubtitle?: string;
  readonly durationInFrames: number;
  readonly transitionAfter?: {
    readonly kind: StudioTransitionKind;
    readonly durationInFrames: number;
    readonly rationale: string;
  };
  readonly animationNote: string;
}

export interface CreativeDirectionReport {
  readonly engineKind: "deterministic-rules" | "llm-provider";
  readonly businessCategory: BusinessCategory;
  readonly styleId: CreativeStyleId;
  readonly styleLabel: string;
  readonly motionGrammarId: MotionGrammarId;
  readonly surfaceId: string;
  readonly typographyScaleId: string;
  readonly targetAspectRatio: "16:9" | "9:16";
  readonly creativeConcept: string;
  readonly advertisingAngle: string;
  readonly openingHook: string;
  readonly fullScript: readonly string[];
  readonly visualDirection: string;
  readonly rhythmAndIntensity: string;
  readonly animationRecommendations: readonly string[];
  readonly ctaStrategy: string;
}

export interface CreativePlan {
  readonly seedKey: string;
  readonly seed: number;
  readonly brief: CampaignBrief;
  readonly style: CreativeStyleProfile;
  readonly palette: StudioPalette;
  readonly direction: CreativeDirectionReport;
  readonly scenes: readonly StoryboardScene[];
  readonly totalDurationInFrames: number;
  readonly fps: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Interface extensível para futura integração com LLM (OpenAI, Gemini, Anthropic etc.)
 * sem acoplar o planner ou as composições Remotion a um provedor específico.
 */
export interface CreativeDirectorProvider {
  readonly name: string;
  readonly kind: "deterministic-rules" | "llm-provider";
  generatePlan(brief: CampaignBrief): CreativePlan;
}
