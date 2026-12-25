import { AbsoluteFill } from "remotion";
import type { SurfaceProfile } from "../../styles/artDirection.types";
import type { StudioPalette } from "../../styles/designSystem";
import { buildDirectionalBackdrop, buildGrainSvgDataUri } from "../../styles/surfaceSystem";
import { LightSweep } from "../lib/LightSweep";

export interface AtmosphericLayerProps {
  palette: StudioPalette;
  surface: SurfaceProfile;
  seedNumber?: number;
  showSweep?: boolean;
  sweepStart?: number;
  sweepDuration?: number;
}

/**
 * Camada atmosférica unificada e leve para CPU:
 * iluminação direcional, vinheta óptica, varredura especular e grão SVG determinístico.
 */
export const AtmosphericLayer: React.FC<AtmosphericLayerProps> = ({
  palette,
  surface,
  seedNumber = 7,
  showSweep = false,
  sweepStart = 20,
  sweepDuration = 40,
}) => {
  const grainUri =
    surface.grainOpacity > 0
      ? buildGrainSvgDataUri(surface.grainFrequency, seedNumber)
      : undefined;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: buildDirectionalBackdrop(palette, surface),
          opacity: 0.72,
          mixBlendMode: "screen",
        }}
      />

      {surface.vignetteStrength > 0 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 84% 80% at 50% 50%, transparent 38%, rgba(0, 0, 0, ${surface.vignetteStrength.toFixed(2)}) 100%)`,
          }}
        />
      ) : null}

      {showSweep ? (
        <LightSweep
          startFrame={sweepStart}
          durationInFrames={sweepDuration}
          intensity={surface.sheenIntensity}
          color={palette.highlight}
        />
      ) : null}

      {grainUri ? (
        <AbsoluteFill
          style={{
            backgroundImage: `url("${grainUri}")`,
            backgroundRepeat: "repeat",
            backgroundSize: "160px 160px",
            opacity: surface.grainOpacity,
            mixBlendMode: "overlay",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
