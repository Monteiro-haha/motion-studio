import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { resolveEasing } from "../../engine";

export interface DomPelloPalette {
  readonly obsidian: string;
  readonly charcoal: string;
  readonly ivory: string;
  readonly ivorySoft: string;
  readonly muted: string;
  readonly brass: string;
  readonly brassDeep: string;
  readonly line: string;
}

export const DOM_PELLO_PALETTE: DomPelloPalette = {
  obsidian: "#0B0B0A",
  charcoal: "#151512",
  ivory: "#F5F2EA",
  ivorySoft: "#BDB8AC",
  muted: "#7F7A6F",
  brass: "#E2B842",
  brassDeep: "#B89128",
  line: "rgba(245, 242, 234, 0.16)",
};

/**
 * Barber pole minimalista e editorial em preto, branco e amarelo-latão.
 * Sem excesso visual: apenas um cilindro esguio com listras diagonais suaves em movimento contínuo.
 */
export const BarberPoleRail: React.FC<{
  width?: number;
  height?: number;
  speed?: number;
  accentColor?: string;
  stripeColor?: string;
  baseColor?: string;
  style?: CSSProperties;
}> = ({
  width = 16,
  height = 176,
  speed = 1.1,
  accentColor = DOM_PELLO_PALETTE.brass,
  stripeColor = DOM_PELLO_PALETTE.ivory,
  baseColor = DOM_PELLO_PALETTE.charcoal,
  style,
}) => {
  const frame = useCurrentFrame();
  const offsetY = (frame * speed) % 28;
  const clipId = `dp-pole-${width}-${height}`;

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        ...style,
      }}
    >
      {/* Tampa superior minimalista */}
      <div
        style={{
          width: width + 8,
          height: 5,
          borderRadius: 999,
          backgroundColor: accentColor,
          opacity: 0.9,
        }}
      />
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: "block", borderRadius: 999 }}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={0} width={width} height={height} rx={width / 2} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x={0} y={0} width={width} height={height} fill={baseColor} />
          {Array.from({ length: Math.ceil(height / 14) + 6 }).map((_, i) => {
            const y = i * 28 - 56 + offsetY;
            return (
              <g key={i}>
                <path
                  d={`M -8 ${y} L ${width + 8} ${y + 18} L ${width + 8} ${y + 26} L -8 ${y + 8} Z`}
                  fill={stripeColor}
                  opacity={0.86}
                />
                <path
                  d={`M -8 ${y + 14} L ${width + 8} ${y + 32} L ${width + 8} ${y + 39} L -8 ${y + 21} Z`}
                  fill={accentColor}
                  opacity={0.94}
                />
              </g>
            );
          })}
          {/* Reflexo cilíndrico sutil */}
          <rect x={width * 0.16} y={0} width={width * 0.18} height={height} fill="#FFFFFF" opacity={0.12} />
        </g>
        <rect
          x={0.75}
          y={0.75}
          width={width - 1.5}
          height={height - 1.5}
          rx={width / 2}
          fill="none"
          stroke={stripeColor}
          strokeOpacity={0.22}
          strokeWidth={1.2}
        />
      </svg>
      {/* Tampa inferior minimalista */}
      <div
        style={{
          width: width + 8,
          height: 5,
          borderRadius: 999,
          backgroundColor: accentColor,
          opacity: 0.9,
        }}
      />
    </div>
  );
};

/**
 * Emblema sutil inspirado em disco de vinil (referência jazz discreta e elegante).
 * Sulcos finos em rotação constante + selo central em amarelo-latão.
 */
