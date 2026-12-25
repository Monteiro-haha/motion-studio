import { noise2D } from "@remotion/noise";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { makePolygon } from "@remotion/shapes";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KineticGrid } from "../components/KineticGrid";
import { CornerBrackets } from "../components/PathAccent";
import { ProgressRail } from "../components/ProgressRail";
import { RevealText } from "../components/RevealText";
import { SceneBadge } from "../components/SceneBadge";
import { COLORS, FONTS, RADII } from "../styles/tokens";
import { FORMAT_PRESETS, getAspectFormat } from "../utils/format";
import { EASINGS, progressBetween, springAt } from "../utils/motion";

export const studioShowcaseSchema = z.object({
  brandName: z.string().min(1),
  badgeLabel: z.string().min(1),
  headlineTop: z.string().min(1),
  headlineMain: z.string().min(1),
  headlineBottom: z.string().min(1),
  subtitle: z.string().min(1),
  outroTagline: z.string().min(1),
});

export type StudioShowcaseProps = z.infer<typeof studioShowcaseSchema>;

export const DEFAULT_SHOWCASE_PROPS: StudioShowcaseProps = {
  brandName: "MONTEIRO MOTION STUDIO",
  badgeLabel: "SHOWREEL BASE",
  headlineTop: "ESTÚDIO DE",
  headlineMain: "MOTION",
  headlineBottom: "DESIGN.",
  subtitle: "React • TypeScript • Remotion • H.264",
  outroTagline: "PRONTO PARA PRODUÇÃO E RENDERIZAÇÃO",
};

const CURVE_WIDTH = 420;
const CURVE_HEIGHT = 170;
const CURVE_PAD_X = 24;
const CURVE_PAD_Y = 20;
const CURVE_X0 = CURVE_PAD_X;
const CURVE_Y0 = CURVE_HEIGHT - CURVE_PAD_Y;
const CURVE_X1 = CURVE_WIDTH - CURVE_PAD_X;
const CURVE_Y1 = CURVE_PAD_Y;
const CURVE_PATH = `M ${CURVE_X0} ${CURVE_Y0} C ${CURVE_X0 + 60} ${CURVE_Y0}, ${CURVE_X0 + 115} ${CURVE_Y1}, ${CURVE_X1} ${CURVE_Y1}`;
const CURVE_LENGTH = getLength(CURVE_PATH);

const KEYFRAME_BARS = Array.from({ length: 16 }, (_, index) => index);

const StudioEmblem: React.FC<{
  size: number;
  progress: number;
  rotationDeg: number;
  strokeColor?: string;
}> = ({ size, progress, rotationDeg, strokeColor = COLORS.textPrimary }) => {
  const oct = makePolygon({
    points: 8,
    radius: size * 0.42,
  });
  const innerOct = makePolygon({
    points: 4,
    radius: size * 0.22,
  });

  const outerEvolved = evolvePath(progress, oct.path);
  const innerProgress = Math.min(1, Math.max(0, (progress - 0.2) / 0.8));
  const innerEvolved = evolvePath(innerProgress, innerOct.path);
  const center = size / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g
        transform={`translate(${center - oct.width / 2}, ${center - oct.height / 2}) rotate(${rotationDeg}, ${oct.width / 2}, ${oct.height / 2})`}
      >
        <path
          d={oct.path}
          fill="none"
          stroke={strokeColor}
          strokeWidth={2.5}
          {...outerEvolved}
        />
      </g>
      <g
        transform={`translate(${center - innerOct.width / 2}, ${center - innerOct.height / 2}) rotate(${-rotationDeg * 1.4}, ${innerOct.width / 2}, ${innerOct.height / 2})`}
      >
        <path
          d={innerOct.path}
          fill="rgba(255, 77, 46, 0.14)"
          stroke={COLORS.accent}
          strokeWidth={2.5}
          {...innerEvolved}
        />
      </g>
      <circle
        cx={center}
        cy={center}
        r={size * 0.045}
        fill={COLORS.textPrimary}
        opacity={Math.min(1, progress * 1.6)}
      />
    </svg>
  );
};

