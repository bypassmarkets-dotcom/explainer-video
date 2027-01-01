import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Media } from "../components/Media";
import { Rings } from "../components/Rings";
import { SceneShell } from "../components/SceneShell";
import { ThaiText } from "../components/ThaiText";
import { useLayout } from "../lib/layout";
import type { SceneContext, SceneOf } from "../schema";
import { tones } from "../theme";

const MediaPanel: React.FC<{
  readonly src: string;
  readonly position?: string;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}> = ({ src, position, ...frameBox }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        overflow: "hidden",
        ...frameBox,
        clipPath: `inset(0% 0% ${interpolate(
          frame,
          [0.1 * fps, 0.9 * fps],
          [30, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          },
        )}% 0%)`,
      }}
    >
      <Media src={src} position={position} />
    </div>
  );
};

export const Story: React.FC<{
  readonly scene: SceneOf<"story">;
  readonly context: SceneContext;
}> = ({ scene, context }) => {
  const layout = useLayout(context.hasCaptions);
  const { width, height, portrait, safe } = layout;
  const tone = scene.tone ?? "pampas";
  const t = tones[tone];

  const panel = portrait
    ? { left: 0, top: 270, width, height: 690 }
    : { left: width * 0.52, top: 0, width: width * 0.48, height };
  const box = scene.media
    ? portrait
      ? { top: 1000, height: height - 1000 - safe.bottom }
      : { width: width * 0.52 - safe.left - 80 }
    : portrait
      ? {}
      : { width: width * 0.6 };
  const textWidth = box.width ?? layout.contentWidth;
  const textHeight = box.height ?? layout.contentHeight;

  return (
    <SceneShell
      name="story"
      tone={tone}
      context={context}
      box={box}
      anchor={portrait ? (scene.media ? "start" : "end") : "center"}
      background={
        scene.media ? (
          <MediaPanel
            src={scene.media}
            position={scene.mediaPosition}
            {...panel}
          />
        ) : (
          <Rings
            x={portrait ? width * 0.3 : width * 0.86}
            y={portrait ? height * 0.32 : height * 0.56}
            radius={portrait ? 390 : 360}
            color={t.ring}
            opacity={0.85}
          />
        )
      }
    >
      <ThaiText
        variant="display"
        color={t.fg}
        highlight={scene.highlight}
        highlightColor={t.accent}
        maxWidth={textWidth}
        maxHeight={textHeight * (portrait && !scene.media ? 0.36 : 0.54)}
        max={portrait ? (scene.media ? 92 : 108) : 96}
        min={46}
        delay={0.25}
      >
        {scene.title}
      </ThaiText>
      {scene.body ? (
        <div style={{ marginTop: portrait ? 24 : 28 }}>
          <ThaiText
            variant="body"
            color={t.muted}
            maxWidth={textWidth}
            maxHeight={textHeight * (portrait && !scene.media ? 0.22 : 0.36)}
            max={portrait ? 50 : 44}
            min={32}
            delay={0.7}
            stagger={0.025}
          >
            {scene.body}
          </ThaiText>
        </div>
      ) : null}
    </SceneShell>
  );
};
