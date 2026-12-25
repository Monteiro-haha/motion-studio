import { Easing } from "remotion";

/** Biblioteca central de curvas de easing profissionais e determinísticas. */
export const MOTION_EASINGS = {
  linear: Easing.linear,
  /** Entrada editorial limpa com desaceleração longa, sem overshoot. */
  outExpo: Easing.bezier(0.16, 1, 0.3, 1),
  /** Desaceleração sedosa para câmera e elementos principais. */
  outQuint: Easing.bezier(0.22, 1, 0.36, 1),
  /** Entrada firme e rápida para labels, chips e microinterações. */
  outQuart: Easing.bezier(0.25, 1, 0.5, 1),
  /** Transição simétrica e cinematográfica entre blocos. */
  inOutCubic: Easing.bezier(0.65, 0, 0.35, 1),
  /** Aceleração de corte para transições geométricas rápidas. */
  inOutExpo: Easing.bezier(0.87, 0, 0.13, 1),
  /** Saída ágil e decisiva sem arrastar o fim da cena. */
  inQuart: Easing.bezier(0.5, 0, 0.75, 0),
  /** Saída exponencial para cortes secos de alto impacto. */
  inExpo: Easing.bezier(0.7, 0, 0.84, 0),
  /** Leve overshoot editorial controlado para ícones e botões. */
  outBackSoft: Easing.bezier(0.22, 1.18, 0.36, 1),
  /** Curva de estúdio para varreduras de luz e máscaras. */
  editorialSweep: Easing.bezier(0.4, 0.0, 0.16, 1.0),
  /** Assentamento macio para contadores numéricos. */
  counter: Easing.bezier(0.12, 0.9, 0.24, 1),
} as const;

export type MotionEasingName = keyof typeof MOTION_EASINGS;
export type EasingFunction = (t: number) => number;

export const resolveEasing = (
  easing: MotionEasingName | EasingFunction = "outExpo",
): EasingFunction => (typeof easing === "function" ? easing : MOTION_EASINGS[easing]);