export const StudioShowcase: React.FC<StudioShowcaseProps> = ({
  brandName,
  badgeLabel,
  headlineTop,
  headlineMain,
  headlineBottom,
  subtitle,
  outroTagline,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  const format = getAspectFormat(width, height);
  const isPortrait = format === "portrait";
  const preset = FORMAT_PRESETS[format];
  const { safeArea } = preset;

  // Movimento suave de câmera global para dar profundidade orgânica.
  const cameraScale = interpolate(
    frame,
    [0, 56, 132, durationInFrames],
    [1.045, 1.0, 1.018, 1.04],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.outQuint,
    },
  );

  // Beat 1: Abertura do emblema central (frames 0–34).
  const introDraw = progressBetween(frame, 0, 26, EASINGS.outExpo);
  const introFadeOut = progressBetween(frame, 26, 40, EASINGS.inQuart);
  const introOpacity = introDraw > 0.01 ? 1 - introFadeOut : 0;
  const introScale = interpolate(introDraw, [0, 1], [0.84, 1]) + introFadeOut * 0.18;
  const introRotate = interpolate(frame, [0, 44], [-18, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.outExpo,
  });

  // Beat 2 & 3: Cena principal com tipografia cinética + painel técnico (frames 22–140).
  const mainEnter = progressBetween(frame, 24, 34, EASINGS.outExpo);
  const mainExit = progressBetween(frame, 126, 142, EASINGS.inQuart);
  const mainOpacity = mainEnter * (1 - mainExit);
  const mainTranslateY = interpolate(mainExit, [0, 1], [0, -28]);

  const ruleProgress = progressBetween(frame, 44, 68, EASINGS.outExpo);
  const ruleTrackOpacity = progressBetween(frame, 40, 50, EASINGS.outExpo);

  const panelEnter = springAt(frame, fps, 52, "weighted");
  const panelTranslateX = isPortrait
    ? 0
    : interpolate(panelEnter, [0, 1], [58, 0]);
  const panelTranslateY = isPortrait
    ? interpolate(panelEnter, [0, 1], [48, 0])
    : interpolate(panelEnter, [0, 1], [16, 0]);
  const panelScale = interpolate(panelEnter, [0, 1], [0.95, 1]);

  // Curva animada com ponto rastreando o comprimento exato via @remotion/paths.
  const curveDraw = progressBetween(frame, 64, 114, EASINGS.inOutCubic);
  const curveEvolved = evolvePath(curveDraw, CURVE_PATH);
  const markerPoint = getPointAtLength(CURVE_PATH, CURVE_LENGTH * curveDraw) ?? {
    x: CURVE_X0,
    y: CURVE_Y0,
  };

  // Beat 4: Lockup final minimalista (frames 134–180).
  const outroEnter = springAt(frame, fps, 134, "weighted");
  const outroRule = progressBetween(frame, 142, 162, EASINGS.outExpo);
  const globalFadeOut = 1 - progressBetween(frame, 168, 180, EASINGS.inOutCubic);

  // Dimensões adaptativas para 16:9 e 9:16.
  const headlineSize = isPortrait ? 132 : 126;
  const topHeadlineSize = isPortrait ? 58 : 54;
  const subtitleSize = isPortrait ? 26 : 24;
  const panelWidth = isPortrait ? width - safeArea.left - safeArea.right : 620;
  const specLabel = `${width}×${height}`;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        backgroundColor: COLORS.bg,
        fontFamily: FONTS.display,
        color: COLORS.textPrimary,
        opacity: globalFadeOut,
      }}
    >
      {/* Fundo cinético com ruído e iluminação suave */}
      <KineticGrid intensity={0.95} cellSize={isPortrait ? 88 : 96} />

      {/* Câmera principal */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${cameraScale})`,
          transformOrigin: "center center",
        }}
      >
        {/* BEAT 1 — Emblema de abertura */}
        {introOpacity > 0.005 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              opacity: introOpacity,
              transform: `scale(${introScale})`,
              pointerEvents: "none",
            }}
          >
            <StudioEmblem
              size={isPortrait ? 250 : 220}
              progress={introDraw}
              rotationDeg={introRotate}
            />
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 20 : 18,
                letterSpacing: "0.24em",
                color: COLORS.textSecondary,
                textTransform: "uppercase",
              }}
            >
              INITIALIZING RENDER PIPELINE
            </div>
          </div>
        ) : null}

        {/* BEATS 2 & 3 — Composição principal adaptativa */}
        <div
          style={{
            position: "absolute",
            top: safeArea.top + (isPortrait ? 116 : 88),
            right: safeArea.right,
            bottom: safeArea.bottom + (isPortrait ? 96 : 86),
            left: safeArea.left,
            display: "flex",
            flexDirection: isPortrait ? "column" : "row",
            alignItems: isPortrait ? "stretch" : "center",
            justifyContent: isPortrait ? "center" : "space-between",
            gap: isPortrait ? 92 : 64,
            opacity: mainOpacity,
            transform: `translate3d(0, ${mainTranslateY}px, 0)`,
          }}
        >
          {/* Bloco Tipográfico */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: isPortrait ? "0 0 auto" : "1 1 56%",
              maxWidth: isPortrait ? "100%" : 940,
            }}
          >
            <RevealText delay={26} duration={18}>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: isPortrait ? 22 : 19,
                  letterSpacing: "0.2em",
                  color: COLORS.accent,
                  fontWeight: 600,
                  marginBottom: 16,
                  textTransform: "uppercase",
                }}
              >
                01 / {preset.ratioLabel} • {preset.label}
              </div>
            </RevealText>

            <RevealText delay={31} duration={22}>
              <div
                style={{
                  fontSize: topHeadlineSize,
                  fontWeight: 500,
                  lineHeight: 1.0,
                  letterSpacing: "-0.02em",
                  color: COLORS.textSecondary,
                }}
              >
                {headlineTop}
              </div>
            </RevealText>

            <RevealText delay={35} duration={24}>
              <div
                style={{
                  fontSize: headlineSize,
                  fontWeight: 700,
                  lineHeight: 0.94,
                  letterSpacing: "-0.045em",
                  color: COLORS.textPrimary,
                }}
              >
                {headlineMain}
              </div>
            </RevealText>

            <RevealText delay={40} duration={24}>
              <div
                style={{
                  fontSize: headlineSize,
                  fontWeight: 700,
                  lineHeight: 0.96,
                  letterSpacing: "-0.045em",
                  color: COLORS.textPrimary,
                }}
              >
                {headlineBottom.replace(/\.$/, "")}
                <span style={{ color: COLORS.accent }}>
                  {headlineBottom.endsWith(".") ? "." : ""}
                </span>
              </div>
            </RevealText>

            <div
              style={{
                marginTop: 28,
                width: isPortrait ? "68%" : "72%",
                maxWidth: 620,
                height: 4,
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                overflow: "hidden",
                opacity: ruleTrackOpacity,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: `linear-gradient(90deg, ${COLORS.accent} 0%, #FF845F 100%)`,
                  transformOrigin: "left center",
                  transform: `scaleX(${ruleProgress})`,
                }}
              />
            </div>

            <RevealText delay={48} duration={20} containerStyle={{ marginTop: 22 }}>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: subtitleSize,
                  color: COLORS.textSecondary,
                  letterSpacing: "0.02em",
                }}
              >
                {subtitle}
              </div>
            </RevealText>
          </div>

          {/* Painel Técnico de Motion */}
          <div
            style={{
              width: panelWidth,
              flexShrink: 0,
              padding: isPortrait ? 32 : 34,
              borderRadius: RADII.lg,
              backgroundColor: COLORS.bgPanel,
              border: `1px solid ${COLORS.borderStrong}`,
              boxShadow: "0 30px 70px rgba(0, 0, 0, 0.45)",
              display: "flex",
              flexDirection: "column",
              gap: 24,
              opacity: panelEnter,
              transform: `translate3d(${panelTranslateX}px, ${panelTranslateY}px, 0) scale(${panelScale})`,
              backdropFilter: "blur(12px)",
            }}
          >
            {/* Cabeçalho do Painel */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 17 : 15,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              <span style={{ color: COLORS.textPrimary, fontWeight: 600 }}>
                CURVA // EXPO OUT
              </span>
              <span
                style={{
                  color: COLORS.accentCyan,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {curveDraw.toFixed(2)}
              </span>
            </div>

            {/* Gráfico de Curva Bezier com Ponto Viajante */}
            <div
              style={{
                position: "relative",
                borderRadius: RADII.md,
                backgroundColor: "rgba(9, 11, 14, 0.72)",
                border: `1px solid ${COLORS.border}`,
                padding: "14px 16px",
              }}
            >
              <svg
                width="100%"
                viewBox={`0 0 ${CURVE_WIDTH} ${CURVE_HEIGHT}`}
                style={{ display: "block", overflow: "visible" }}
              >
                {[0.25, 0.5, 0.75].map((ratio) => {
                  const y = CURVE_Y1 + (CURVE_Y0 - CURVE_Y1) * ratio;
                  return (
                    <line
                      key={ratio}
                      x1={CURVE_X0}
                      y1={y}
                      x2={CURVE_X1}
                      y2={y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="4 6"
                    />
                  );
                })}
                <line
                  x1={CURVE_X0}
                  y1={CURVE_Y0}
                  x2={CURVE_X1}
                  y2={CURVE_Y1}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth={1.5}
                />
                <path
                  d={CURVE_PATH}
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.2)"
                  strokeWidth={3}
                />
                <path
                  d={CURVE_PATH}
                  fill="none"
                  stroke={COLORS.accentCyan}
                  strokeWidth={4}
                  strokeLinecap="round"
                  {...curveEvolved}
                />
                <circle
                  cx={markerPoint.x}
                  cy={markerPoint.y}
                  r={11}
                  fill="rgba(255, 77, 46, 0.28)"
                />
                <circle
                  cx={markerPoint.x}
                  cy={markerPoint.y}
                  r={6}
                  fill={COLORS.accent}
                  stroke={COLORS.textPrimary}
                  strokeWidth={2}
                />
              </svg>
            </div>

            {/* Ritmo de Keyframes com noise2D */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: FONTS.mono,
                  fontSize: 13,
                  letterSpacing: "0.1em",
                  color: COLORS.textMuted,
                  textTransform: "uppercase",
                }}
              >
                <span>CADÊNCIA DE FRAMES</span>
                <span>{preset.ratioLabel} SAFE AREA</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 8,
                  height: isPortrait ? 64 : 54,
                }}
              >
                {KEYFRAME_BARS.map((index) => {
                  const barEnter = springAt(frame, fps, 58 + index * 1.6, "tactile");
                  const wave =
                    0.45 + 0.55 * Math.abs(noise2D(`bar-${index}`, frame * 0.055, index * 0.42));
                  const heightPct = Math.max(18, wave * 100 * barEnter);
                  const isActive = index >= 4 && index <= 10;

                  return (
                    <div
                      key={index}
                      style={{
                        flex: 1,
                        height: `${heightPct}%`,
                        borderRadius: 4,
                        backgroundColor: isActive
                          ? COLORS.accent
                          : "rgba(244, 246, 249, 0.28)",
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Especificações da Saída */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
                paddingTop: 14,
                borderTop: `1px solid ${COLORS.border}`,
                fontFamily: FONTS.mono,
              }}
            >
              {[
                { label: "RES", value: specLabel },
                { label: "FPS", value: `${fps} FPS` },
                { label: "CODEC", value: "H.264" },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      color: COLORS.textMuted,
                      letterSpacing: "0.12em",
                    }}
                  >
                    {item.label}
                  </span>
                  <span
                    style={{
                      fontSize: isPortrait ? 20 : 18,
                      color: COLORS.textPrimary,
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BEAT 4 — Lockup final */}
        {frame >= 132 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              paddingLeft: safeArea.left,
              paddingRight: safeArea.right,
              opacity: outroEnter,
              transform: `translate3d(0, ${interpolate(outroEnter, [0, 1], [22, 0])}px, 0) scale(${interpolate(outroEnter, [0, 1], [0.94, 1])})`,
              textAlign: "center",
            }}
          >
            <StudioEmblem
              size={isPortrait ? 136 : 118}
              progress={progressBetween(frame, 134, 158, EASINGS.outExpo)}
              rotationDeg={interpolate(frame, [134, 180], [0, 28], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASINGS.outExpo,
              })}
            />
            <div
              style={{
                fontSize: isPortrait ? 60 : 68,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                color: COLORS.textPrimary,
              }}
            >
              {brandName}
            </div>
            <div
              style={{
                width: isPortrait ? 280 : 340,
                height: 3,
                backgroundColor: COLORS.accent,
                transformOrigin: "center",
                transform: `scaleX(${outroRule})`,
              }}
            />
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 20 : 18,
                letterSpacing: "0.22em",
                color: COLORS.textSecondary,
                textTransform: "uppercase",
              }}
            >
              {outroTagline}
            </div>
          </div>
        ) : null}
      </div>

      {/* HUD Persistente — Cantos de registro e barra de progresso */}
      <CornerBrackets
        width={width}
        height={height}
        top={safeArea.top - 16}
        right={safeArea.right - 16}
        bottom={safeArea.bottom - 16}
        left={safeArea.left - 16}
        size={isPortrait ? 28 : 24}
        delay={2}
      />

      {/* Barra superior */}
      <div
        style={{
          position: "absolute",
          top: safeArea.top,
          left: safeArea.left,
          right: safeArea.right,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <SceneBadge
          label={badgeLabel}
          code={preset.ratioLabel}
          delay={4}
          fontSize={isPortrait ? 17 : 15}
        />
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: isPortrait ? 17 : 15,
            letterSpacing: "0.14em",
            color: COLORS.textSecondary,
            textTransform: "uppercase",
            opacity: progressBetween(frame, 8, 22, EASINGS.outExpo),
          }}
        >
          {specLabel} • {fps}FPS
        </div>
      </div>

      {/* Barra inferior de progresso */}
      <div
        style={{
          position: "absolute",
          bottom: safeArea.bottom,
          left: safeArea.left,
          right: safeArea.right,
          opacity: progressBetween(frame, 10, 26, EASINGS.outExpo),
        }}
      >
        <ProgressRail
          leftLabel={brandName}
          beats={[0.19, 0.44, 0.74]}
          fontSize={isPortrait ? 16 : 14}
        />
      </div>
    </div>
  );
};
