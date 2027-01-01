import { useVideoConfig } from "remotion";

/**
 * พื้นที่ปลอดภัย: แนวตั้งเว้นขอบล่างและขวาไว้ให้ปุ่ม/แคปชันของ TikTok, Reels, Shorts
 * ซับไตเติลอยู่เหนือขอบล่างของพื้นที่ปลอดภัย และฉากจะเว้นที่ให้เองเมื่อมีซับ
 */
export const useLayout = (hasCaptions = false) => {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const edge = portrait
    ? { top: 300, right: 130, bottom: 400, left: 84 }
    : { top: 190, right: 120, bottom: 90, left: 120 };
  const captionHeight = portrait ? 190 : 150;
  const safe = {
    ...edge,
    bottom: edge.bottom + (hasCaptions ? captionHeight : 0),
  };
  return {
    width,
    height,
    portrait,
    edge,
    safe,
    contentWidth: width - safe.left - safe.right,
    contentHeight: height - safe.top - safe.bottom,
  };
};
