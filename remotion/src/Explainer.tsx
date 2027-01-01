import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { Fragment, use } from "react";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./components/Captions";
import { ripple } from "./components/ripple-transition";
import { fontsReady } from "./fonts";
import { resolveSrc } from "./lib/src";
import { getTimeline } from "./lib/timeline";
import type { ExplainerProps, Scene, SceneContext } from "./schema";
import { Hook } from "./scenes/Hook";
import { List } from "./scenes/List";
import { Message } from "./scenes/Message";
import { Outro } from "./scenes/Outro";
import { Stat } from "./scenes/Stat";
import { Story } from "./scenes/Story";
import { STAT_LAND_SECONDS } from "./scenes/timing";
import { colors, ease } from "./theme";

const SceneView: React.FC<{
  readonly scene: Scene;
  readonly context: SceneContext;
}> = ({ scene, context }) => {
  switch (scene.type) {
    case "hook":
      return <Hook scene={scene} context={context} />;
    case "story":
      return <Story scene={scene} context={context} />;
    case "stat":
      return <Stat scene={scene} context={context} />;
    case "list":
      return <List scene={scene} context={context} />;
    case "message":
      return <Message scene={scene} context={context} />;
    case "outro":
      return <Outro scene={scene} context={context} />;
  }
};

type Range = { readonly from: number; readonly to: number };

/** เพลงเบาลงเหลือ 30% ช่วงที่มีเสียงพากย์ และจางออกตอนจบ */
const Music: React.FC<{
  readonly src: string;
  readonly volume: number;
  readonly voiced: Range[];
}> = ({ src, volume, voiced }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clamp = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  const ramp = 0.4 * fps;
  const ducked = Math.max(
    0,
    ...voiced.map(({ from, to }) =>
      interpolate(
        frame,
        [from - ramp, from, to, to + ramp],
        [0, 1, 1, 0],
        clamp,
      ),
    ),
  );
  const fade = interpolate(
    frame,
    [0, 0.3 * fps, durationInFrames - 1.5 * fps, durationInFrames],
    [0, 1, 1, 0],
    clamp,
  );
  return (
    <Audio
      name="Music"
      loop
      src={resolveSrc(src)}
      volume={volume * fade * (1 - ducked * 0.7)}
    />
  );
};

export const Explainer: React.FC<ExplainerProps> = ({
  brand,
  scenes,
  music,
  musicVolume = 0.5,
  soundEffects,
  captionsFile,
}) => {
  use(fontsReady);
  const { fps } = useVideoConfig();
  const { items, overlap } = getTimeline(scenes, fps);
  const context = { brand, soundEffects, hasCaptions: Boolean(captionsFile) };

  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink }}>
      <TransitionSeries name="Scenes">
        {items.map(({ scene, durationInFrames }, i) => (
          <Fragment key={i}>
            {i > 0 ? (
              <TransitionSeries.Transition
                presentation={ripple()}
                timing={linearTiming({
                  durationInFrames: overlap,
                  easing: ease.inOut,
                })}
              />
            ) : null}
            <TransitionSeries.Sequence
              name={`${i + 1} ${scene.type}`}
              durationInFrames={durationInFrames}
            >
              <SceneView scene={scene} context={context} />
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>

      {captionsFile ? <Captions file={captionsFile} /> : null}

      {music ? (
        <Music
          src={music}
          volume={musicVolume}
          voiced={items
            .filter(({ scene }) => scene.voice)
            .map(({ from, durationInFrames }) => ({
              from,
              to: from + durationInFrames - overlap,
            }))}
        />
      ) : null}

      {items.map(({ scene, from }, i) => (
        <Fragment key={i}>
          {scene.voice ? (
            <Audio
              name={`Voice ${i + 1}`}
              from={from + Math.round(0.3 * fps)}
              src={resolveSrc(scene.voice)}
            />
          ) : null}
          {soundEffects && i > 0 ? (
            <Audio
              name={`Ripple ${i + 1}`}
              from={from}
              src={staticFile("audio/ripple.mp3")}
              volume={0.5}
            />
          ) : null}
          {soundEffects && scene.type === "stat" ? (
            <Audio
              name={`Land ${i + 1}`}
              from={from + Math.round((STAT_LAND_SECONDS - 0.1) * fps)}
              src={staticFile("audio/land.mp3")}
              volume={0.7}
            />
          ) : null}
        </Fragment>
      ))}
    </AbsoluteFill>
  );
};
