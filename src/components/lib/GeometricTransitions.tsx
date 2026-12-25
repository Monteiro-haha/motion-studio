import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { AbsoluteFill, interpolate } from "remotion";
import { STUDIO_THEMES } from "../../styles/designSystem";

export type GeometricTransitionProps = {
  accentColor?: string;
  barCount?: number;
};

const ShutterPresentation: React.FC<
  TransitionPresentationComponentProps<GeometricTransitionProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const accentColor = passedProps.accentColor ?? STUDIO_THEMES.obsidian.accent;
  const barCount = passedProps.barCount ?? 5;
  const isEntering = presentationDirection === "entering";

  const bars = Array.from({ length: barCount }, (_, i) => i);
  const clipPct = isEntering
    ? interpolate(presentationProgress, [0, 1], [100, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: isEntering ? `inset(0% ${clipPct.toFixed(2)}% 0% 0%)` : undefined,
          opacity: isEntering ? 1 : interpolate(presentationProgress, [0, 1], [1, 0.45]),
          transform: isEntering
            ? `scale(${interpolate(presentationProgress, [0, 1], [1.03, 1]).toFixed(4)})`
            : `scale(${interpolate(presentationProgress, [0, 1], [1, 0.96]).toFixed(4)})`,
        }}
      >
        {children}
      </AbsoluteFill>
      {isEntering ? (
        <AbsoluteFill style={{ pointerEvents: "none", display: "flex", flexDirection: "column" }}>
          {bars.map((idx) => {
            const delay = idx * 0.055;
            const local = Math.min(1, Math.max(0, (presentationProgress - delay) / 0.65));
            const x = interpolate(local, [0, 1], [-115, 115]);
            const isCenter = idx === Math.floor(barCount / 2);
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  transform: `translate3d(${x.toFixed(2)}%, 0, 0)`,
                  backgroundColor: isCenter
                    ? accentColor
                    : idx % 2 === 0
                      ? STUDIO_THEMES.obsidian.surfaceElevated
                      : STUDIO_THEMES.obsidian.bgDeep,
                  borderTop: `1px solid ${isCenter ? accentColor : STUDIO_THEMES.obsidian.border}`,
                  opacity: interpolate(local, [0, 0.12, 0.86, 1], [0, 0.96, 0.96, 0]),
                }}
              />
            );
          })}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const DiagonalWipePresentation: React.FC<
  TransitionPresentationComponentProps<GeometricTransitionProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const accentColor = passedProps.accentColor ?? STUDIO_THEMES.obsidian.accent;
  const isEntering = presentationDirection === "entering";

  const sweep = interpolate(presentationProgress, [0, 1], [-18, 128]);
  const polygon = isEntering
    ? `polygon(0% 0%, ${Math.max(0, sweep).toFixed(2)}% 0%, ${Math.max(0, sweep - 18).toFixed(2)}% 100%, 0% 100%)`
    : undefined;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: polygon,
          transform: isEntering
            ? `translate3d(${interpolate(presentationProgress, [0, 1], [32, 0]).toFixed(2)}px, 0, 0)`
            : `translate3d(${interpolate(presentationProgress, [0, 1], [0, -32]).toFixed(2)}px, 0, 0)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {isEntering ? (
        <div
          style={{
            position: "absolute",
            top: "-10%",
            bottom: "-10%",
            left: `${sweep.toFixed(2)}%`,
            width: 8,
            transform: "translateX(-100%) skewX(-12deg)",
            backgroundColor: accentColor,
            boxShadow: `0 0 28px ${accentColor}`,
            opacity: interpolate(presentationProgress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const ApertureIrisPresentation: React.FC<
  TransitionPresentationComponentProps<GeometricTransitionProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const accentColor = passedProps.accentColor ?? STUDIO_THEMES.obsidian.accent;
  const isEntering = presentationDirection === "entering";
  const radius = interpolate(presentationProgress, [0, 1], [0, 86]);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: isEntering ? `circle(${radius.toFixed(2)}% at 50% 50%)` : undefined,
          transform: isEntering
            ? `scale(${interpolate(presentationProgress, [0, 1], [1.05, 1]).toFixed(4)})`
            : `scale(${interpolate(presentationProgress, [0, 1], [1, 0.95]).toFixed(4)})`,
        }}
      >
        {children}
      </AbsoluteFill>
      {isEntering ? (
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: `${(radius * 2).toFixed(2)}vmax`,
              height: `${(radius * 2).toFixed(2)}vmax`,
              borderRadius: 9999,
              border: `2px solid ${accentColor}`,
              opacity: interpolate(presentationProgress, [0, 0.2, 0.8, 1], [0, 0.9, 0.6, 0]),
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const geometricShutterTransition = (
  props: GeometricTransitionProps = {},
): TransitionPresentation<GeometricTransitionProps> => ({
  component: ShutterPresentation,
  props,
});

export const diagonalWipeTransition = (
  props: GeometricTransitionProps = {},
): TransitionPresentation<GeometricTransitionProps> => ({
  component: DiagonalWipePresentation,
  props,
});

export const apertureIrisTransition = (
  props: GeometricTransitionProps = {},
): TransitionPresentation<GeometricTransitionProps> => ({
  component: ApertureIrisPresentation,
  props,
});
