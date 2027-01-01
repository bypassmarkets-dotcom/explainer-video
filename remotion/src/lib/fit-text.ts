import { toPhrases, type Token } from "./thai";

let context: CanvasRenderingContext2D | null = null;

const measure = (text: string, font: string) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D ใช้งานไม่ได้ในเบราว์เซอร์นี้");
  }
  context.font = font;
  return context.measureText(text).width;
};

type FitInput = {
  readonly lines: Token[][];
  readonly fontFamily: string;
  readonly fontWeight: number;
  readonly lineHeight: number;
  readonly maxWidth: number;
  readonly maxHeight: number;
  readonly max: number;
  readonly min: number;
  /** true = ขึ้นบรรทัดใหม่ที่เว้นวรรคก่อน (พาดหัว), false = ขึ้นได้ทุกคำ (เนื้อความ) */
  readonly byPhrase: boolean;
};

/** หาขนาดตัวอักษรใหญ่สุดที่ข้อความยังอยู่ในกรอบ โดยตัดบรรทัดเฉพาะระหว่างคำ */
export const fitText = ({
  lines,
  fontFamily,
  fontWeight,
  lineHeight,
  maxWidth,
  maxHeight,
  max,
  min,
  byPhrase,
}: FitInput): number => {
  const REFERENCE = 100;
  const font = `${fontWeight} ${REFERENCE}px ${fontFamily}`;
  const em = (text: string) => measure(text, font) / REFERENCE;
  const space = em(" ");
  const measured = lines.map((line) =>
    (byPhrase
      ? toPhrases(line)
      : toPhrases(line).flatMap((phrase) =>
          phrase.map((token, i) => ({ token, last: i === phrase.length - 1 })),
        )
    ).map((entry) =>
      Array.isArray(entry)
        ? { words: entry.map((t) => em(t.text)), gap: space }
        : { words: [em(entry.token.text)], gap: entry.last ? space : 0 },
    ),
  );

  const countRows = (limit: number) => {
    let rows = 0;
    for (const line of measured) {
      rows += 1;
      let x = 0;
      for (const { words, gap } of line) {
        const total = words.reduce((sum, w) => sum + w, 0);
        if (x > 0 && x + total > limit) {
          rows += 1;
          x = 0;
        }
        if (total <= limit) {
          x += total + gap;
          continue;
        }
        // วลียาวกว่าหนึ่งบรรทัด จึงต้องขึ้นบรรทัดใหม่ภายในวลี
        for (const word of words) {
          if (word > limit) {
            return Infinity;
          }
          if (x + word > limit) {
            rows += 1;
            x = 0;
          }
          x += word;
        }
        x = limit;
      }
    }
    return rows;
  };

  for (let size = max; size > min; size -= 2) {
    // เผื่อ 2% สำหรับการปัดเศษตำแหน่งตัวอักษร
    const rows = countRows((maxWidth * 0.98) / size);
    if (rows * size * lineHeight <= maxHeight) {
      return size;
    }
  }
  return min;
};
