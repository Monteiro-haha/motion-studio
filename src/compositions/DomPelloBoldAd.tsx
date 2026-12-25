import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { resolveEasing } from "../engine";
import { SAFE_ZONES } from "../layout";
import { STUDIO_FONTS } from "../styles/designSystem";

export const domPelloBoldSchema = z.object({
  brandName: z.string().min(1),
  instagramHandle: z.string().min(1),
  showSafeZoneHint: z.boolean().optional(),
});

export type DomPelloBoldProps = z.infer<typeof domPelloBoldSchema>;

export const DEFAULT_DOM_PELLO_BOLD_PROPS: DomPelloBoldProps = {
  brandName: "Dom Pello",
  instagramHandle: "@dompellobrasil",
  showSafeZoneHint: false,
};

const PALETTE = {
  black: "#0C0C0B",
  white: "#FFFFFF",
  warmWhite: "#F2EFE8",
  yellow: "#F2C22E",
} as const;

const BEATS = {
  impact: { start: 0, duration: 66 }, // 2.20s
  brandSpace: { start: 66, duration: 80 }, // 2.67s
  haircut: { start: 146, duration: 80 }, // 2.67s
  tools: { start: 226, duration: 70 }, // 2.33s
  cta: { start: 296, duration: 84 }, // 2.80s
} as const;

export const DOM_PELLO_BOLD_DURATION_FRAMES = 380; // 12.67s @ 30fps

const SAFE = SAFE_ZONES["reels-9x16"].titleSafe;

