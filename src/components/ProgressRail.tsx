import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../styles/tokens";
import { formatTimecode } from "../utils/format";

interface ProgressRailProps {
  leftLabel: string;
  beats?: readonly number[];
  fontSize?: number;
  accentColor?: string;
}

export const ProgressRail: React.FC<ProgressRailProps> = ({
  leftLabel,
  beats = [0.22, 0.52, 0.78],
  fontSize = 15,
  accentColor = COLORS.accent,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const current = formatTimecode(frame, fps);
  const total = formatTimecode(durationInFrames, fps);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        width: "100%",
        fontFamily: FONTS.mono,
        fontSize,
        letterSpacing: "0.08em",
        color: COLORS.textSecondary,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ color: COLORS.textMuted, textTransform: "uppercase" }}>
          {leftLabel}
        </span>
        <span>
          <span style={{ color: COLORS.textPrimary }}>{current}</span>
          <span style={{ color: COLORS.textMuted }}> / {total}</span>
        </span>
      </div>

      <div
        style={{
          position: "relative",
          width: "100%",
          height: 3,
          backgroundColor: "rgba(255, 255, 255, 0.12)",
          overflow: "visible",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${progress * 100}%`,
            backgroundColor: accentColor,
            boxShadow: `0 0 12px color-mix(in srgb, ${accentColor} 55%, transparent)`,
          }}
        />
        {beats.map((position, index) => {
          const passed = progress >= position;
          return (
            <div
              key={index}
              style={{
                position: "absolute",
                left: `${position * 100}%`,
                top: -4,
                width: 2,
                height: 11,
                transform: "translateX(-1px)",
                backgroundColor: passed
                  ? COLORS.textPrimary
                  : "rgba(255, 255, 255, 0.25)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
