import { AbsoluteFill, useVideoConfig } from "remotion";
import { STUDIO_FONTS, Z_INDEX } from "../styles/designSystem";
import { createGridSystem } from "./gridSystem";

export interface DebugOverlayProps {
  enabled?: boolean;
  platformHint?: string;
  label?: string;
}

/**
 * Overlay opcional de debug exibindo grid (12 cols 16:9 / 6 cols 9:16) e
 * safe zones reais (Reels/TikTok/Shorts/YouTube). Desligado por padrão em produção.
 */
export const DebugOverlay: React.FC<DebugOverlayProps> = ({
  enabled = false,
  platformHint,
  label,
}) => {
  const { width, height } = useVideoConfig();
  if (!enabled) return null;

  const grid = createGridSystem(width, height, platformHint);
  const { safe } = grid.safeZone;
  const cols = Array.from({ length: grid.columns }, (_, idx) => idx + 1);

  return (
    <AbsoluteFill style={{ zIndex: Z_INDEX.transition + 20, pointerEvents: "none" }}>
      {/* Áreas bloqueadas por UI da plataforma (topo/baixo/direita) */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: safe.top, backgroundColor: "rgba(239, 68, 68, 0.16)", borderBottom: "1px dashed rgba(239, 68, 68, 0.7)" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: safe.bottom, backgroundColor: "rgba(239, 68, 68, 0.16)", borderTop: "1px dashed rgba(239, 68, 68, 0.7)" }} />
      <div style={{ position: "absolute", top: safe.top, bottom: safe.bottom, right: 0, width: safe.right, backgroundColor: "rgba(239, 68, 68, 0.12)", borderLeft: "1px dashed rgba(239, 68, 68, 0.65)" }} />
      <div style={{ position: "absolute", top: safe.top, bottom: safe.bottom, left: 0, width: safe.left, backgroundColor: "rgba(239, 68, 68, 0.12)", borderRight: "1px dashed rgba(239, 68, 68, 0.65)" }} />

      {/* Colunas do grid editorial */}
      {cols.map((col) => {
        const rect = grid.span(col, col);
        return (
          <div
            key={col}
            style={{
              position: "absolute",
              left: rect.x,
              top: rect.y,
              width: rect.width,
              height: rect.height,
              backgroundColor: "rgba(56, 189, 248, 0.08)",
              borderLeft: "1px solid rgba(56, 189, 248, 0.35)",
              borderRight: "1px solid rgba(56, 189, 248, 0.35)",
            }}
          />
        );
      })}

      {/* Borda title-safe */}
      <div
        style={{
          position: "absolute",
          left: grid.contentArea.x,
          top: grid.contentArea.y,
          width: grid.contentArea.width,
          height: grid.contentArea.height,
          border: "2px solid rgba(34, 197, 94, 0.75)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          padding: "6px 12px",
          borderRadius: 6,
          backgroundColor: "rgba(0, 0, 0, 0.82)",
          color: "#22C55E",
          fontFamily: STUDIO_FONTS.mono,
          fontSize: 14,
          letterSpacing: "0.06em",
        }}
      >
        DEBUG · {grid.safeZone.label} · {grid.columns} cols{label ? ` · ${label}` : ""}
      </div>
    </AbsoluteFill>
  );
};
