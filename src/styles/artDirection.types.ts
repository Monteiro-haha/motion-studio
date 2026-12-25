import type { MotionEasingName, MotionSpringPreset, StaggerPattern, StudioTransitionKind } from "../engine";
import type { StudioPalette } from "./designSystem";

export type MotionGrammarId =
  | "editorial"
  | "precision"
  | "sensory"
  | "cinematic"
  | "minimalist"
  | "luxury"
  | "kinetic";

export interface MotionTimingProfile {
  /** Duração base (frames @ 30fps) para entrada de elementos primários. */
  readonly enterFrames: number;
  /** Duração base (frames @ 30fps) para saída. */
  readonly exitFrames: number;
  /** Espaçamento entre itens em sequências stagger. */
  readonly staggerFrames: number;
  /** Multiplicador de duração de permanência (leitura). */
  readonly tempoMultiplier: number;
  /** Duração base das transições entre cenas. */
  readonly transitionFrames: number;
}

export interface CameraMotionProfile {
  /** Intensidade de zoom contínuo (ex.: 1.045 -> 1.0). */
  readonly pushAmount: number;
  /** Amplitude máxima de pan lateral (px). */
  readonly panRangePx: number;
  /** Amplitude de micro-deriva orgânica (px). */
  readonly microFloatPx: number;
  /** Rotação óptica sutil durante entrada (graus). */
  readonly settleTiltDeg: number;
}

export interface MotionGrammar {
  readonly id: MotionGrammarId;
  readonly label: string;
  readonly physicalCharacter: string;
  readonly enterEasing: MotionEasingName;
  readonly exitEasing: MotionEasingName;
  readonly cameraEasing: MotionEasingName;
  readonly springPreset: MotionSpringPreset;
  readonly staggerPattern: StaggerPattern;
  readonly allowOvershoot: boolean;
  readonly energyLevel: number;
  readonly timing: MotionTimingProfile;
  readonly camera: CameraMotionProfile;
  readonly preferredTransitions: readonly StudioTransitionKind[];
}

export interface SurfaceProfile {
  readonly id: string;
  readonly label: string;
  /** Ângulo do gradiente direcional principal em graus. */
  readonly gradientAngleDeg: number;
  /** Intensidade da luz direcional primária (0 a 1). */
  readonly primaryLightOpacity: number;
  /** Intensidade da luz secundária de recorte (0 a 1). */
  readonly rimLightOpacity: number;
  /** Força da vinheta óptica nas bordas (0 a 1). */
  readonly vignetteStrength: number;
  /** Opacidade do grão SVG cinematográfico leve (0 desativa). */
  readonly grainOpacity: number;
  /** Frequência base do ruído SVG de grão. */
  readonly grainFrequency: number;
  /** Exibe grade arquitetural sutil no fundo. */
  readonly showGrid: boolean;
  /** Opacidade da grade quando habilitada. */
  readonly gridOpacity: number;
  /** Intensidade da varredura especular de luz (0 a 1). */
  readonly sheenIntensity: number;
  /** Quantidade base de partículas ambientes. */
  readonly particleCount: number;
}

export interface TypographyScaleProfile {
  readonly id: string;
  readonly label: string;
  /** Razão modular entre níveis (ex.: 1.25 major third, 1.333 perfect fourth). */
  readonly modularRatio: number;
  readonly useSerifHighlight: boolean;
  readonly headlineWeight: number;
  readonly headlineTracking: string;
  readonly headlineLineHeight: number;
  readonly eyebrowTracking: string;
  readonly bodyLineHeight: number;
  /** Ajuste relativo da escala de título (1.0 = padrão). */
  readonly heroScaleFactor: number;
  /** Escala da palavra destacada em relação ao título base. */
  readonly highlightScaleRatio: number;
}

export interface ArtDirectionSystem {
  readonly palette: StudioPalette;
  readonly motionGrammar: MotionGrammar;
  readonly surface: SurfaceProfile;
  readonly typographyScale: TypographyScaleProfile;
  readonly compositionRule: string;
  readonly motionRule: string;
  readonly typographyRule: string;
}
