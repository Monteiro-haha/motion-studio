import type {
  AssetItem,
  AssetKind,
  AssetManifest,
  AssetSlotId,
  ResolvedAsset,
} from "./types";

const isValidLocalAssetPath = (src?: string): src is string => {
  if (!src) return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  // Bloqueia URLs externas não verificadas e esquemas file:// locais.
  if (/^(https?:|data:|file:|blob:)/i.test(trimmed)) return false;
  if (trimmed.includes("..")) return false;
  return true;
};

const defaultAspectForSlot = (slot: AssetSlotId, isPortrait: boolean): string => {
  switch (slot) {
    case "logo":
      return "1 / 1";
    case "hero":
      return isPortrait ? "4 / 5" : "16 / 10";
    case "lifestyle":
      return isPortrait ? "4 / 5" : "4 / 5";
    case "detail":
      return "4 / 3";
    case "product":
      return isPortrait ? "4 / 3" : "16 / 10";
    case "background":
      return isPortrait ? "9 / 16" : "16 / 9";
  }
};

export interface ResolveSlotOptions {
  slot: AssetSlotId;
  item?: AssetItem;
  fallbackLabel: string;
  fallbackKind?: AssetKind;
  isPortrait?: boolean;
}

/**
 * Resolve um asset para renderização segura.
 * Quando o arquivo real não foi fornecido, retorna um placeholder explicitamente identificado.
 */
export const resolveAssetSlot = ({
  slot,
  item,
  fallbackLabel,
  fallbackKind = "image",
  isPortrait = false,
}: ResolveSlotOptions): ResolvedAsset => {
  const aspectRatio = item?.aspectRatio ?? defaultAspectForSlot(slot, isPortrait);
  const fit = item?.fit ?? (slot === "logo" ? "contain" : "cover");
  const focalPoint = item?.focalPoint ?? "50% 50%";

  if (item && isValidLocalAssetPath(item.src)) {
    return {
      id: item.id,
      slot,
      kind: item.kind,
      label: item.label,
      hasFile: true,
      src: item.src.replace(/^\/+/, ""),
      alt: item.alt ?? item.label,
      fit,
      aspectRatio,
      focalPoint,
    };
  }

  return {
    id: item?.id ?? `placeholder-${slot}`,
    slot,
    kind: item?.kind ?? fallbackKind,
    label: item?.label ?? fallbackLabel,
    hasFile: false,
    alt: item?.alt ?? fallbackLabel,
    fit,
    aspectRatio,
    focalPoint,
    placeholderNote: item?.src
      ? `ASSET INVÁLIDO OU NÃO LOCAL — PLACEHOLDER (${slot.toUpperCase()})`
      : `PLACEHOLDER VISUAL — ADICIONAR EM public/assets/ (${slot.toUpperCase()})`,
  };
};

export const resolveManifest = (
  manifest: AssetManifest | undefined,
  labels: Partial<Record<AssetSlotId, string>>,
  isPortrait = false,
): Record<AssetSlotId, ResolvedAsset> => ({
  logo: resolveAssetSlot({
    slot: "logo",
    item: manifest?.logo,
    fallbackLabel: labels.logo ?? "LOGOTIPO DA MARCA",
    fallbackKind: "logo",
    isPortrait,
  }),
  hero: resolveAssetSlot({
    slot: "hero",
    item: manifest?.hero,
    fallbackLabel: labels.hero ?? "IMAGEM PRINCIPAL (HERO)",
    fallbackKind: "image",
    isPortrait,
  }),
  product: resolveAssetSlot({
    slot: "product",
    item: manifest?.product,
    fallbackLabel: labels.product ?? "FOTO / RENDER DO PRODUTO",
    fallbackKind: "product",
    isPortrait,
  }),
  lifestyle: resolveAssetSlot({
    slot: "lifestyle",
    item: manifest?.lifestyle,
    fallbackLabel: labels.lifestyle ?? "IMAGEM EDITORIAL / LIFESTYLE",
    fallbackKind: "image",
    isPortrait,
  }),
  detail: resolveAssetSlot({
    slot: "detail",
    item: manifest?.detail,
    fallbackLabel: labels.detail ?? "DETALHE / TEXTURA",
    fallbackKind: "texture",
    isPortrait,
  }),
  background: resolveAssetSlot({
    slot: "background",
    item: manifest?.background,
    fallbackLabel: labels.background ?? "FUNDO AMBIENTE",
    fallbackKind: "texture",
    isPortrait,
  }),
});
