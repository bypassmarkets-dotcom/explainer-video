import { staticFile } from "remotion";

/** รับได้ทั้ง URL และพาธในโฟลเดอร์ public/ */
export const resolveSrc = (src: string) =>
  /^(https?:|data:|blob:)/.test(src) ? src : staticFile(src);

export const isVideo = (src: string) =>
  /\.(mp4|webm|mov|mkv|m4v)(\?|$)/i.test(src);
