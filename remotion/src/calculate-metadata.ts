import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import type { CalculateMetadataFunction } from "remotion";
import { resolveSrc } from "./lib/src";
import { getTimeline } from "./lib/timeline";
import { explainerSchema, type ExplainerProps } from "./schema";

/** เผื่อเสียงเริ่มช้า 0.3 วิ + ช่วงเปลี่ยนฉาก 0.6 วิ + เว้นหายใจ 0.2 วิ */
const VOICE_TAIL_SECONDS = 1.1;

const getAudioSeconds = async (src: string) => {
  const input = new Input({
    formats: ALL_FORMATS,
    source: new UrlSource(new URL(resolveSrc(src), window.location.href).href),
  });
  try {
    return await input.computeDuration();
  } catch (error) {
    throw new Error(`อ่านไฟล์เสียงพากย์ไม่ได้: ${src} (${String(error)})`);
  } finally {
    input.dispose();
  }
};

export const calculateExplainerMetadata: CalculateMetadataFunction<
  ExplainerProps
> = async ({ props }) => {
  const parsed = explainerSchema.safeParse(props);
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `- ${issue.path.join(".")}: ${issue.message}`,
    );
    throw new Error(`ไฟล์เนื้อหาไม่ถูกต้อง\n${problems.join("\n")}`);
  }

  const scenes = await Promise.all(
    parsed.data.scenes.map(async (scene) =>
      scene.voice
        ? {
            ...scene,
            seconds: Math.max(
              scene.seconds,
              (await getAudioSeconds(scene.voice)) + VOICE_TAIL_SECONDS,
            ),
          }
        : scene,
    ),
  );

  return {
    durationInFrames: getTimeline(scenes, 30).total,
    props: { ...parsed.data, scenes },
  };
};
