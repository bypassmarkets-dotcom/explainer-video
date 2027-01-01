import { z } from "zod";

const text = z.string().min(1);
const optionalText = z.string().optional();

const base = {
  /** ความยาวขั้นต่ำ ถ้ามี voice ที่ยาวกว่า ฉากจะยืดตามเสียงเอง */
  seconds: z.number().min(1.5).max(60),
  /** ไฟล์เสียงพากย์ของฉาก เช่น voice/01.mp3 */
  voice: optionalText,
  tone: z.enum(["crail", "pampas", "ink"]).optional(),
};

const media = {
  /** รูปหรือวิดีโอใน public/ หรือ URL */
  media: optionalText,
  /** จุดโฟกัสของภาพ เช่น "center", "50% 20%" */
  mediaPosition: optionalText,
};

export const sceneSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("hook"),
    ...base,
    ...media,
    kicker: optionalText,
    headline: text,
    highlight: optionalText,
  }),
  z.object({
    type: z.literal("story"),
    ...base,
    ...media,
    title: text,
    highlight: optionalText,
    body: optionalText,
  }),
  z.object({
    type: z.literal("stat"),
    ...base,
    label: text,
    value: z.number(),
    decimals: z.number().int().min(0).max(3).optional(),
    unit: optionalText,
    note: optionalText,
    source: optionalText,
  }),
  z.object({
    type: z.literal("list"),
    ...base,
    title: text,
    items: z
      .array(z.object({ lead: text, text: text }))
      .min(2)
      .max(4),
    source: optionalText,
  }),
  z.object({
    type: z.literal("message"),
    ...base,
    text: text,
    highlight: optionalText,
    attribution: optionalText,
  }),
  z.object({
    type: z.literal("outro"),
    ...base,
    headline: text,
    cta: optionalText,
  }),
]);

export const explainerSchema = z.object({
  brand: text,
  scenes: z.array(sceneSchema).min(1),
  /** ไฟล์เพลงใน public/ เว้นว่างเพื่อไม่ใช้เพลง */
  music: optionalText,
  musicVolume: z.number().min(0).max(1).optional(),
  soundEffects: z.boolean(),
  /** ไฟล์ .srt ใน public/ เวลานับจากต้นคลิป */
  captionsFile: optionalText,
});

export type ExplainerProps = z.infer<typeof explainerSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type SceneOf<T extends Scene["type"]> = Extract<Scene, { type: T }>;

export type SceneContext = {
  readonly brand: string;
  readonly hasCaptions: boolean;
  readonly soundEffects: boolean;
};
