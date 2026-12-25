import { z } from "zod";
import type { CampaignBrief } from "./types";

const assetItemSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["image", "logo", "product", "texture", "video-still"]),
  label: z.string().min(1),
  src: z.string().optional(),
  alt: z.string().optional(),
  fit: z.enum(["cover", "contain"]).optional(),
  aspectRatio: z.string().optional(),
  focalPoint: z.string().optional(),
});

export const campaignBriefSchema = z.object({
  brandName: z.string().min(1),
  productName: z.string().min(1),
  productDescription: z.string().min(1),
  targetAudience: z.string().min(1),
  objective: z.enum([
    "awareness",
    "product-launch",
    "conversion",
    "branding",
    "local-trust",
    "offer",
  ]),
  differentiators: z.array(z.string().min(1)).min(1),
  ctaLabel: z.string().min(1),
  ctaUrl: z.string().optional(),
  offer: z
    .object({
      label: z.string().optional(),
      priceText: z.string().optional(),
      numericPrice: z.number().optional(),
      currencyPrefix: z.string().optional(),
      note: z.string().optional(),
    })
    .optional(),
  brandIdentity: z
    .object({
      primaryColor: z.string().optional(),
      secondaryColor: z.string().optional(),
      backgroundColor: z.string().optional(),
      textColor: z.string().optional(),
      tagline: z.string().optional(),
      toneOfVoice: z.string().optional(),
    })
    .optional(),
  styleReferences: z.array(z.string()).optional(),
  preferredStyle: z
    .enum([
      "cinematic",
      "editorial",
      "minimalist",
      "luxury",
      "bold-commercial",
      "kinetic-typography",
      "tech-futuristic",
    ])
    .optional(),
  category: z
    .enum(["restaurant", "fashion", "technology", "local-service", "premium-product"])
    .optional(),
  assets: z
    .object({
      logo: assetItemSchema.optional(),
      hero: assetItemSchema.optional(),
      product: assetItemSchema.optional(),
      lifestyle: assetItemSchema.optional(),
      detail: assetItemSchema.optional(),
      background: assetItemSchema.optional(),
    })
    .optional(),
  targetPlatform: z.enum([
    "youtube",
    "instagram-reels",
    "tiktok",
    "linkedin",
    "website",
    "presentation",
  ]),
  aspectRatioOverride: z.enum(["16:9", "9:16"]).optional(),
});

/** Valida e normaliza um briefing mantendo segurança total para campos opcionais. */
export const validateBrief = (input: CampaignBrief): CampaignBrief =>
  campaignBriefSchema.parse(input);
