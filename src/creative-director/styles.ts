import { MOTION_GRAMMARS } from "../styles/motionGrammar";
import { SURFACE_PROFILES } from "../styles/surfaceSystem";
import { TYPOGRAPHY_SCALES } from "../styles/typographyScale";
import type { CreativeStyleId, CreativeStyleProfile } from "./types";

const buildStyle = (
  base: Pick<
    CreativeStyleProfile,
    "id" | "label" | "description" | "palette" | "compositionRule" | "motionRule" | "typographyRule"
  >,
  systemKey: keyof typeof MOTION_GRAMMARS,
): CreativeStyleProfile => {
  const motionGrammar = MOTION_GRAMMARS[systemKey];
  const surface = SURFACE_PROFILES[systemKey];
  const typographyScale = TYPOGRAPHY_SCALES[systemKey];

  return {
    ...base,
    motionGrammar,
    surface,
    typographyScale,
    // Campos derivados para retrocompatibilidade com consumidores da Fase 4.
    useSerifHighlight: typographyScale.useSerifHighlight,
    headlineTracking: typographyScale.headlineTracking,
    headlineWeight: typographyScale.headlineWeight,
    tempoMultiplier: motionGrammar.timing.tempoMultiplier,
    energyLevel: motionGrammar.energyLevel,
    preferredEasing: motionGrammar.enterEasing,
    preferredSpring: motionGrammar.springPreset,
    preferredStagger: motionGrammar.staggerPattern,
    transitions: motionGrammar.preferredTransitions,
    transitionFrames: motionGrammar.timing.transitionFrames,
  };
};

/**
 * 7 estilos visuais extensíveis construídos a partir de sistemas reais de
 * Direção de Arte (MotionGrammar + SurfaceProfile + TypographyScale).
 */
