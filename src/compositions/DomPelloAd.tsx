import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import {
  BarberPoleRail,
  CombMark,
  DOM_PELLO_PALETTE,
  JazzPulseBars,
  StraightRazorRule,
  VintageScissorsMark,
  VinylGrooveEmblem,
} from "../components/dompello/BarbershopElements";
import {
  AtmosphericLayer,
  CameraRig,
  DepthLayer,
  KineticText,
  MaskReveal,
} from "../components/motion";
import { resolveEasing } from "../engine";
import { SAFE_ZONES } from "../layout";
import { type SceneDefinition, SceneTimeline } from "../scenes";
import type { SurfaceProfile } from "../styles/artDirection.types";
import { STUDIO_FONTS, type StudioPalette } from "../styles/designSystem";

export const domPelloAdSchema = z.object({
  brandName: z.string().min(1),
  instagramHandle: z.string().min(1),
  showSafeZoneHint: z.boolean().optional(),
});

export type DomPelloAdProps = z.infer<typeof domPelloAdSchema>;

export const DEFAULT_DOM_PELLO_PROPS: DomPelloAdProps = {
  brandName: "Dom Pello",
  instagramHandle: "@dompellobrasil",
  showSafeZoneHint: false,
};

/**
 * Duração exata:
 * Cenas: 105 + 135 + 120 + 151 = 511 frames
 * Transições (overlaps): 16 + 14 + 16 = 46 frames
 * Total líquido: 465 frames = 15.50s @ 30fps
 */
const SCENE_DURATIONS = {
  hook: 105,
  craft: 135,
  vibe: 120,
  cta: 151,
} as const;

const TRANSITION_DURATIONS = {
  t1: 16,
  t2: 14,
  t3: 16,
} as const;

export const DOM_PELLO_DURATION_FRAMES =
  SCENE_DURATIONS.hook +
  SCENE_DURATIONS.craft +
  SCENE_DURATIONS.vibe +
  SCENE_DURATIONS.cta -
  (TRANSITION_DURATIONS.t1 + TRANSITION_DURATIONS.t2 + TRANSITION_DURATIONS.t3);

const DOM_PELLO_STUDIO_PALETTE: StudioPalette = {
  bg: DOM_PELLO_PALETTE.obsidian,
  bgDeep: "#070706",
  surface: DOM_PELLO_PALETTE.charcoal,
  surfaceGlass: "rgba(21, 21, 18, 0.84)",
  surfaceElevated: "#1C1B17",
  border: DOM_PELLO_PALETTE.line,
  borderStrong: "rgba(226, 184, 66, 0.36)",
  textPrimary: DOM_PELLO_PALETTE.ivory,
  textSecondary: DOM_PELLO_PALETTE.ivorySoft,
  textMuted: DOM_PELLO_PALETTE.muted,
  accent: DOM_PELLO_PALETTE.brass,
  accentHover: "#ECC85E",
  accentSoft: "rgba(226, 184, 66, 0.14)",
  highlight: DOM_PELLO_PALETTE.brass,
  highlightSoft: "rgba(226, 184, 66, 0.16)",
  tech: DOM_PELLO_PALETTE.ivory,
  gridLine: "rgba(245, 242, 234, 0.04)",
};

const JAZZ_SURFACE: SurfaceProfile = {
  id: "dom-pello-jazz",
  label: "Barbearia Jazz",
  gradientAngleDeg: 142,
  primaryLightOpacity: 0.18,
  rimLightOpacity: 0.14,
  vignetteStrength: 0.56,
  grainOpacity: 0.055,
  grainFrequency: 0.72,
  showGrid: false,
  gridOpacity: 0,
  sheenIntensity: 0.16,
  particleCount: 0,
};

const SAFE = SAFE_ZONES["reels-9x16"].titleSafe;
// Folga interna para que zoom/pan suave da câmera nunca encoste na borda da safe zone do Reels.
const INNER_SAFE = {
  top: SAFE.top + 26,
  right: SAFE.right + 22,
  bottom: SAFE.bottom + 26,
  left: SAFE.left + 22,
} as const;

