import { AbsoluteFill } from "remotion";
import { Media } from "../components/Media";
import { Rings } from "../components/Rings";
import { SceneShell } from "../components/SceneShell";
import { ThaiText } from "../components/ThaiText";
import { useLayout } from "../lib/layout";
import type { SceneContext, SceneOf } from "../schema";
import { tones } from "../theme";

export const Hook: React.FC<{
  readonly scene: SceneOf<"hook">;
  readonly context: SceneContext;
}> = ({ scene, context }) => {
  const { width, height, portrait, contentWidth, contentHeight } = useLayout(
    context.hasCaptions,
  );
  const tone = scene.tone ?? (scene.media ? "ink" : "crail");
  const t = tones[tone];
  const textWidth = portrait ? contentWidth : width * 0.6;

  return (
    <SceneShell
      name="hook"
      tone={tone}
      context={context}
      anchor="end"
      background={
        scene.media ? (
          <>
            <Media src={scene.media} position={scene.mediaPosition} />
            <AbsoluteFill
              style={{
                background: `linear-gradient(${portrait ? "0deg" : "75deg"}, ${t.bg} 18%, ${t.bg}D0 45%, ${t.bg}00 78%), linear-gradient(180deg, ${t.bg}B0, ${t.bg}00 22%)`,
              }}
            />
          </>
        ) : (
          <Rings
            x={portrait ? width * 0.78 : width * 0.82}
            y={portrait ? height * 0.22 : height * 0.4}
            radius={portrait ? 480 : 500}
            color={t.ring}
          />
        )
      }
    >
      {scene.kicker ? (
        <div style={{ marginBottom: portrait ? 20 : 12 }}>
          <ThaiText
            variant="body"
            weight={700}
            color={scene.media ? t.fg : t.muted}
            maxWidth={textWidth}
            maxHeight={80}
            max={portrait ? 50 : 44}
            min={32}
            delay={-0.5}
          >
            {scene.kicker}
          </ThaiText>
        </div>
      ) : null}
      <ThaiText
        variant="display"
        color={t.fg}
        highlight={scene.highlight}
        highlightColor={t.accent}
        maxWidth={textWidth}
        maxHeight={contentHeight * (portrait ? 0.6 : 0.78)}
        max={portrait ? 148 : 138}
        min={56}
        delay={-0.35}
        stagger={0.06}
      >
        {scene.headline}
      </ThaiText>
    </SceneShell>
  );
};