export const VinylGrooveEmblem: React.FC<{
  size?: number;
  rotationSpeed?: number;
  opacity?: number;
  accentColor?: string;
  lineColor?: string;
  showToneArm?: boolean;
  style?: CSSProperties;
}> = ({
  size = 520,
  rotationSpeed = 0.28,
  opacity = 1,
  accentColor = DOM_PELLO_PALETTE.brass,
  lineColor = DOM_PELLO_PALETTE.ivory,
  showToneArm = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const angle = frame * rotationSpeed;
  const cx = size / 2;
  const cy = size / 2;
  const radii = [0.47, 0.43, 0.39, 0.35, 0.31, 0.27, 0.23, 0.19];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ display: "block", opacity, ...style }}
    >
      <g transform={`rotate(${angle.toFixed(2)} ${cx} ${cy})`}>
        {/* Sulcos concêntricos */}
        {radii.map((ratio, idx) => (
          <circle
            key={ratio}
            cx={cx}
            cy={cy}
            r={size * ratio}
            fill="none"
            stroke={idx === 0 || idx === 4 ? accentColor : lineColor}
            strokeOpacity={idx === 0 ? 0.24 : idx === 4 ? 0.22 : 0.08 + (idx % 2) * 0.03}
            strokeWidth={idx === 0 ? 1.5 : 1}
            strokeDasharray={idx === 2 ? "22 14" : idx === 6 ? "10 10" : undefined}
          />
        ))}
        {/* Arco especular girando com o disco */}
        <path
          d={`M ${cx + size * 0.39 * Math.cos(-0.6)} ${cy + size * 0.39 * Math.sin(-0.6)} A ${size * 0.39} ${size * 0.39} 0 0 1 ${cx + size * 0.39 * Math.cos(0.45)} ${cy + size * 0.39 * Math.sin(0.45)}`}
          fill="none"
          stroke={lineColor}
          strokeOpacity={0.2}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx + size * 0.31 * Math.cos(2.45)} ${cy + size * 0.31 * Math.sin(2.45)} A ${size * 0.31} ${size * 0.31} 0 0 1 ${cx + size * 0.31 * Math.cos(3.3)} ${cy + size * 0.31 * Math.sin(3.3)}`}
          fill="none"
          stroke={accentColor}
          strokeOpacity={0.34}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        {/* Selo central */}
        <circle cx={cx} cy={cy} r={size * 0.115} fill={accentColor} fillOpacity={0.14} stroke={accentColor} strokeOpacity={0.55} strokeWidth={1.4} />
        <circle cx={cx} cy={cy} r={size * 0.022} fill={accentColor} />
      </g>

      {/* Braço minimalista da vitrola */}
      {showToneArm ? (
        <g opacity={0.55}>
          <circle cx={cx + size * 0.38} cy={cy - size * 0.38} r={size * 0.028} fill="none" stroke={lineColor} strokeWidth={1.4} />
          <line
            x1={cx + size * 0.38}
            y1={cy - size * 0.38}
            x2={cx + size * 0.25}
            y2={cy - size * 0.06}
            stroke={lineColor}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <rect
            x={cx + size * 0.235}
            y={cy - size * 0.075}
            width={size * 0.026}
            height={size * 0.044}
            rx={3}
            transform={`rotate(22 ${cx + size * 0.248} ${cy - size * 0.053})`}
            fill={accentColor}
          />
        </g>
      ) : null}
    </svg>
  );
};

/**
 * Tesoura vintage minimalista em linha fina.
 * Executa um corte cadenciado (abrir/fechar) com easing suave e pino central amarelo-latão.
 */
export const VintageScissorsMark: React.FC<{
  size?: number;
  strokeColor?: string;
  accentColor?: string;
  snipStart?: number;
  style?: CSSProperties;
}> = ({
  size = 160,
  strokeColor = DOM_PELLO_PALETTE.ivory,
  accentColor = DOM_PELLO_PALETTE.brass,
  snipStart = 8,
  style,
}) => {
  const frame = useCurrentFrame();
  const cycle = Math.max(0, frame - snipStart);
  const openAngle =
    cycle < 34
      ? interpolate(cycle, [0, 14, 24, 34], [24, 6, 18, 12], {
          easing: resolveEasing("outQuint"),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 12 + Math.sin((cycle - 34) * 0.065) * 3.2;

  return (
    <svg
      width={size}
      height={size * 0.56}
      viewBox="0 0 220 124"
      style={{ display: "block", overflow: "visible", ...style }}
    >
      {/* Lâmina superior */}
      <g transform={`rotate(${(-openAngle).toFixed(2)} 104 62)`}>
        <line x1={62} y1={52} x2={206} y2={58} stroke={strokeColor} strokeWidth={4} strokeLinecap="round" />
        <line x1={104} y1={62} x2={206} y2={58} stroke={strokeColor} strokeWidth={1.6} strokeOpacity={0.45} />
        <circle cx={42} cy={42} r={17} fill="none" stroke={strokeColor} strokeWidth={3.6} />
        <line x1={56} y1={49} x2={104} y2={62} stroke={strokeColor} strokeWidth={3.4} strokeLinecap="round" />
      </g>

      {/* Lâmina inferior */}
      <g transform={`rotate(${openAngle.toFixed(2)} 104 62)`}>
        <line x1={62} y1={72} x2={206} y2={66} stroke={strokeColor} strokeWidth={4} strokeLinecap="round" />
        <line x1={104} y1={62} x2={206} y2={66} stroke={strokeColor} strokeWidth={1.6} strokeOpacity={0.45} />
        <circle cx={42} cy={82} r={17} fill="none" stroke={strokeColor} strokeWidth={3.6} />
        <line x1={56} y1={75} x2={104} y2={62} stroke={strokeColor} strokeWidth={3.4} strokeLinecap="round" />
      </g>

      {/* Pino central amarelo-latão */}
      <circle cx={104} cy={62} r={6} fill={accentColor} />
      <circle cx={104} cy={62} r={2.2} fill={DOM_PELLO_PALETTE.obsidian} />
    </svg>
  );
};

/**
 * Pente editorial minimalista em traço único com dentes espaçados.
 */
export const CombMark: React.FC<{
  width?: number;
  strokeColor?: string;
  accentColor?: string;
  style?: CSSProperties;
}> = ({
  width = 160,
  strokeColor = DOM_PELLO_PALETTE.obsidian,
  accentColor = DOM_PELLO_PALETTE.brassDeep,
  style,
}) => {
  const teeth = 11;
  return (
    <svg
      width={width}
      height={width * 0.28}
      viewBox="0 0 180 50"
      style={{ display: "block", ...style }}
    >
      {/* Dorso */}
      <rect x={4} y={6} width={172} height={11} rx={5.5} fill={strokeColor} />
      <line x1={16} y1={11.5} x2={164} y2={11.5} stroke={accentColor} strokeWidth={1.6} strokeOpacity={0.75} />
      {/* Dentes */}
      {Array.from({ length: teeth }).map((_, i) => {
        const x = 14 + i * 15;
        return (
          <rect
            key={i}
            x={x}
            y={15}
            width={5}
            height={28}
            rx={2.5}
            fill={strokeColor}
            opacity={0.92}
          />
        );
      })}
    </svg>
  );
};

/**
 * Linha divisória inspirada em navalha clássica — cresce da esquerda para a direita.
 */
export const StraightRazorRule: React.FC<{
  width?: number | string;
  delay?: number;
  durationInFrames?: number;
  accentColor?: string;
  lineColor?: string;
}> = ({
  width = "100%",
  delay = 4,
  durationInFrames = 26,
  accentColor = DOM_PELLO_PALETTE.brass,
  lineColor = DOM_PELLO_PALETTE.line,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + durationInFrames], [0, 1], {
    easing: resolveEasing("outExpo"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ width, display: "flex", alignItems: "center", gap: 10 }}>
      <div
        style={{
          width: `${Math.max(4, progress * 24)}%`,
          height: 3,
          backgroundColor: accentColor,
          borderRadius: 999,
        }}
      />
      <div
        style={{
          flex: 1,
          height: 1,
          backgroundColor: lineColor,
          transform: `scaleX(${progress.toFixed(4)})`,
          transformOrigin: "left center",
        }}
      />
      <div
        style={{
          width: 6,
          height: 6,
          borderRadius: 999,
          backgroundColor: accentColor,
          opacity: progress,
        }}
      />
    </div>
  );
};

/**
 * Barras discretas de ritmo jazz (pulso contínuo e sutil, sem parecer equalizador de balada).
 */
export const JazzPulseBars: React.FC<{
  bars?: number;
  height?: number;
  color?: string;
  opacity?: number;
}> = ({
  bars = 7,
  height = 28,
  color = DOM_PELLO_PALETTE.brass,
  opacity = 0.72,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "flex-end",
        gap: 5,
        height,
        opacity,
      }}
    >
      {Array.from({ length: bars }).map((_, idx) => {
        const wave = (Math.sin(frame * 0.14 + idx * 0.95) + 1) * 0.5;
        const secondary = (Math.sin(frame * 0.08 + idx * 1.7) + 1) * 0.5;
        const barHeight = Math.round(height * (0.24 + (wave * 0.52 + secondary * 0.24)));
        return (
          <div
            key={idx}
            style={{
              width: 3,
              height: barHeight,
              borderRadius: 999,
              backgroundColor: color,
            }}
          />
        );
      })}
    </div>
  );
};
