import type { Insets, SafeZoneSpec } from "./safeZones";
import { resolveSafeZone } from "./safeZones";

export interface GridRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface GridSystem {
  readonly isPortrait: boolean;
  readonly columns: number;
  readonly rows: number;
  readonly gutterX: number;
  readonly gutterY: number;
  readonly width: number;
  readonly height: number;
  readonly safeZone: SafeZoneSpec;
  readonly safe: Insets;
  readonly contentArea: GridRect;
  readonly columnWidth: number;
  readonly rowHeight: number;
  /** Retorna retângulo exato ocupando colunas [colStart..colEnd] e linhas [rowStart..rowEnd] (1-indexado, inclusivo). */
  span: (colStart: number, colEnd: number, rowStart?: number, rowEnd?: number) => GridRect;
}

/**
 * Sistema de grid editorial: 12 colunas em 16:9 e 6 colunas em 9:16,
 * sempre contido dentro da safe zone real da plataforma.
 */
export const createGridSystem = (
  width: number,
  height: number,
  platformHint?: string,
): GridSystem => {
  const isPortrait = height > width;
  const safeZone = resolveSafeZone(width, height, platformHint);
  const safe = safeZone.titleSafe;

  const columns = isPortrait ? 6 : 12;
  const rows = isPortrait ? 12 : 8;
  const gutterX = isPortrait ? 20 : 28;
  const gutterY = isPortrait ? 20 : 24;

  const contentArea: GridRect = {
    x: safe.left,
    y: safe.top,
    width: Math.max(200, width - safe.left - safe.right),
    height: Math.max(200, height - safe.top - safe.bottom),
  };

  const columnWidth = (contentArea.width - gutterX * (columns - 1)) / columns;
  const rowHeight = (contentArea.height - gutterY * (rows - 1)) / rows;

  const span = (
    colStart: number,
    colEnd: number,
    rowStart = 1,
    rowEnd = rows,
  ): GridRect => {
    const cs = Math.max(1, Math.min(columns, colStart));
    const ce = Math.max(cs, Math.min(columns, colEnd));
    const rs = Math.max(1, Math.min(rows, rowStart));
    const re = Math.max(rs, Math.min(rows, rowEnd));

    return {
      x: contentArea.x + (cs - 1) * (columnWidth + gutterX),
      y: contentArea.y + (rs - 1) * (rowHeight + gutterY),
      width: (ce - cs + 1) * columnWidth + (ce - cs) * gutterX,
      height: (re - rs + 1) * rowHeight + (re - rs) * gutterY,
    };
  };

  return {
    isPortrait,
    columns,
    rows,
    gutterX,
    gutterY,
    width,
    height,
    safeZone,
    safe,
    contentArea,
    columnWidth,
    rowHeight,
    span,
  };
};
