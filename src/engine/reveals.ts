export type RevealMode =
  | "up"
  | "down"
  | "left"
  | "right"
  | "center-x"
  | "center-y"
  | "iris";

/** Retorna clip-path determinístico para máscaras e reveals de texto/blocos. */
export const getRevealClipPath = (
  progress: number,
  mode: RevealMode = "up",
): string => {
  const p = Math.max(0, Math.min(1, progress));
  const inv = (1 - p) * 100;

  switch (mode) {
    case "down":
      return `inset(0% 0% ${inv.toFixed(2)}% 0%)`;
    case "left":
      return `inset(0% 0% 0% ${inv.toFixed(2)}%)`;
    case "right":
      return `inset(0% ${inv.toFixed(2)}% 0% 0%)`;
    case "center-x": {
      const half = inv / 2;
      return `inset(0% ${half.toFixed(2)}% 0% ${half.toFixed(2)}%)`;
    }
    case "center-y": {
      const half = inv / 2;
      return `inset(${half.toFixed(2)}% 0% ${half.toFixed(2)}% 0%)`;
    }
    case "iris": {
      const radius = p * 82;
      return `circle(${radius.toFixed(2)}% at 50% 50%)`;
    }
    case "up":
    default:
      return `inset(${inv.toFixed(2)}% 0% 0% 0%)`;
  }
};

export const getMaskSlideStyle = (
  enter: number,
  exit = 0,
  mode: RevealMode = "up",
  distancePct = 108,
): {
  clipPath: string;
  transform: string;
  opacity: number;
} => {
  const visible = Math.max(0, Math.min(1, enter * (1 - exit)));
  const clipPath = getRevealClipPath(visible, mode);

  let tx = 0;
  let ty = 0;
  if (mode === "up") {
    ty = (1 - enter) * distancePct - exit * distancePct * 0.7;
  } else if (mode === "down") {
    ty = -(1 - enter) * distancePct + exit * distancePct * 0.7;
  } else if (mode === "left") {
    tx = (1 - enter) * distancePct - exit * distancePct * 0.7;
  } else if (mode === "right") {
    tx = -(1 - enter) * distancePct + exit * distancePct * 0.7;
  }

  return {
    clipPath,
    transform: `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0)`,
    opacity: visible > 0.005 ? Math.min(1, visible * 1.4) : 0,
  };
};
