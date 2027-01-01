import { Easing } from "remotion";

/**
 * Design tokens ของแบรนด์ "ที่นี่ วังสามหมอ"
 * crail / cloudy / pampas / white คือสีแบรนด์เดิม ส่วน ink เป็นสีเข้มที่เพิ่มเพื่อให้ตัวอักษรอ่านชัด
 */
export const colors = {
  crail: "#C15F3C",
  cloudy: "#B1ADA1",
  pampas: "#F4F3EE",
  white: "#FFFFFF",
  ink: "#2A1A12",
} as const;

export const fonts = {
  display: "'WSM Display Latin', 'WSM Display', serif",
  body: "'WSM Body Latin', 'WSM Body', sans-serif",
} as const;

export const tones = {
  crail: {
    bg: colors.crail,
    fg: colors.white,
    muted: "#FBE6DC",
    accent: colors.ink,
    ring: colors.pampas,
  },
  pampas: {
    bg: colors.pampas,
    fg: colors.ink,
    muted: "#6A5D53",
    accent: colors.crail,
    ring: colors.crail,
  },
  ink: {
    bg: colors.ink,
    fg: colors.pampas,
    muted: colors.cloudy,
    accent: "#E88A66",
    ring: colors.crail,
  },
} as const;

export type ToneName = keyof typeof tones;

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
} as const;

/** ความยาวทรานซิชันระหว่างฉาก (วินาที) ฉากที่ติดกันจะซ้อนกันเท่านี้ */
export const TRANSITION_SECONDS = 0.6;