const MicroLabel: React.FC<{
  children: React.ReactNode;
  color?: string;
  align?: "left" | "center";
}> = ({ children, color = DOM_PELLO_PALETTE.brass, align = "left" }) => (
  <div
    style={{
      fontFamily: STUDIO_FONTS.mono,
      fontSize: 20,
      fontWeight: 500,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color,
      textAlign: align,
    }}
  >
    {children}
  </div>
);

/** Rodapé editorial sutil e consistente em todas as cenas (dentro da safe zone). */
const JazzFooter: React.FC<{
  leftText: string;
  rightText: string;
  tone?: "dark" | "light";
}> = ({ leftText, rightText, tone = "dark" }) => {
  const color = tone === "dark" ? DOM_PELLO_PALETTE.muted : "#6D685C";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        paddingTop: 18,
        borderTop: `1px solid ${tone === "dark" ? DOM_PELLO_PALETTE.line : "rgba(11, 11, 10, 0.12)"}`,
      }}
    >
      <span
        style={{
          fontFamily: STUDIO_FONTS.mono,
          fontSize: 17,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color,
        }}
      >
        {leftText}
      </span>
      <span
        style={{
          fontFamily: STUDIO_FONTS.mono,
          fontSize: 17,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color,
        }}
      >
        {rightText}
      </span>
    </div>
  );
};

