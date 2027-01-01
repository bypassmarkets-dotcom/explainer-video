import type { Scene } from "../schema";
import { TRANSITION_SECONDS } from "../theme";

/** เวลาเริ่มและความยาวของทุกฉาก (เฟรม) โดยหักช่วงที่ฉากซ้อนกันตอนเปลี่ยนฉากแล้ว */
export const getTimeline = (scenes: Scene[], fps: number) => {
  const overlap = Math.round(TRANSITION_SECONDS * fps);
  const durations = scenes.map((scene) => Math.round(scene.seconds * fps));
  const startOf = (index: number) =>
    durations.slice(0, index).reduce((sum, d) => sum + d - overlap, 0);
  const items = scenes.map((scene, i) => ({
    scene,
    from: startOf(i),
    durationInFrames: durations[i],
  }));
  return { items, overlap, total: startOf(scenes.length) + overlap };
};
