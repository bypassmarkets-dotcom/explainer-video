import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { colors } from "../theme";

type RippleProps = Record<string, never>;

/** ฉากใหม่แผ่ออกมาเหมือนวงน้ำ พร้อมเส้นวงนำหน้าสองเส้น */
const Ripple: React.FC<TransitionPresentationComponentProps<RippleProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const { width, height } = useVideoConfig();
  if (presentationDirection === "exiting") {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  const x = width * 0.5;
  const y = height * 0.62;
  const radius = p * Math.hypot(x, y) * 1.05;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: p < 1 ? `circle(${radius}px at ${x}px ${y}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {p < 1 ? (
        <svg width={width} height={height} style={{ position: "absolute" }}>
          {[1.08, 1.2].map((ahead, i) => (
            <circle
              key={ahead}
              cx={x}
              cy={y}
              r={radius * ahead}
              fill="none"
              stroke={colors.cloudy}
              strokeWidth={10 - i * 5}
              opacity={(1 - p) * 0.9}
            />
          ))}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

export const ripple = (): TransitionPresentation<RippleProps> => ({
  component: Ripple,
  props: {},
});
