import { Rings } from "../components/Rings";
import { SceneShell } from "../components/SceneShell";
import { ThaiText } from "../components/ThaiText";
import { useLayout } from "../lib/layout";
import type { SceneContext, SceneOf } from "../schema";
import { tones } from "../theme";

export const Outro: React.FC<{
  readonly scene: SceneOf<"outro">;
  readonly context: SceneContext;
}> = ({ scene, context }) => {
  const { width, height, portrait, contentHeight } = useLayout(
    context.hasCaptions,
  );
  const tone = scene.tone ?? "crail";
  const t = tones[tone];
  // กึ่งกลางเฟรมจริง แม้ขอบปลอดภัยซ้ายขวาไม่เท่ากัน
  const side = portrait ? 130 : 200;
  const textWidth = width - side * 2;

  return (
    <SceneShell
      name="outro"
      tone={tone}
      context={context}
      showBrand={false}
      box={{ left: side, width: textWidth }}
      background={
        <Rings
          x={width * 0.5}
          y={height * (portrait ? 0.48 : 0.52)}
          radius={portrait ? 1100 : 1200}
          color={t.ring}
          opacity={0.3}
        />
      }
    >
      <ThaiText
        variant="display"
        align="center"
        color={t.fg}
        maxWidth={textWidth}
        maxHeight={contentHeight * 0.5}
        max={portrait ? 128 : 124}
        min={56}
        delay={0.25}
        stagger={0.08}
      >
        {scene.headline}
      </ThaiText>
      {scene.cta ? (
        <div style={{ marginTop: 28 }}>
          <ThaiText
            variant="body"
            weight={700}
            align="center"
            color={t.fg}
            maxWidth={textWidth}
            maxHeight={contentHeight * 0.2}
            max={portrait ? 54 : 48}
            min={34}
            delay={0.9}
            stagger={0.03}
          >
            {scene.cta}
          </ThaiText>
        </div>
      ) : null}
    </SceneShell>
  );
};
