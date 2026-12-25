import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";

/** Helpers para desenho progressivo de linhas, formas geométricas e paths SVG. */
export const drawPathProps = (progress: number, pathD: string) => {
  const clamped = Math.max(0, Math.min(1, progress));
  return evolvePath(clamped, pathD);
};

export const samplePathPoint = (
  progress: number,
  pathD: string,
  fallback: { x: number; y: number } = { x: 0, y: 0 },
): { x: number; y: number } => {
  const clamped = Math.max(0, Math.min(1, progress));
  const length = getLength(pathD);
  return getPointAtLength(pathD, length * clamped) ?? fallback;
};

export const lineGrowTransform = (
  progress: number,
  axis: "x" | "y" = "x",
  origin: "left" | "center" | "right" | "top" | "bottom" = "left",
) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const transformOrigin =
    axis === "x"
      ? `${origin === "top" || origin === "bottom" ? "left" : origin} center`
      : `center ${origin === "left" || origin === "right" ? "top" : origin}`;

  return {
    transform: axis === "x" ? `scaleX(${clamped.toFixed(4)})` : `scaleY(${clamped.toFixed(4)})`,
    transformOrigin,
  };
};

export const arcDashProps = (
  progress: number,
  radius: number,
): { strokeDasharray: string; strokeDashoffset: number } => {
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  return {
    strokeDasharray: `${circumference.toFixed(2)} ${circumference.toFixed(2)}`,
    strokeDashoffset: circumference * (1 - clamped),
  };
};
