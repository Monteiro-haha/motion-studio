import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, RADII } from "../styles/tokens";
import { springAt } from "../utils/motion";

interface SceneBadgeProps {
  label: string;
  code?: string;
  delay?: number;
  fontSize?: number;
}

export const SceneBadge: React.FC<SceneBadgeProps> = ({
  label,
  code,
  delay = 4,
  fontSize = 18,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = springAt(frame, fps, delay, "tactile");
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.24);
  const translateY = interpolate(enter, [0, 1], [14, 0]);
  const scale = interpolate(enter, [0, 1], [0.94, 1]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 18px",
        borderRadius: RADII.pill,
        backgroundColor: "rgba(17, 21, 27, 0.84)",
        border: `1px solid ${COLORS.borderStrong}`,
        fontFamily: FONTS.mono,
        fontSize,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: COLORS.textPrimary,
        transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
        opacity: enter,
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.28)",
      }}
    >
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: RADII.pill,
          backgroundColor: COLORS.accent,
          opacity: pulse,
          boxShadow: `0 0 12px ${COLORS.accent}`,
          flexShrink: 0,
        }}
      />
      <span>{label}</span>
      {code ? (
        <>
          <span style={{ color: COLORS.textMuted }}>//</span>
          <span style={{ color: COLORS.textSecondary }}>{code}</span>
        </>
      ) : null}
    </div>
  );
};
