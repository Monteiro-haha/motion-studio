export type AssetKind = "image" | "logo" | "product" | "texture" | "video-still";

export type AssetFit = "cover" | "contain";

export type AssetSlotId =
  | "logo"
  | "hero"
  | "product"
  | "lifestyle"
  | "detail"
  | "background";

export interface AssetItem {
  readonly id: string;
  readonly kind: AssetKind;
  readonly label: string;
  /** Caminho relativo à pasta public/ (ex.: "assets/meu-produto.png"). Nunca invente URLs externas. */
  readonly src?: string;
  readonly alt?: string;
  readonly fit?: AssetFit;
  readonly aspectRatio?: string;
  readonly focalPoint?: string;
}

export interface AssetManifest {
  readonly logo?: AssetItem;
  readonly hero?: AssetItem;
  readonly product?: AssetItem;
  readonly lifestyle?: AssetItem;
  readonly detail?: AssetItem;
  readonly background?: AssetItem;
}

export interface ResolvedAsset {
  readonly id: string;
  readonly slot: AssetSlotId;
  readonly kind: AssetKind;
  readonly label: string;
  /** Se verdadeiro, aponta para arquivo real em public/ e deve usar Img + staticFile. */
  readonly hasFile: boolean;
  readonly src?: string;
  readonly alt: string;
  readonly fit: AssetFit;
  readonly aspectRatio: string;
  readonly focalPoint: string;
  /** Razão explícita quando o placeholder é exibido. */
  readonly placeholderNote?: string;
}
