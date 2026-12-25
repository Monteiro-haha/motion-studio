export type SafeZonePlatform =
  | "broadcast-16x9"
  | "youtube-16x9"
  | "reels-9x16"
  | "tiktok-9x16"
  | "shorts-9x16";

export interface Insets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface SafeZoneSpec {
  readonly id: SafeZonePlatform;
  readonly label: string;
  readonly width: number;
  readonly height: number;
  /** Margens livres de UI nativa da plataforma (botões, legendas, cabeçalho). */
  readonly safe: Insets;
  /** Margem óptica extra para conforto visual de título/CTA. */
  readonly titleSafe: Insets;
}

/**
 * Zonas seguras reais baseadas na sobreposição de interface das principais
 * plataformas verticais (Reels, TikTok, Shorts) e horizontais (YouTube/Broadcast).
 */
export const SAFE_ZONES: Record<SafeZonePlatform, SafeZoneSpec> = {
  "broadcast-16x9": {
    id: "broadcast-16x9",
    label: "Broadcast 16:9",
    width: 1920,
    height: 1080,
    safe: { top: 54, right: 96, bottom: 54, left: 96 },
    titleSafe: { top: 82, right: 120, bottom: 92, left: 120 },
  },
  "youtube-16x9": {
    id: "youtube-16x9",
    label: "YouTube 16:9",
    width: 1920,
    height: 1080,
    safe: { top: 64, right: 84, bottom: 72, left: 84 },
    titleSafe: { top: 88, right: 104, bottom: 104, left: 104 },
  },
  "reels-9x16": {
    id: "reels-9x16",
    label: "Instagram Reels 9:16",
    width: 1080,
    height: 1920,
    // Reserva topo (perfil/áudio), base (legenda/CTA nativo) e direita (likes/comentários).
    safe: { top: 200, right: 140, bottom: 320, left: 72 },
    titleSafe: { top: 224, right: 156, bottom: 356, left: 84 },
  },
  "tiktok-9x16": {
    id: "tiktok-9x16",
    label: "TikTok 9:16",
    width: 1080,
    height: 1920,
    safe: { top: 180, right: 148, bottom: 360, left: 68 },
    titleSafe: { top: 208, right: 164, bottom: 392, left: 80 },
  },
  "shorts-9x16": {
    id: "shorts-9x16",
    label: "YouTube Shorts 9:16",
    width: 1080,
    height: 1920,
    safe: { top: 168, right: 136, bottom: 310, left: 72 },
    titleSafe: { top: 196, right: 152, bottom: 344, left: 84 },
  },
};

export const resolveSafeZone = (
  width: number,
  height: number,
  platformHint?: string,
): SafeZoneSpec => {
  const isPortrait = height > width;
  const hint = (platformHint ?? "").toLowerCase();

  if (isPortrait) {
    if (hint.includes("tiktok")) return SAFE_ZONES["tiktok-9x16"];
    if (hint.includes("short")) return SAFE_ZONES["shorts-9x16"];
    return SAFE_ZONES["reels-9x16"];
  }

  if (hint.includes("presentation") || hint.includes("broadcast")) {
    return SAFE_ZONES["broadcast-16x9"];
  }
  return SAFE_ZONES["youtube-16x9"];
};
