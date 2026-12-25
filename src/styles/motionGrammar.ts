import type { MotionGrammar, MotionGrammarId } from "./artDirection.types";

/**
 * Gramáticas de Movimento — definem a assinatura física real (curva, peso,
 * câmera, overshoot e cadência) de cada linguagem de direção de arte.
 */
export const MOTION_GRAMMARS: Record<MotionGrammarId, MotionGrammar> = {
  /** Moda: desaceleração longa, entradas silenciosas, zero pressa. */
  editorial: {
    id: "editorial",
    label: "Editorial",
    physicalCharacter: "Desaceleração longa, máscaras suaves e pausas respiradas de revista.",
    enterEasing: "outExpo",
    exitEasing: "inOutCubic",
    cameraEasing: "outQuint",
    springPreset: "weighted",
    staggerPattern: "forward",
    allowOvershoot: false,
    energyLevel: 0.44,
    timing: {
      enterFrames: 28,
      exitFrames: 18,
      staggerFrames: 5,
      tempoMultiplier: 1.18,
      transitionFrames: 22,
    },
    camera: {
      pushAmount: 0.028,
      panRangePx: 10,
      microFloatPx: 2.0,
      settleTiltDeg: 0,
    },
    preferredTransitions: ["fade", "iris", "wipe-right"],
  },

  /** Tecnologia: springs firmes, alinhamento rígido, precisão cirúrgica. */
  precision: {
    id: "precision",
    label: "Precision",
    physicalCharacter: "Resposta firme, baixo overshoot, cortes geométricos e eixo exato.",
    enterEasing: "outExpo",
    exitEasing: "inExpo",
    cameraEasing: "outQuart",
    springPreset: "snappy",
    staggerPattern: "forward",
    allowOvershoot: false,
    energyLevel: 0.86,
    timing: {
      enterFrames: 18,
      exitFrames: 12,
      staggerFrames: 3,
      tempoMultiplier: 0.94,
      transitionFrames: 15,
    },
    camera: {
      pushAmount: 0.032,
      panRangePx: 14,
      microFloatPx: 1.2,
      settleTiltDeg: 0,
    },
    preferredTransitions: ["shutter", "wipe-right", "diagonal"],
  },

  /** Restaurante / Gastronomia: orgânico, quente, leve overshoot tátil e aproximação macro. */
  sensory: {
    id: "sensory",
    label: "Sensory / Organic",
    physicalCharacter: "Curvas orgânicas com leve elasticidade tátil e aproximação macro sobre o produto.",
    enterEasing: "outBackSoft",
    exitEasing: "inQuart",
    cameraEasing: "outQuint",
    springPreset: "tactile",
    staggerPattern: "center-out",
    allowOvershoot: true,
    energyLevel: 0.94,
    timing: {
      enterFrames: 17,
      exitFrames: 13,
      staggerFrames: 3,
      tempoMultiplier: 0.90,
      transitionFrames: 15,
    },
    camera: {
      pushAmount: 0.068,
      panRangePx: 18,
      microFloatPx: 4.0,
      settleTiltDeg: 0.8,
    },
    preferredTransitions: ["diagonal", "shutter", "slide-left"],
  },

  /** Cinema: peso dramático, câmera lenta contínua e atmosfera profunda. */
  cinematic: {
    id: "cinematic",
    label: "Cinematic",
    physicalCharacter: "Peso cinematográfico, deriva lenta contínua e revelações progressivas.",
    enterEasing: "outQuint",
    exitEasing: "inOutCubic",
    cameraEasing: "outQuint",
    springPreset: "weighted",
    staggerPattern: "center-out",
    allowOvershoot: false,
    energyLevel: 0.72,
    timing: {
      enterFrames: 26,
      exitFrames: 18,
      staggerFrames: 4,
      tempoMultiplier: 1.12,
      transitionFrames: 20,
    },
    camera: {
      pushAmount: 0.052,
      panRangePx: 16,
      microFloatPx: 3.0,
      settleTiltDeg: 0.3,
    },
    preferredTransitions: ["iris", "fade", "diagonal"],
  },

  /** Minimalista: criticamente amortecido, seco, silencioso. */
  minimalist: {
    id: "minimalist",
    label: "Minimalist",
    physicalCharacter: "Movimento criticamente amortecido sem rebote nem ornamento.",
    enterEasing: "outExpo",
    exitEasing: "inQuart",
    cameraEasing: "outQuart",
    springPreset: "criticallyDamped",
    staggerPattern: "forward",
    allowOvershoot: false,
    energyLevel: 0.28,
    timing: {
      enterFrames: 20,
      exitFrames: 14,
      staggerFrames: 4,
      tempoMultiplier: 1.08,
      transitionFrames: 16,
    },
    camera: {
      pushAmount: 0.015,
      panRangePx: 6,
      microFloatPx: 0.8,
      settleTiltDeg: 0,
    },
    preferredTransitions: ["fade", "slide-up"],
  },

  /** Luxo: solene, simétrico, pausas amplas e desaceleração sedosa. */
  luxury: {
    id: "luxury",
    label: "Luxury",
    physicalCharacter: "Gestos contidos e solenes com longas pausas de contemplação.",
    enterEasing: "outQuint",
    exitEasing: "inOutCubic",
    cameraEasing: "outQuint",
    springPreset: "weighted",
    staggerPattern: "center-out",
    allowOvershoot: false,
    energyLevel: 0.40,
    timing: {
      enterFrames: 32,
      exitFrames: 20,
      staggerFrames: 6,
      tempoMultiplier: 1.24,
      transitionFrames: 24,
    },
    camera: {
      pushAmount: 0.035,
      panRangePx: 8,
      microFloatPx: 1.8,
      settleTiltDeg: 0,
    },
    preferredTransitions: ["fade", "iris"],
  },

  /** Tipografia cinética: percussivo, rápido, ondas de palavras e cortes limpos. */
  kinetic: {
    id: "kinetic",
    label: "Kinetic",
    physicalCharacter: "Cadência percussiva por palavra/caractere com cortes sincronizados.",
    enterEasing: "inOutExpo",
    exitEasing: "inExpo",
    cameraEasing: "outQuart",
    springPreset: "snappy",
    staggerPattern: "wave",
    allowOvershoot: true,
    energyLevel: 0.90,
    timing: {
      enterFrames: 15,
      exitFrames: 11,
      staggerFrames: 2,
      tempoMultiplier: 0.86,
      transitionFrames: 13,
    },
    camera: {
      pushAmount: 0.044,
      panRangePx: 20,
      microFloatPx: 2.5,
      settleTiltDeg: 0.6,
    },
    preferredTransitions: ["shutter", "wipe-right", "diagonal"],
  },
};
