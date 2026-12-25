import { interpolate } from "remotion";
import { type EasingFunction, type MotionEasingName, resolveEasing } from "./easings";

export interface EnvelopeOptions {
  /** Frame de início da entrada. */
  enterStart?: number;
  /** Duração da entrada em frames. */
  enterDuration?: number;
  /** Duração total da cena ou elemento (opcional para controle automático de saída). */
  totalDuration?: number;
  /** Duração da saída em frames. */
  exitDuration?: number;
  /** Frame explícito de início da saída (sobrescreve cálculo por totalDuration). */
  exitStart?: number;
  enterEasing?: MotionEasingName | EasingFunction;
  exitEasing?: MotionEasingName | EasingFunction;
}

export type EnvelopePhase = "before" | "entering" | "holding" | "exiting" | "after";

export interface EnvelopeResult {
  /** Progresso da entrada (0 -> 1). */
  enter: number;
  /** Progresso da saída (0 -> 1). */
  exit: number;
  /** Progresso líquido de visibilidade (0 -> 1 -> 0). */
  visibility: number;
  /** Progresso normalizado de permanência (0 -> 1 durante o hold). */
  holdProgress: number;
  /** Fase atual do elemento. */
  phase: EnvelopePhase;
}

export const rangeProgress = (
  frame: number,
  start: number,
  end: number,
  easing: MotionEasingName | EasingFunction = "outExpo",
): number => {
  if (end <= start) {
    return frame >= end ? 1 : 0;
  }

  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing(easing),
  });
};

/** Controlador determinístico de entrada, permanência e saída. */
export const computeEnvelope = (
  frame: number,
  options: EnvelopeOptions = {},
): EnvelopeResult => {
  const {
    enterStart = 0,
    enterDuration = 20,
    totalDuration,
    exitDuration = 16,
    exitStart,
    enterEasing = "outExpo",
    exitEasing = "inQuart",
  } = options;

  const enterEnd = enterStart + Math.max(0, enterDuration);
  const resolvedExitStart =
    exitStart !== undefined
      ? exitStart
      : totalDuration !== undefined
        ? Math.max(enterEnd, totalDuration - Math.max(0, exitDuration))
        : undefined;
  const resolvedExitEnd =
    resolvedExitStart !== undefined ? resolvedExitStart + Math.max(0, exitDuration) : undefined;

  const enter = rangeProgress(frame, enterStart, enterEnd, enterEasing);
  const exit =
    resolvedExitStart !== undefined && resolvedExitEnd !== undefined
      ? rangeProgress(frame, resolvedExitStart, resolvedExitEnd, exitEasing)
      : 0;

  const holdProgress =
    resolvedExitStart !== undefined
      ? rangeProgress(frame, enterEnd, resolvedExitStart, "linear")
      : enter >= 1
        ? 1
        : 0;

  let phase: EnvelopePhase;
  if (frame < enterStart) {
    phase = "before";
  } else if (frame < enterEnd) {
    phase = "entering";
  } else if (resolvedExitStart === undefined || frame < resolvedExitStart) {
    phase = "holding";
  } else if (resolvedExitEnd !== undefined && frame < resolvedExitEnd) {
    phase = "exiting";
  } else {
    phase = "after";
  }

  return {
    enter,
    exit,
    visibility: Math.max(0, Math.min(1, enter * (1 - exit))),
    holdProgress,
    phase,
  };
};
