import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/** วงน้ำสามวง สัญลักษณ์ประจำเทมเพลต: "วัง" คือเวิ้งน้ำ และ "สาม" คือสามวง */
export const Rings: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly color: string;
  readonly opacity?: number;
  /** วินาทีที่วงสุดท้ายขยายเต็ม */
  readonly settle?: number;
}> = ({ x, y, radius, color, opacity = 0.5, settle = 1.4 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  return (
    <svg width={width} height={height} style={{ position: "absolute" }}>
      {[0.4, 0.7, 1].map((size, i) => {
        const grow = interpolate(
          frame,
          [i * 0.12 * fps, settle * fps],
          [0.55, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          },
        );
        const breathe = 1 + Math.sin(frame / (fps * 1.1) - i * 0.9) * 0.012;
        return (
          <circle
            key={size}
            cx={x}
            cy={y}
            r={radius * size * grow * breathe}
            fill="none"
            stroke={color}
            strokeWidth={Math.min(radius, 620) * (0.05 - i * 0.014)}
            opacity={opacity * (1 - i * 0.22)}
          />
        );
      })}
    </svg>
  );
};

export const RingMark: React.FC<{
  readonly size: number;
  readonly color: string;
}> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={11} fill={color} />
    <circle cx={50} cy={50} r={27} fill="none" stroke={color} strokeWidth={7} />
    <circle cx={50} cy={50} r={45} fill="none" stroke={color} strokeWidth={5} />
  </svg>
);
