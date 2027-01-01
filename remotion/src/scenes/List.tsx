import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Rings } from "../components/Rings";
import { SceneShell, SourceLine } from "../components/SceneShell";
import { ThaiText } from "../components/ThaiText";
import { fitText } from "../lib/fit-text";
import { useLayout } from "../lib/layout";
import { tokenize } from "../lib/thai";
import type { SceneContext, SceneOf } from "../schema";
import { fonts, tones } from "../theme";

const Rule: React.FC<{ readonly start: number; readonly color: string }> = ({
  start,
  color,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        height: 4,
        backgroundColor: color,
        transformOrigin: "0% 50%",
        scale: interpolate(
          frame,
          [start * fps, (start + 0.6) * fps],
          ["0 1", "1 1"],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          },
        ),
      }}
    />
  );
};

export const List: React.FC<{
  readonly scene: SceneOf<"list">;
  readonly context: SceneContext;
}> = ({ scene, context }) => {
  const { width, height, portrait, contentWidth, contentHeight } = useLayout(
    context.hasCaptions,
  );
  const tone = scene.tone ?? "pampas";
  const t = tones[tone];
  const count = scene.items.length;
  // แถวทยอยมาในครึ่งแรกของฉาก แล้วปล่อยให้อ่านในครึ่งหลัง
  const step = Math.min(1.2, (scene.seconds * 0.5) / count);
  const titleHeight = contentHeight * (portrait ? 0.24 : 0.3);
  const gap = portrait ? 56 : 48;
  const footer = scene.source ? 50 : 0;
  const rowSpace = contentHeight - titleHeight - gap - footer;
  const columns = portrait ? 1 : count;
  const columnGap = 48;
  const columnWidth = (contentWidth - columnGap * (columns - 1)) / columns;
  const rowHeight = Math.min(
    portrait ? rowSpace / count : rowSpace,
    portrait ? 300 : 420,
  );

  // ทุกข้อใช้ขนาดตัวอักษรเท่ากัน โดยยึดข้อที่ยาวที่สุด
  const leadSize = Math.min(
    ...scene.items.map((item) =>
      fitText({
        lines: tokenize(item.lead),
        fontFamily: fonts.display,
        fontWeight: 800,
        lineHeight: 1.38,
        maxWidth: columnWidth,
        maxHeight: rowHeight * 0.42,
        max: portrait ? 104 : 124,
        min: 36,
        byPhrase: true,
      }),
    ),
  );
  const textSize = Math.min(
    ...scene.items.map((item) =>
      fitText({
        lines: tokenize(item.text),
        fontFamily: fonts.body,
        fontWeight: 500,
        lineHeight: 1.5,
        maxWidth: columnWidth,
        maxHeight: rowHeight * 0.42,
        max: portrait ? 48 : 46,
        min: 28,
        byPhrase: false,
      }),
    ),
  );

  return (
    <SceneShell
      name="list"
      tone={tone}
      context={context}
      background={
        <Rings
          x={width}
          y={portrait ? height * 0.1 : 0}
          radius={portrait ? 380 : 420}
          color={t.ring}
          opacity={0.3}
        />
      }
      footer={
        <SourceLine color={t.muted} hasCaptions={context.hasCaptions}>
          {scene.source}
        </SourceLine>
      }
    >
      <ThaiText
        variant="display"
        color={t.fg}
        maxWidth={portrait ? contentWidth : contentWidth * 0.8}
        maxHeight={titleHeight}
        max={portrait ? 100 : 92}
        min={46}
        delay={0.2}
      >
        {scene.title}
      </ThaiText>
      <div
        style={{
          marginTop: gap,
          display: "flex",
          flexDirection: portrait ? "column" : "row",
          gap: portrait ? 0 : columnGap,
        }}
      >
        {scene.items.map((item, i) => {
          const start = 0.6 + i * step;
          return (
            <div
              key={i}
              style={{
                width: columnWidth,
                height: portrait ? rowHeight : undefined,
              }}
            >
              <Rule start={start} color={t.accent} />
              <div style={{ marginTop: portrait ? 12 : 20 }}>
                <ThaiText
                  variant="display"
                  color={t.accent}
                  maxWidth={columnWidth}
                  maxHeight={rowHeight * 0.42}
                  max={leadSize}
                  min={leadSize}
                  delay={start + 0.1}
                >
                  {item.lead}
                </ThaiText>
                <ThaiText
                  variant="body"
                  color={t.fg}
                  maxWidth={columnWidth}
                  maxHeight={rowHeight * 0.42}
                  max={textSize}
                  min={textSize}
                  delay={start + 0.25}
                  stagger={0.025}
                >
                  {item.text}
                </ThaiText>
              </div>
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};
