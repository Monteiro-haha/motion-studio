import { evolvePath } from "@remotion/paths";
import { useCurrentFrame } from "remotion";
import { COLORS } from "../styles/tokens";
import { EASINGS, progressBetween } from "../utils/motion";

interface CornerBracketsProps {
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
  size?: number;
  delay?: number;
  duration?: number;
  strokeWidth?: number;
  color?: string;
  accentColor?: string;
}

export const CornerBrackets: React.FC<CornerBracketsProps> = ({
  width,
  height,
  top,
  right,
  bottom,
  left,
  size = 24,
  delay = 0,
  duration = 26,
  strokeWidth = 2,
  color = COLORS.borderStrong,
  accentColor = COLORS.accent,
}) => {
  const frame = useCurrentFrame();
  const progress = progressBetween(frame, delay, delay + duration, EASINGS.outExpo);

  const r = width - right;
  const b = height - bottom;

  const paths = [
    `M ${left} ${top + size} L ${left} ${top} L ${left + size} ${top}`,
    `M ${r - size} ${top} L ${r} ${top} L ${r} ${top + size}`,
    `M ${r} ${b - size} L ${r} ${b} L ${r - size} ${b}`,
    `M ${left + size} ${b} L ${left} ${b} L ${left} ${b - size}`,
  ];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      {paths.map((d, index) => {
        const evolved = evolvePath(progress, d);
        return (
          <path
            key={index}
            d={d}
            fill="none"
            stroke={index === 0 || index === 2 ? accentColor : color}
            strokeWidth={strokeWidth}
            strokeLinecap="square"
            opacity={progress > 0.01 ? 0.92 : 0}
            {...evolved}
          />
        );
      })}
    </svg>
  );
};