export const CREATIVE_STYLES: Record<CreativeStyleId, CreativeStyleProfile> = {
  cinematic: buildStyle(
    {
      id: "cinematic",
      label: "Cinematic",
      description: "Contraste profundo, câmera lenta orgânica e atmosfera envolvente.",
      palette: {
        bg: "#07090D",
        bgDeep: "#030406",
        surface: "#10131A",
        surfaceGlass: "rgba(16, 19, 26, 0.80)",
        surfaceElevated: "#171C24",
        border: "rgba(244, 245, 242, 0.11)",
        borderStrong: "rgba(244, 245, 242, 0.24)",
        textPrimary: "#F4F3EF",
        textSecondary: "#9EA6B2",
        textMuted: "#6B7380",
        accent: "#E85A3A",
        accentHover: "#F5775B",
        accentSoft: "rgba(232, 90, 58, 0.18)",
        highlight: "#D9C39E",
        highlightSoft: "rgba(217, 195, 158, 0.16)",
        tech: "#67B7DC",
        gridLine: "rgba(244, 243, 239, 0.036)",
      },
      compositionRule: "Enquadramento amplo, respiro dramático e ponto focal central ou em terços.",
      motionRule: "Deslocamentos lentos com micro-deriva de câmera e varreduras suaves de luz.",
      typographyRule: "Display limpa combinada com destaque em serifada itálica para emoção.",
    },
    "cinematic",
  ),

  editorial: buildStyle(
    {
      id: "editorial",
      label: "Editorial",
      description: "Estética de revista contemporânea com hierarquia precisa e ritmo arejado.",
      palette: {
        bg: "#11100F",
        bgDeep: "#090807",
        surface: "#191715",
        surfaceGlass: "rgba(25, 23, 21, 0.84)",
        surfaceElevated: "#23201C",
        border: "rgba(245, 239, 228, 0.12)",
        borderStrong: "rgba(245, 239, 228, 0.25)",
        textPrimary: "#F5EFE4",
        textSecondary: "#B6AEA1",
        textMuted: "#7B7368",
        accent: "#D4B483",
        accentHover: "#E3C99F",
        accentSoft: "rgba(212, 180, 131, 0.16)",
        highlight: "#E8DDD0",
        highlightSoft: "rgba(232, 221, 208, 0.14)",
        tech: "#94A3B8",
        gridLine: "rgba(245, 239, 228, 0.032)",
      },
      compositionRule: "Assimetria equilibrada, colunas generosas e foco fotográfico sem ruído.",
      motionRule: "Entradas de baixa velocidade com máscaras verticais e quase nenhum overshoot.",
      typographyRule: "Contraste refinado entre Space Grotesk média e Instrument Serif itálica.",
    },
    "editorial",
  ),

  minimalist: buildStyle(
    {
      id: "minimalist",
      label: "Minimalist",
      description: "Redução máxima ao essencial: espaço negativo, clareza e precisão.",
      palette: {
        bg: "#0D0E10",
        bgDeep: "#070809",
        surface: "#15171A",
        surfaceGlass: "rgba(21, 23, 26, 0.82)",
        surfaceElevated: "#1D2025",
        border: "rgba(255, 255, 255, 0.10)",
        borderStrong: "rgba(255, 255, 255, 0.20)",
        textPrimary: "#F7F8F9",
        textSecondary: "#9AA1AA",
        textMuted: "#666D76",
        accent: "#E5E7EB",
        accentHover: "#FFFFFF",
        accentSoft: "rgba(229, 231, 235, 0.12)",
        highlight: "#94A3B8",
        highlightSoft: "rgba(148, 163, 184, 0.12)",
        tech: "#CBD5E1",
        gridLine: "rgba(255, 255, 255, 0.025)",
      },
      compositionRule: "Poucos elementos por quadro, alinhamentos rigorosos e amplo espaço livre.",
      motionRule: "Transições secas e silenciosas sem excesso de partículas ou brilho.",
      typographyRule: "Sem serifa geométrica monocromática com hierarquia apenas por escala e peso.",
    },
    "minimalist",
  ),

  luxury: buildStyle(
    {
      id: "luxury",
      label: "Luxury",
      description: "Estética de alta gama com preto aveludado, champanhe metálico e gestos contidos.",
      palette: {
        bg: "#090807",
        bgDeep: "#040403",
        surface: "#14120F",
        surfaceGlass: "rgba(20, 18, 15, 0.86)",
        surfaceElevated: "#1F1B16",
        border: "rgba(217, 194, 147, 0.16)",
        borderStrong: "rgba(217, 194, 147, 0.34)",
        textPrimary: "#F8F3E8",
        textSecondary: "#B9AD97",
        textMuted: "#7E7362",
        accent: "#C9A86A",
        accentHover: "#E0C48D",
        accentSoft: "rgba(201, 168, 106, 0.18)",
        highlight: "#EFE0BE",
        highlightSoft: "rgba(239, 224, 190, 0.14)",
        tech: "#D6C5A3",
        gridLine: "rgba(217, 194, 147, 0.032)",
      },
      compositionRule: "Simetria calma, enquadramento de galeria e molduras finas douradas.",
      motionRule: "Varreduras metálicas discretas e pausas longas para leitura confortável.",
      typographyRule: "Serifada itálica como protagonista visual apoiada por mono espaçada.",
    },
    "luxury",
  ),

  "bold-commercial": buildStyle(
    {
      id: "bold-commercial",
      label: "Bold Commercial",
      description: "Impacto publicitário imediato, contraste quente, ritmo ágil e foco em desejo/conversão.",
      palette: {
        bg: "#120B08",
        bgDeep: "#080403",
        surface: "#1E130E",
        surfaceGlass: "rgba(30, 19, 14, 0.88)",
        surfaceElevated: "#2B1B13",
        border: "rgba(255, 232, 210, 0.13)",
        borderStrong: "rgba(255, 114, 64, 0.36)",
        textPrimary: "#FFF4E6",
        textSecondary: "#CBB6A4",
        textMuted: "#8B7463",
        accent: "#FF5A26",
        accentHover: "#FF784D",
        accentSoft: "rgba(255, 90, 38, 0.22)",
        highlight: "#F2B84B",
        highlightSoft: "rgba(242, 184, 75, 0.18)",
        tech: "#FB923C",
        gridLine: "rgba(255, 224, 194, 0.04)",
      },
      compositionRule: "Produto e oferta em destaque imediato com blocos fortes de alto contraste.",
      motionRule: "Curvas orgânicas com leve overshoot tátil e aproximação macro sobre o produto.",
      typographyRule: "Headlines curtas, pesadas e quentes com números de oferta em destaque.",
    },
    "sensory",
  ),

  "kinetic-typography": buildStyle(
    {
      id: "kinetic-typography",
      label: "Kinetic Typography",
      description: "Palavra como elemento visual central: ritmo percussivo, escala expressiva e cortes limpos.",
      palette: {
        bg: "#090A0E",
        bgDeep: "#040507",
        surface: "#12141C",
        surfaceGlass: "rgba(18, 20, 28, 0.84)",
        surfaceElevated: "#1C202C",
        border: "rgba(244, 246, 250, 0.12)",
        borderStrong: "rgba(255, 77, 46, 0.34)",
        textPrimary: "#F4F6FA",
        textSecondary: "#9AA4B5",
        textMuted: "#687285",
        accent: "#FF4D2E",
        accentHover: "#FF6B4F",
        accentSoft: "rgba(255, 77, 46, 0.20)",
        highlight: "#E6C792",
        highlightSoft: "rgba(230, 199, 146, 0.16)",
        tech: "#38BDF8",
        gridLine: "rgba(244, 246, 250, 0.045)",
      },
      compositionRule: "Tipografia domina 60–75% da área segura com linhas de apoio enxutas.",
      motionRule: "Stagger percussivo por palavra/caractere e máscaras rápidas sincronizadas.",
      typographyRule: "Escala hero agressiva com alternância entre grotesca pesada e itálico editorial.",
    },
    "kinetic",
  ),

  "tech-futuristic": buildStyle(
    {
      id: "tech-futuristic",
      label: "Tech / Futuristic",
      description: "Precisão de engenharia: azul-meia-noite, ciano elétrico, grades finas e dados em tempo real.",
      palette: {
        bg: "#060A12",
        bgDeep: "#030509",
        surface: "#0D1422",
        surfaceGlass: "rgba(13, 20, 34, 0.84)",
        surfaceElevated: "#141F33",
        border: "rgba(148, 197, 255, 0.14)",
        borderStrong: "rgba(34, 211, 238, 0.34)",
        textPrimary: "#EEF5FF",
        textSecondary: "#93A9C7",
        textMuted: "#5E7391",
        accent: "#22D3EE",
        accentHover: "#67E8F9",
        accentSoft: "rgba(34, 211, 238, 0.18)",
        highlight: "#60A5FA",
        highlightSoft: "rgba(96, 165, 250, 0.16)",
        tech: "#22D3EE",
        gridLine: "rgba(96, 165, 250, 0.055)",
      },
      compositionRule: "Layout modular com painéis técnicos, curvas vetoriais e telemetria clara.",
      motionRule: "Animações geométricas rápidas, zero rebote excessivo e evolução de paths SVG.",
      typographyRule: "Space Grotesk geométrica + JetBrains Mono para métricas e especificações.",
    },
    "precision",
  ),
};

export const CREATIVE_STYLE_LIST: readonly CreativeStyleProfile[] = Object.values(CREATIVE_STYLES);

export const resolveStyleFromReferences = (
  preferred?: CreativeStyleId,
  references?: readonly string[],
): CreativeStyleId | undefined => {
  if (preferred) return preferred;
  if (!references || references.length === 0) return undefined;

  const joined = references.join(" ").toLowerCase();
  if (/luxo|luxury|alta costura|champagne|joia|premium/.test(joined)) return "luxury";
  if (/editorial|revista|vogue|lookbook|moda|minimal/.test(joined)) return "editorial";
  if (/minimal|clean|silencios|essencial|apple/.test(joined)) return "minimalist";
  if (/tech|futur|cyber|neon|hardware|dsp|saas|ia/.test(joined)) return "tech-futuristic";
  if (/kinetic|tipograf|dinâmic|dinamic|stomp|rápid/.test(joined)) return "kinetic-typography";
  if (/cinem|filme|trailer|dramátic|dramatic|atmosfera/.test(joined)) return "cinematic";
  if (/comercial|varejo|oferta|quente|impacto|apetitos|food/.test(joined)) return "bold-commercial";
  return undefined;
};
