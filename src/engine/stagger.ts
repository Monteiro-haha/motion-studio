export type StaggerPattern = "forward" | "reverse" | "center-out" | "edges-in" | "wave";

export interface StaggerOptions {
  baseDelay?: number;
  stepFrames?: number;
  pattern?: StaggerPattern;
}

/** Calcula o atraso determinístico em frames para um item de sequência. */
export const getStaggerDelay = (
  index: number,
  total: number,
  options: StaggerOptions = {},
): number => {
  const { baseDelay = 0, stepFrames = 4, pattern = "forward" } = options;
  const safeTotal = Math.max(1, total);
  const clamped = Math.max(0, Math.min(safeTotal - 1, index));

  switch (pattern) {
    case "reverse":
      return baseDelay + (safeTotal - 1 - clamped) * stepFrames;
    case "center-out": {
      const center = (safeTotal - 1) / 2;
      return baseDelay + Math.abs(clamped - center) * stepFrames;
    }
    case "edges-in": {
      const center = (safeTotal - 1) / 2;
      const maxDist = center;
      return baseDelay + (maxDist - Math.abs(clamped - center)) * stepFrames;
    }
    case "wave": {
      const phase = safeTotal <= 1 ? 0 : clamped / (safeTotal - 1);
      return baseDelay + (0.5 - 0.5 * Math.cos(phase * Math.PI)) * stepFrames * (safeTotal - 1);
    }
    case "forward":
    default:
      return baseDelay + clamped * stepFrames;
  }
};

/** Gera o array completo de atrasos para todos os itens. */
export const buildStaggerSchedule = (
  total: number,
  options: StaggerOptions = {},
): number[] => Array.from({ length: total }, (_, index) => getStaggerDelay(index, total, options));
