import { Rings } from "../components/Rings";
import { SceneShell } from "../components/SceneShell";
import { ThaiText } from "../components/ThaiText";
import { useLayout } from "../lib/layout";
import type { SceneContext, SceneOf } from "../schema";
import { tones } from "../theme";

export const Message: React.FC<{
  readonly scene: SceneOf<"message">;
  readonly context: SceneContext;
}> = ({ scene, context }) => {
  const { width, height, portrait, contentWidth, contentHeight } = useLayout(
    context.hasCaptions,
  );
  const tone = scene.tone ?? "ink";
  const t = tones[tone];
  const textWidth = portrait ? contentWidth : contentWidth * 0.68;

  return (
    <SceneShell
      name="message"
      tone={tone}
      context={context}
      background={
        <Rings
          x={portrait ? width * 0.5 : width * 0.88}
          y={height}
          radius={portrait ? 560 : 600}
          color={t.ring}
          opacity={0.5}
        />
      }
    >
      <ThaiText
        variant="display"
        color={t.fg}
        highlight={scene.highlight}
        highlightColor={t.accent}
        maxWidth={textWidth}
        maxHeight={contentHeight * 0.7}
        max={portrait ? 112 : 104}
        min={46}
        delay={0.25}
        stagger={0.08}
      >
        {scene.text}
      </ThaiText>
      {scene.attribution ? (
        <div style={{ marginTop: 32 }}>
          <ThaiText
            variant="body"
            color={t.muted}
            maxWidth={textWidth}
            maxHeight={130}
            max={portrait ? 44 : 38}
            min={30}
            delay={1.4}
          >
            {scene.attribution}
          </ThaiText>
        </div>
      ) : null}
    </SceneShell>
  );
};