/** Entrada rápida com máscara de linha base — assinatura limpa de comerciais de grande marca. */
const SlamWord: React.FC<{
  children: React.ReactNode;
  delay: number;
  duration?: number;
  style?: React.CSSProperties;
}> = ({ children, delay, duration = 14, style }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + duration], [0, 1], {
    easing: resolveEasing("outExpo"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const yPct = interpolate(progress, [0, 1], [108, 0]);

  return (
    <div style={{ overflow: "hidden", paddingBottom: 6, ...style }}>
      <div
        style={{
          transform: `translate3d(0, ${yPct.toFixed(2)}%, 0)`,
          opacity: progress > 0.02 ? 1 : 0,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Cena 1 — Fundo branco limpo, tipografia gigante de impacto imediato. */
const ImpactBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const barWidth = interpolate(frame, [26, 44], [0, 1], {
    easing: resolveEasing("outExpo"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dotScale = interpolate(frame, [38, 50], [0, 1], {
    easing: resolveEasing("outBackSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const wordStyle: React.CSSProperties = {
    fontFamily: STUDIO_FONTS.display,
    fontSize: 158,
    fontWeight: 700,
    lineHeight: 0.9,
    letterSpacing: "-0.055em",
    color: PALETTE.black,
    textTransform: "uppercase",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.white }}>
      {/* Barra amarela vertical mínima no canto esquerdo como pulso de marca */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 18,
          height: "100%",
          backgroundColor: PALETTE.yellow,
          transform: `scaleY(${interpolate(frame, [0, 18], [0, 1], {
            easing: resolveEasing("outExpo"),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }).toFixed(4)})`,
          transformOrigin: "top center",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          right: SAFE.right,
          bottom: SAFE.bottom,
          left: SAFE.left,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <SlamWord delay={2}>
          <div style={wordStyle}>Corte.</div>
        </SlamWord>
        <SlamWord delay={10}>
          <div style={wordStyle}>Ritmo.</div>
        </SlamWord>
        <SlamWord delay={18}>
          <div style={{ ...wordStyle, display: "inline-flex", alignItems: "baseline", gap: 6 }}>
            <span>Estilo</span>
            <span
              style={{
                display: "inline-block",
                width: 34,
                height: 34,
                borderRadius: 999,
                backgroundColor: PALETTE.yellow,
                transform: `scale(${dotScale.toFixed(3)})`,
              }}
            />
          </div>
        </SlamWord>

        {/* Sublinhado amarelo firme */}
        <div
          style={{
            marginTop: 28,
            height: 14,
            width: 360,
            borderRadius: 999,
            backgroundColor: PALETTE.yellow,
            transform: `scaleX(${barWidth.toFixed(4)})`,
            transformOrigin: "left center",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Cena 2 — Foto editorial cheia (cadeira + vitrola) com nome gigante na parede livre. */
const BrandSpaceBeat: React.FC<{ brandName: string }> = ({ brandName }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, BEATS.brandSpace.duration], [1.06, 1.0], {
    easing: resolveEasing("outQuart"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const words = brandName.toUpperCase().split(/\s+/);
  const first = words[0] ?? "DOM";
  const rest = words.slice(1).join(" ") || "PELLO";

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.warmWhite, overflow: "hidden" }}>
      <Img
        src={staticFile("dompello/jazz.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center bottom",
          transform: `scale(${scale.toFixed(4)})`,
        }}
      />

      {/* Leve gradiente só no topo para garantir leitura perfeita sem escurecer a foto */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "42%",
          background:
            "linear-gradient(180deg, rgba(242, 239, 232, 0.56) 0%, rgba(242, 239, 232, 0) 100%)",
        }}
      />

      {/* Tipografia gigante direto na parede clara acima da cadeira e do vinil */}
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 36,
          right: SAFE.right + 16,
          left: SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          textAlign: "right",
        }}
      >
        <SlamWord delay={4} duration={16}>
          <div
            style={{
              fontFamily: STUDIO_FONTS.display,
              fontSize: 138,
              fontWeight: 700,
              lineHeight: 0.88,
              letterSpacing: "-0.055em",
              color: PALETTE.black,
            }}
          >
            {first}
          </div>
        </SlamWord>
        <SlamWord delay={10} duration={16}>
          <div
            style={{
              fontFamily: STUDIO_FONTS.display,
              fontSize: 138,
              fontWeight: 700,
              lineHeight: 0.88,
              letterSpacing: "-0.055em",
              color: PALETTE.black,
              display: "inline-flex",
              alignItems: "baseline",
              gap: 6,
            }}
          >
            <span>{rest}</span>
            <span
              style={{
                display: "inline-block",
                width: 28,
                height: 28,
                borderRadius: 999,
                backgroundColor: PALETTE.yellow,
              }}
            />
          </div>
        </SlamWord>
        <SlamWord delay={20} duration={14}>
          <div
            style={{
              marginTop: 18,
              padding: "10px 22px",
              borderRadius: 999,
              backgroundColor: PALETTE.black,
              color: PALETTE.white,
              fontFamily: STUDIO_FONTS.display,
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}
          >
            Barbearia & Jazz
          </div>
        </SlamWord>
      </div>
    </AbsoluteFill>
  );
};

/** Cena 3 — Fundo amarelo sólido vibrante + foto real do corte em moldura limpa. */
const HaircutBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardSpring = spring({
    frame: frame - 8,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.85 },
  });
  const cardY = interpolate(cardSpring, [0, 1], [140, 0]);
  const photoZoom = interpolate(frame, [0, BEATS.haircut.duration], [1.08, 1.0], {
    easing: resolveEasing("outQuart"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.yellow, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          right: SAFE.right,
          bottom: SAFE.bottom,
          left: SAFE.left,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 34,
        }}
      >
        {/* Manchete grande preta sobre amarelo */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <SlamWord delay={2} duration={14}>
            <div
              style={{
                fontFamily: STUDIO_FONTS.display,
                fontSize: 96,
                fontWeight: 700,
                lineHeight: 0.94,
                letterSpacing: "-0.045em",
                color: PALETTE.black,
              }}
            >
              Seu próximo
            </div>
          </SlamWord>
          <SlamWord delay={8} duration={14}>
            <div
              style={{
                fontFamily: STUDIO_FONTS.display,
                fontSize: 96,
                fontWeight: 700,
                lineHeight: 0.94,
                letterSpacing: "-0.045em",
                color: PALETTE.black,
              }}
            >
              corte tá{" "}
              <span
                style={{
                  fontFamily: STUDIO_FONTS.serif,
                  fontStyle: "italic",
                  fontWeight: 400,
                  fontSize: 108,
                }}
              >
                aqui.
              </span>
            </div>
          </SlamWord>
        </div>

        {/* Foto editorial emoldurada com sombra limpa */}
        <div
          style={{
            flex: 1,
            width: "100%",
            borderRadius: 34,
            overflow: "hidden",
            boxShadow: "0 28px 64px rgba(12, 12, 11, 0.24)",
            transform: `translate3d(0, ${cardY.toFixed(2)}px, 0)`,
            opacity: Math.min(1, cardSpring * 1.4),
            backgroundColor: PALETTE.black,
          }}
        >
          <Img
            src={staticFile("dompello/haircut.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 24%",
              transform: `scale(${photoZoom.toFixed(4)})`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Cena 4 — Flat-lay minimalista em branco quente com título limpo no topo. */
const ToolsBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, BEATS.tools.duration], [1.05, 1.0], {
    easing: resolveEasing("outQuart"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#ECE9DF", overflow: "hidden" }}>
      <Img
        src={staticFile("dompello/tools.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 68%",
          transform: `scale(${zoom.toFixed(4)})`,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: SAFE.top + 8,
          right: SAFE.right,
          left: SAFE.left,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <SlamWord delay={2} duration={14}>
          <div
            style={{
              fontFamily: STUDIO_FONTS.display,
              fontSize: 98,
              fontWeight: 700,
              lineHeight: 0.94,
              letterSpacing: "-0.045em",
              color: PALETTE.black,
            }}
          >
            Sem pressa.
          </div>
        </SlamWord>
        <SlamWord delay={9} duration={14}>
          <div
            style={{
              fontFamily: STUDIO_FONTS.display,
              fontSize: 98,
              fontWeight: 700,
              lineHeight: 0.94,
              letterSpacing: "-0.045em",
              color: PALETTE.black,
            }}
          >
            Só{" "}
            <span
              style={{
                backgroundColor: PALETTE.yellow,
                padding: "0 16px 4px",
                borderRadius: 14,
              }}
            >
              detalhe.
            </span>
          </div>
        </SlamWord>
      </div>
    </AbsoluteFill>
  );
};

/** Cena 5 — Fechamento preto puro de alto impacto com botão amarelo grande. */
const CtaBeat: React.FC<{ brandName: string; instagramHandle: string }> = ({
  brandName,
  instagramHandle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const btnSpring = spring({
    frame: frame - 18,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.7 },
  });
  const btnScale = interpolate(btnSpring, [0, 1], [0.8, 1]);
  const pulse = frame > 36 ? 1 + Math.sin((frame - 36) * 0.14) * 0.022 : 1;

  const words = brandName.toUpperCase().split(/\s+/);
  const first = words[0] ?? "DOM";
  const rest = words.slice(1).join(" ") || "PELLO";

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.black }}>
      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          right: SAFE.right,
          bottom: SAFE.bottom,
          left: SAFE.left,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          gap: 34,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <SlamWord delay={2} duration={14}>
            <div
              style={{
                fontFamily: STUDIO_FONTS.display,
                fontSize: 154,
                fontWeight: 700,
                lineHeight: 0.88,
                letterSpacing: "-0.055em",
                color: PALETTE.white,
              }}
            >
              {first}
            </div>
          </SlamWord>
          <SlamWord delay={8} duration={14}>
            <div
              style={{
                fontFamily: STUDIO_FONTS.display,
                fontSize: 154,
                fontWeight: 700,
                lineHeight: 0.88,
                letterSpacing: "-0.055em",
                color: PALETTE.white,
                display: "inline-flex",
                alignItems: "baseline",
                gap: 6,
              }}
            >
              <span>{rest}</span>
              <span
                style={{
                  display: "inline-block",
                  width: 30,
                  height: 30,
                  borderRadius: 999,
                  backgroundColor: PALETTE.yellow,
                }}
              />
            </div>
          </SlamWord>
        </div>

        <SlamWord delay={14} duration={14}>
          <div
            style={{
              fontFamily: STUDIO_FONTS.display,
              fontSize: 38,
              fontWeight: 500,
              color: "#CFCBC0",
              letterSpacing: "-0.015em",
            }}
          >
            Corte de cabelo · Barbearia Jazz
          </div>
        </SlamWord>

        {/* Botão CTA amarelo forte, legível até na miniatura do Reels */}
        <div
          style={{
            marginTop: 12,
            padding: "30px 54px",
            borderRadius: 999,
            backgroundColor: PALETTE.yellow,
            color: PALETTE.black,
            fontFamily: STUDIO_FONTS.display,
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            opacity: Math.min(1, btnSpring * 1.4),
            transform: `scale(${(btnScale * pulse).toFixed(4)})`,
          }}
        >
          Seguir {instagramHandle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Versão comercial "big-brand" da Dom Pello (9:16, 12.67s @ 30fps):
 * fundos sólidos limpos (branco, amarelo, preto), tipografia gigante e 3 fotos editoriais reais.
 */
export const DomPelloBoldAd: React.FC<DomPelloBoldProps> = ({
  brandName,
  instagramHandle,
  showSafeZoneHint = false,
}) => (
  <AbsoluteFill style={{ backgroundColor: PALETTE.black }}>
    <Sequence from={BEATS.impact.start} durationInFrames={BEATS.impact.duration}>
      <ImpactBeat />
    </Sequence>
    <Sequence from={BEATS.brandSpace.start} durationInFrames={BEATS.brandSpace.duration}>
      <BrandSpaceBeat brandName={brandName} />
    </Sequence>
    <Sequence from={BEATS.haircut.start} durationInFrames={BEATS.haircut.duration}>
      <HaircutBeat />
    </Sequence>
    <Sequence from={BEATS.tools.start} durationInFrames={BEATS.tools.duration}>
      <ToolsBeat />
    </Sequence>
    <Sequence from={BEATS.cta.start} durationInFrames={BEATS.cta.duration}>
      <CtaBeat brandName={brandName} instagramHandle={instagramHandle} />
    </Sequence>

    {showSafeZoneHint ? (
      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          right: SAFE.right,
          bottom: SAFE.bottom,
          left: SAFE.left,
          border: "2px dashed rgba(24, 210, 120, 0.85)",
          pointerEvents: "none",
        }}
      />
    ) : null}
  </AbsoluteFill>
);
