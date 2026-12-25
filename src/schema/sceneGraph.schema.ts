import { z } from "zod";

const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const focalPointSchema = z.object({
  /** Coordenada X normalizada (0 = esquerda, 1 = direita). */
  x: z.number().min(0).max(1),
  /** Coordenada Y normalizada (0 = topo, 1 = base). */
  y: z.number().min(0).max(1),
});

export const sceneGraphAssetSlotSchema = z.object({
  slot: z.enum(["logo", "hero", "product", "lifestyle", "detail", "background"]),
  kind: z.enum(["image", "logo", "product", "texture", "video-still"]),
  label: z.string().min(1).max(120),
  src: z.string().optional(),
  hasBackgroundRemoval: z.boolean().optional(),
  focalPoint: focalPointSchema.optional(),
  ttsDurationSec: z.number().positive().max(120).optional(),
});

export const sceneGraphNodeSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["HOOK", "CONTEXT", "HERO_PRODUCT", "FEATURE_PROOF", "OFFER", "CTA"]),
  layout: z.enum([
    "editorial-split",
    "full-bleed-hero",
    "swiss-poster",
    "framed-showcase",
    "modular-bento",
    "minimalist-focus",
  ]),
  camera: z.enum(["push-in", "pull-out", "pan-left", "pan-right"]),
  energy: z.enum(["low", "medium", "high"]),
  durationInFrames: z.number().int().min(60).max(300),
  eyebrow: z.string().max(80).optional(),
  headline: z.string().min(1).max(120),
  body: z.string().max(260).optional(),
  ctaLabel: z.string().max(48).optional(),
  assets: z.array(sceneGraphAssetSlotSchema).max(4).optional(),
  transitionAfter: z
    .object({
      kind: z.enum([
        "shutter",
        "diagonal",
        "iris",
        "slide-left",
        "slide-up",
        "fade",
        "wipe-right",
        "whip-pan",
        "zoom-through",
        "match-cut",
      ]),
      durationInFrames: z.number().int().min(6).max(36),
    })
    .optional(),
  ttsDurationSec: z.number().positive().max(30).optional(),
});

/**
 * Contrato versionado SceneGraph v1 — JSON serializável que desacopla
 * completamente "quem decide o storyboard" (determinístico ou futuro LLM/VLM)
 * de "quem renderiza o vídeo" (Remotion).
 */
export const sceneGraphV1Schema = z.object({
  schemaVersion: z.literal("1.0"),
  seed: z.number().int().nonnegative(),
  brandName: z.string().min(1).max(80),
  styleId: z.enum([
    "cinematic",
    "editorial",
    "minimalist",
    "luxury",
    "bold-commercial",
    "kinetic-typography",
    "tech-futuristic",
  ]),
  aspectRatio: z.enum(["16:9", "9:16"]),
  fps: z.number().int().min(24).max(60),
  width: z.number().int().min(360).max(3840),
  height: z.number().int().min(360).max(3840),
  accentColor: hexColorSchema,
  backgroundColor: hexColorSchema,
  bpm: z.number().min(40).max(220).optional(),
  scenes: z.array(sceneGraphNodeSchema).min(1).max(12),
});

export type FocalPoint = z.infer<typeof focalPointSchema>;
export type SceneGraphAssetSlot = z.infer<typeof sceneGraphAssetSlotSchema>;
export type SceneGraphNode = z.infer<typeof sceneGraphNodeSchema>;
export type SceneGraphV1 = z.infer<typeof sceneGraphV1Schema>;
