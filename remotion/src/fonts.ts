import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const load = (family: string, file: string, weight: string) =>
  loadFont({ family, url: staticFile(`fonts/${file}`), weight });

/** ฟอนต์อยู่ในเครื่องทั้งหมด (สัญญาอนุญาต OFL) จึงเรนเดอร์ได้โดยไม่ต้องต่ออินเทอร์เน็ต */
export const fontsReady = Promise.all([
  load("WSM Display", "noto-serif-thai-thai-800-normal.woff2", "800"),
  load("WSM Display Latin", "noto-serif-thai-latin-800-normal.woff2", "800"),
  load("WSM Body", "anuphan-thai-500-normal.woff2", "500"),
  load("WSM Body Latin", "anuphan-latin-500-normal.woff2", "500"),
  load("WSM Body", "anuphan-thai-700-normal.woff2", "700"),
  load("WSM Body Latin", "anuphan-latin-700-normal.woff2", "700"),
]);