/** Cena 1 — Abertura estilo vinil/jazz: minimalista, misteriosa e elegante. */
const HookScene: React.FC<{ brandName: string; durationInFrames: number }> = ({
  brandName,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const emblemEnter = interpolate(frame, [0, 32], [0.92, 1], {
    easing: resolveEasing("outExpo"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: DOM_PELLO_PALETTE.obsidian, overflow: "hidden" }}>
      <CameraRig direction="push-in" zoomAmount={0.04} panAmountPx={10} microFloatPx={2.5} easing="outQuint" seed="dp-hook">
        {/* Plano de fundo: disco de vinil sutil girando lentamente */}
        <DepthLayer plane="background" factor={0.35}>
          <div
            style={{
              position: "absolute",
              top: 260,
              right: -210,
              transform: `scale(${emblemEnter.toFixed(4)})`,
            }}
          >
            <VinylGrooveEmblem size={760} rotationSpeed={0.26} opacity={0.85} showToneArm />
          </div>
        </DepthLayer>

        {/* Atmosfera jazz (luz quente + grão leve + vinheta) */}
        <AtmosphericLayer
          palette={DOM_PELLO_STUDIO_PALETTE}
          surface={JAZZ_SURFACE}
          seedNumber={17}
          showSweep
          sweepStart={16}
          sweepDuration={46}
        />

        {/* Palco seguro para Reels 9:16 */}
        <DepthLayer plane="midground" factor={1}>
          <div
            style={{
              position: "absolute",
              top: INNER_SAFE.top,
              right: INNER_SAFE.right,
              bottom: INNER_SAFE.bottom,
              left: INNER_SAFE.left,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* Topo: micro-label + ritmo jazz discreto */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <MicroLabel>Lado A · 01</MicroLabel>
              <JazzPulseBars bars={5} height={24} opacity={0.78} />
            </div>

            {/* Centro editorial: barber pole esguio + título */}
            <div style={{ display: "flex", flexDirection: "column", gap: 38 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                <MaskReveal variant="editorial-window" delay={4} durationInFrames={22} accentColor={DOM_PELLO_PALETTE.brass}>
                  <BarberPoleRail width={16} height={164} speed={1.0} />
                </MaskReveal>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <MicroLabel color={DOM_PELLO_PALETTE.ivorySoft}>Barbearia · Jazz</MicroLabel>
                  <div
                    style={{
                      fontFamily: STUDIO_FONTS.display,
                      fontSize: 40,
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: DOM_PELLO_PALETTE.ivory,
                    }}
                  >
                    {brandName}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <KineticText
                  text="Estilo no ritmo certo."
                  highlightWords={["certo."]}
                  behavior="word-cascade"
                  delay={10}
                  staggerFrames={5}
                  itemDuration={24}
                  exitStart={durationInFrames - 18}
                  fontSize={96}
                  fontWeight={700}
                  lineHeight={0.95}
                  color={DOM_PELLO_PALETTE.ivory}
                  accentColor={DOM_PELLO_PALETTE.brass}
                  serifHighlight
                />

                <StraightRazorRule delay={26} durationInFrames={28} />

                <MaskReveal variant="baseline-up" delay={30} durationInFrames={20} counterMotionPx={16}>
                  <div
                    style={{
                      fontFamily: STUDIO_FONTS.display,
                      fontSize: 32,
                      fontWeight: 400,
                      lineHeight: 1.38,
                      color: DOM_PELLO_PALETTE.ivorySoft,
                      maxWidth: 680,
                    }}
                  >
                    Corte de cabelo com calma, presença e acabamento de verdade.
                  </div>
                </MaskReveal>
              </div>
            </div>

            <JazzFooter leftText="Sessão clássica" rightText="9:16 · 30 fps" />
          </div>
        </DepthLayer>
      </CameraRig>
    </AbsoluteFill>
  );
};

/** Cena 2 — Ofício & corte: tesoura vintage em movimento + 3 pilares enxutos. */
const CraftScene: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();

  const items = [
    { num: "01", title: "Corte na tesoura", desc: "Desenho limpo para o seu rosto" },
    { num: "02", title: "Acabamento & navalha", desc: "Contorno preciso sem pressa" },
    { num: "03", title: "Clima jazz", desc: "Som baixo, conversa boa e respeito ao horário" },
  ] as const;

  return (
    <AbsoluteFill style={{ backgroundColor: DOM_PELLO_PALETTE.obsidian, overflow: "hidden" }}>
      <CameraRig direction="pan-left" zoomAmount={0.03} panAmountPx={18} microFloatPx={2} easing="outQuint" seed="dp-craft">
        <DepthLayer plane="background" factor={0.3}>
          <div
            style={{
              position: "absolute",
              bottom: 180,
              left: -180,
            }}
          >
            <VinylGrooveEmblem size={460} rotationSpeed={-0.18} opacity={0.32} showToneArm={false} />
          </div>
        </DepthLayer>

        <AtmosphericLayer
          palette={DOM_PELLO_STUDIO_PALETTE}
          surface={{ ...JAZZ_SURFACE, gradientAngleDeg: 210 }}
          seedNumber={41}
        />

        <DepthLayer plane="midground" factor={1}>
          <div
            style={{
              position: "absolute",
              top: INNER_SAFE.top,
              right: INNER_SAFE.right,
              bottom: INNER_SAFE.bottom,
              left: INNER_SAFE.left,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <MicroLabel>02 / Ofício</MicroLabel>
              <MicroLabel color={DOM_PELLO_PALETTE.muted}>Dom Pello</MicroLabel>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 38 }}>
              <MaskReveal variant="baseline-up" delay={4} durationInFrames={22} counterMotionPx={22}>
                <VintageScissorsMark size={196} snipStart={10} />
              </MaskReveal>

              <KineticText
                text="Corte preciso, tempo sem pressa."
                highlightWords={["preciso,", "pressa."]}
                behavior="word-cascade"
                delay={10}
                staggerFrames={4}
                itemDuration={22}
                exitStart={durationInFrames - 18}
                fontSize={74}
                fontWeight={700}
                lineHeight={0.98}
                color={DOM_PELLO_PALETTE.ivory}
                accentColor={DOM_PELLO_PALETTE.brass}
                serifHighlight
              />

              <StraightRazorRule delay={24} durationInFrames={26} />

              <div style={{ display: "flex", flexDirection: "column" }}>
                {items.map((item, idx) => {
                  const start = 28 + idx * 11;
                  const enter = interpolate(frame, [start, start + 22], [0, 1], {
                    easing: resolveEasing("outExpo"),
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  const tx = interpolate(enter, [0, 1], [28, 0]);
                  return (
                    <div
                      key={item.num}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 24,
                        padding: "24px 0",
                        borderBottom:
                          idx < items.length - 1
                            ? `1px solid ${DOM_PELLO_PALETTE.line}`
                            : "none",
                        opacity: enter,
                        transform: `translate3d(${tx.toFixed(2)}px, 0, 0)`,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: STUDIO_FONTS.mono,
                          fontSize: 22,
                          fontWeight: 600,
                          color: DOM_PELLO_PALETTE.brass,
                          paddingTop: 5,
                          letterSpacing: "0.08em",
                        }}
                      >
                        {item.num}
                      </span>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <span
                          style={{
                            fontFamily: STUDIO_FONTS.display,
                            fontSize: 34,
                            fontWeight: 600,
                            color: DOM_PELLO_PALETTE.ivory,
                            letterSpacing: "-0.02em",
                          }}
                        >
                          {item.title}
                        </span>
                        <span
                          style={{
                            fontFamily: STUDIO_FONTS.display,
                            fontSize: 25,
                            color: DOM_PELLO_PALETTE.ivorySoft,
                            lineHeight: 1.32,
                          }}
                        >
                          {item.desc}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <JazzFooter leftText="Cuidado nos detalhes" rightText="Tradição atual" />
          </div>
        </DepthLayer>
      </CameraRig>
    </AbsoluteFill>
  );
};

/**
 * Cena 3 — Contraste editorial em branco marfim (#F5F2EA), preto e amarelo:
 * cria ritmo real entre cenas escuras sem forçar demais nos efeitos.
 */
const VibeScene: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => (
  <AbsoluteFill style={{ backgroundColor: DOM_PELLO_PALETTE.obsidian, overflow: "hidden" }}>
    <CameraRig direction="pull-out" zoomAmount={0.035} panAmountPx={8} microFloatPx={2} easing="outQuint" seed="dp-vibe">
      <AtmosphericLayer
        palette={DOM_PELLO_STUDIO_PALETTE}
        surface={{ ...JAZZ_SURFACE, gradientAngleDeg: 165, primaryLightOpacity: 0.14 }}
        seedNumber={59}
      />

      <DepthLayer plane="midground" factor={1}>
        <div
          style={{
            position: "absolute",
            top: INNER_SAFE.top,
            right: INNER_SAFE.right,
            bottom: INNER_SAFE.bottom,
            left: INNER_SAFE.left,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <MicroLabel>03 / Experiência</MicroLabel>
            <JazzPulseBars bars={6} height={22} opacity={0.8} />
          </div>

          {/* Cartaz editorial em marfim com barra barber pole lateral */}
          <MaskReveal
            variant="editorial-window"
            delay={4}
            durationInFrames={24}
            accentColor={DOM_PELLO_PALETTE.brass}
            counterMotionPx={20}
          >
            <div
              style={{
                backgroundColor: DOM_PELLO_PALETTE.ivory,
                borderRadius: 28,
                padding: "52px 42px",
                display: "flex",
                flexDirection: "column",
                gap: 32,
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 30px 70px rgba(0, 0, 0, 0.45)",
              }}
            >
              {/* Faixa superior discreta em amarelo-latão */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 8,
                  backgroundColor: DOM_PELLO_PALETTE.brass,
                }}
              />

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <CombMark
                  width={148}
                  strokeColor={DOM_PELLO_PALETTE.obsidian}
                  accentColor={DOM_PELLO_PALETTE.brassDeep}
                />
                <BarberPoleRail
                  width={12}
                  height={88}
                  speed={1.0}
                  baseColor={DOM_PELLO_PALETTE.obsidian}
                  stripeColor="#FFFFFF"
                  accentColor={DOM_PELLO_PALETTE.brass}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <KineticText
                  text="Seu corte."
                  behavior="word-cascade"
                  delay={14}
                  staggerFrames={6}
                  itemDuration={22}
                  exitStart={durationInFrames - 18}
                  fontSize={86}
                  fontWeight={700}
                  lineHeight={0.96}
                  color={DOM_PELLO_PALETTE.obsidian}
                  accentColor={DOM_PELLO_PALETTE.brassDeep}
                  serifHighlight
                />
                <KineticText
                  text="Seu som."
                  highlightWords={["som."]}
                  behavior="word-cascade"
                  delay={20}
                  staggerFrames={6}
                  itemDuration={22}
                  exitStart={durationInFrames - 18}
                  fontSize={86}
                  fontWeight={700}
                  lineHeight={0.96}
                  color={DOM_PELLO_PALETTE.obsidian}
                  accentColor={DOM_PELLO_PALETTE.brassDeep}
                  serifHighlight
                />
              </div>

              <StraightRazorRule
                delay={28}
                durationInFrames={24}
                accentColor={DOM_PELLO_PALETTE.brassDeep}
                lineColor="rgba(11, 11, 10, 0.16)"
              />

              <div
                style={{
                  fontFamily: STUDIO_FONTS.display,
                  fontSize: 28,
                  lineHeight: 1.38,
                  color: "#2E2C27",
                }}
              >
                Mais do que acertar a navalha: um espaço pensado para você sair alinhado e bem.
              </div>

              <JazzFooter leftText="Dom Pello" rightText="Clássico & Atual" tone="light" />
            </div>
          </MaskReveal>

          <JazzFooter leftText="Preto · Branco · Amarelo" rightText="Barbearia Jazz" />
        </div>
      </DepthLayer>
    </CameraRig>
  </AbsoluteFill>
);

/** Cena 4 — Encerramento firme com CTA claro para seguir @dompellobrasil. */
const CtaScene: React.FC<{ brandName: string; instagramHandle: string }> = ({
  brandName,
  instagramHandle,
}) => {
  const frame = useCurrentFrame();
  const pillEnter = interpolate(frame, [26, 48], [0, 1], {
    easing: resolveEasing("outBackSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pillPulse = frame > 52 ? 1 + Math.sin((frame - 52) * 0.11) * 0.018 : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: DOM_PELLO_PALETTE.obsidian, overflow: "hidden" }}>
      <CameraRig direction="push-in" zoomAmount={0.03} panAmountPx={0} microFloatPx={2} easing="outQuint" seed="dp-cta">
        {/* Disco de vinil centralizado como halo discreto */}
        <DepthLayer plane="background" factor={0.3}>
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -58%)",
            }}
          >
            <VinylGrooveEmblem size={820} rotationSpeed={0.22} opacity={0.32} showToneArm={false} />
          </div>
        </DepthLayer>

        <AtmosphericLayer
          palette={DOM_PELLO_STUDIO_PALETTE}
          surface={{ ...JAZZ_SURFACE, gradientAngleDeg: 180, vignetteStrength: 0.62 }}
          seedNumber={73}
          showSweep
          sweepStart={20}
          sweepDuration={44}
        />

        <DepthLayer plane="midground" factor={1}>
          <div
            style={{
              position: "absolute",
              top: INNER_SAFE.top,
              right: INNER_SAFE.right,
              bottom: INNER_SAFE.bottom,
              left: INNER_SAFE.left,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <JazzPulseBars bars={4} height={18} opacity={0.75} />
              <MicroLabel align="center">Lado B · Acompanhe</MicroLabel>
              <JazzPulseBars bars={4} height={18} opacity={0.75} />
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 32,
                textAlign: "center",
                width: "100%",
              }}
            >
              <MaskReveal variant="editorial-window" delay={4} durationInFrames={20} accentColor={DOM_PELLO_PALETTE.brass}>
                <BarberPoleRail width={18} height={116} speed={0.95} />
              </MaskReveal>

              <KineticText
                text={brandName}
                highlightWords={["Pello"]}
                behavior="word-cascade"
                delay={10}
                staggerFrames={6}
                itemDuration={24}
                fontSize={122}
                fontWeight={700}
                lineHeight={0.92}
                align="center"
                color={DOM_PELLO_PALETTE.ivory}
                accentColor={DOM_PELLO_PALETTE.brass}
                serifHighlight
              />

              <MaskReveal variant="baseline-up" delay={20} durationInFrames={20} counterMotionPx={14}>
                <div
                  style={{
                    fontFamily: STUDIO_FONTS.display,
                    fontSize: 32,
                    color: DOM_PELLO_PALETTE.ivorySoft,
                    lineHeight: 1.32,
                  }}
                >
                  Acompanhe os cortes e novidades.
                </div>
              </MaskReveal>

              {/* CTA principal em amarelo-latão com tinta preta de alto contraste */}
              <div
                style={{
                  marginTop: 10,
                  padding: "26px 48px",
                  borderRadius: 999,
                  backgroundColor: DOM_PELLO_PALETTE.brass,
                  color: DOM_PELLO_PALETTE.obsidian,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 14,
                  fontFamily: STUDIO_FONTS.display,
                  fontSize: 34,
                  fontWeight: 700,
                  letterSpacing: "-0.015em",
                  boxShadow: "0 18px 46px rgba(226, 184, 66, 0.24)",
                  opacity: Math.min(1, pillEnter * 1.25),
                  transform: `scale(${(interpolate(pillEnter, [0, 1], [0.88, 1]) * pillPulse).toFixed(4)})`,
                }}
              >
                <span>Seguir</span>
                <span style={{ opacity: 0.45 }}>·</span>
                <span>{instagramHandle}</span>
              </div>

              <div
                style={{
                  fontFamily: STUDIO_FONTS.mono,
                  fontSize: 20,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: DOM_PELLO_PALETTE.muted,
                  opacity: pillEnter,
                }}
              >
                Instagram · Cortes de cabelo
              </div>
            </div>

            <JazzFooter leftText="Dom Pello" rightText={instagramHandle} />
          </div>
        </DepthLayer>
      </CameraRig>
    </AbsoluteFill>
  );
};

/**
 * Comercial autoral 9:16 para a barbearia Dom Pello.
 * Reutiliza CameraRig, DepthLayer, MaskReveal, KineticText, AtmosphericLayer,
 * SceneTimeline e transições match-cut/wipe-right do Motion Studio.
 */
export const DomPelloAd: React.FC<DomPelloAdProps> = ({
  brandName,
  instagramHandle,
  showSafeZoneHint = false,
}) => {
  const scenes: readonly SceneDefinition<{ brandName: string; instagramHandle: string }>[] = [
    {
      id: "dp-hook",
      sceneNumber: "01",
      durationInFrames: SCENE_DURATIONS.hook,
      content: { brandName, instagramHandle },
      transitionAfter: {
        kind: "match-cut",
        durationInFrames: TRANSITION_DURATIONS.t1,
        accentColor: DOM_PELLO_PALETTE.brass,
      },
      render: ({ content, durationInFrames }) => (
        <HookScene brandName={content.brandName} durationInFrames={durationInFrames} />
      ),
    },
    {
      id: "dp-craft",
      sceneNumber: "02",
      durationInFrames: SCENE_DURATIONS.craft,
      content: { brandName, instagramHandle },
      transitionAfter: {
        kind: "wipe-right",
        durationInFrames: TRANSITION_DURATIONS.t2,
        accentColor: DOM_PELLO_PALETTE.brass,
      },
      render: ({ durationInFrames }) => <CraftScene durationInFrames={durationInFrames} />,
    },
    {
      id: "dp-vibe",
      sceneNumber: "03",
      durationInFrames: SCENE_DURATIONS.vibe,
      content: { brandName, instagramHandle },
      transitionAfter: {
        kind: "match-cut",
        durationInFrames: TRANSITION_DURATIONS.t3,
        accentColor: DOM_PELLO_PALETTE.brass,
      },
      render: ({ durationInFrames }) => <VibeScene durationInFrames={durationInFrames} />,
    },
    {
      id: "dp-cta",
      sceneNumber: "04",
      durationInFrames: SCENE_DURATIONS.cta,
      content: { brandName, instagramHandle },
      render: ({ content }) => (
        <CtaScene brandName={content.brandName} instagramHandle={content.instagramHandle} />
      ),
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: DOM_PELLO_PALETTE.obsidian }}>
      <SceneTimeline
        scenes={scenes}
        palette={DOM_PELLO_STUDIO_PALETTE}
        width={1080}
        height={1920}
      />

      {showSafeZoneHint ? (
        <div
          style={{
            position: "absolute",
            top: SAFE.top,
            right: SAFE.right,
            bottom: SAFE.bottom,
            left: SAFE.left,
            border: "2px dashed rgba(62, 230, 140, 0.75)",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
