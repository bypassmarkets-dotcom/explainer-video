import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { isVideo, resolveSrc } from "../lib/src";

/** รูปนิ่งจะซูมช้าๆ เสมอ ส่วนวิดีโอเล่นแบบปิดเสียงและวนถ้าสั้นกว่าฉาก */
export const Media: React.FC<{
  readonly src: string;
  readonly position?: string;
}> = ({ src, position = "center" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const style = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: position,
  } as const;

  if (isVideo(src)) {
    return (
      <AbsoluteFill>
        <Video
          src={resolveSrc(src)}
          muted
          loop
          objectFit="cover"
          style={{ width: "100%", height: "100%", objectPosition: position }}
        />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{
        scale: interpolate(frame, [0, durationInFrames], [1.02, 1.12], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.3, 0.1, 0.7, 0.9),
        }),
      }}
    >
      <Img src={resolveSrc(src)} style={style} />
    </AbsoluteFill>
  );
};
