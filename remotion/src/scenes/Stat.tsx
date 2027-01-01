import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Rings } from "../components/Rings";
import { SceneShell, SourceLine } from "../components/SceneShell";
import { ThaiText } from "../components/ThaiText";
import { fitText } from "../lib/fit-text";
import { useLayout } from "../lib/layout";
import type { SceneContext, SceneOf } from "../schema";
import { fonts, tones } from "../theme";
import { STAT_LAND_SECONDS } from "./timing";

const format = (value: number, decimals: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const Counter: React.FC<{
  readonly value: number;
  readonly decimals: number;
  readonly fontSize: number;
  readonly color: string;
}> = ({ value, decimals, fontSize, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const current = interpolate(
    frame,
    [0.3 * fps, STAT_LAND_SECONDS * fps],
    [0, value],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.2, 0.7, 0.2, 1),
    },
  );
  return (
    <div
      style={{
        fontFamily: fonts.display,
        fontWeight: 800,
        fontSize,
        lineHeight: 1.1,
        color,
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
        scale: interpolate(
          frame,
          [
            (STAT_LAND_SECONDS - 0.1) * fps,
            STAT_LAND_SECONDS * fps,
            (STAT_LAND_SECONDS + 0.35) * fps,
          ],
          [1, 1.05, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.3, 0, 0.3, 1),
          },
        ),
        transformOrigin: "0% 60%",
      }}
    >
      {format(current, decimals)}
    </div>
  );
};

export const Stat: React.FC<{
  readonly scene: SceneOf<"stat">;
  readonly context: SceneContext;
}> = ({ scene, context }) => {
  const { width, height, portrait, contentWidth, contentHeight } = useLayout(
    context.hasCaptions,
  );
  const tone = scene.tone ?? "ink";
  const t = tones[tone];
  const decimals = scene.decimals ?? 0;
  const textWidth = portrait ? contentWidth : width * 0.62;
  const numberSize = fitText({
    lines: [
      [{ text: format(scene.value, decimals), space: false, highlight: false }],
    ],
    fontFamily: fonts.display,
    fontWeight: 800,
    lineHeight: 1.1,
    maxWidth: textWidth * 0.95,
    maxHeight: contentHeight * 0.45,
    max: portrait ? 400 : 360,
    min: 90,
    byPhrase: false,
  });

  return (
    <SceneShell
      name="stat"
      tone={tone}
      context={context}
      background={
        <Rings
          x={portrait ? width : width * 0.82}
          y={portrait ? height * 0.85 : height * 0.5}
          radius={460}
          color={t.ring}
          opacity={portrait ? 0.7 : 0.9}
          settle={STAT_LAND_SECONDS}
        />
      }
      footer={
        <SourceLine color={t.muted} hasCaptions={context.hasCaptions}>
          {scene.source}
        </SourceLine>
      }
    >
      <ThaiText
        variant="body"
        weight={700}
        color={t.fg}
        maxWidth={textWidth}
        maxHeight={contentHeight * 0.17}
        max={portrait ? 60 : 52}
        min={34}
        delay={0.1}
      >
        {scene.label}
      </ThaiText>
      <Counter
        value={scene.value}
        decimals={decimals}
        fontSize={numberSize}
        color={t.accent}
      />
      {scene.unit ? (
        <ThaiText
          variant="display"
          color={t.fg}
          maxWidth={textWidth}
          maxHeight={contentHeight * 0.14}
          max={portrait ? 84 : 72}
          min={40}
          delay={0.5}
        >
          {scene.unit}
        </ThaiText>
      ) : null}
      {scene.note ? (
        <div style={{ marginTop: 20 }}>
          <ThaiText
            variant="body"
            color={t.muted}
            maxWidth={textWidth}
            maxHeight={contentHeight * 0.14}
            max={portrait ? 46 : 40}
            min={30}
            delay={STAT_LAND_SECONDS + 0.2}
            stagger={0.025}
          >
            {scene.note}
          </ThaiText>
        </div>
      ) : null}
    </SceneShell>
  );
};
