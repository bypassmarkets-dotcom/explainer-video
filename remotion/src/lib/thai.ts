export type Token = {
  readonly text: string;
  readonly space: boolean;
  readonly highlight: boolean;
};

/** ชื่อเฉพาะที่ห้ามตัดขึ้นบรรทัดใหม่กลางคำ เพิ่มชื่อหมู่บ้าน/ตำบลได้ที่นี่ */
const KEEP_TOGETHER = [
  "วังสามหมอ",
  "บ้านเรา",
  "อุดรธานี",
  "กาฬสินธุ์",
  "สกลนคร",
  "กิ่งอำเภอ",
  "ตารางกิโลเมตร",
  "ศรีธาตุ",
  "ผาสุก",
];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const splitKeeping = (text: string, terms: string[]) =>
  text
    .split(new RegExp(`(${terms.map(escapeRegExp).join("|")})`))
    .filter(Boolean);

const segmenter = new Intl.Segmenter("th", { granularity: "word" });

/** เครื่องหมายที่ต้องติดกับคำก่อนหน้า เช่น ๆ ฯ , . ? ! ) */
const STICKS_TO_PREVIOUS = /^[\p{Pe}\p{Pf}\p{M}ๆฯ.,!?:;%”’]+$/u;
const STICKS_TO_NEXT = /[\p{Ps}\p{Pi}“‘]$/u;

const segmentLine = (line: string, highlight?: string): Token[] => {
  const tokens: Token[] = [];
  const push = (text: string, marked: boolean) => {
    const last = tokens[tokens.length - 1];
    if (
      last &&
      !last.space &&
      (STICKS_TO_PREVIOUS.test(text) || STICKS_TO_NEXT.test(last.text))
    ) {
      tokens[tokens.length - 1] = { ...last, text: last.text + text };
      return;
    }
    tokens.push({ text, space: /^\s+$/.test(text), highlight: marked });
  };

  for (const part of highlight ? splitKeeping(line, [highlight]) : [line]) {
    const marked = part === highlight;
    for (const chunk of splitKeeping(part, KEEP_TOGETHER)) {
      if (KEEP_TOGETHER.includes(chunk)) {
        push(chunk, marked);
        continue;
      }
      for (const { segment } of segmenter.segment(chunk)) {
        push(segment, marked);
      }
    }
  }
  return tokens;
};

/** รวมคำที่เขียนติดกันเป็นวลี (คั่นด้วยเว้นวรรค) เพื่อให้พาดหัวขึ้นบรรทัดใหม่ตามจังหวะอ่าน */
export const toPhrases = (line: Token[]): Token[][] => {
  const phrases: Token[][] = [[]];
  for (const token of line) {
    if (token.space) {
      phrases.push([]);
    } else {
      phrases[phrases.length - 1].push(token);
    }
  }
  return phrases.filter((phrase) => phrase.length > 0);
};

/** แบ่งข้อความเป็นบรรทัด (ตาม \n) แล้วแบ่งเป็นคำ */
export const tokenize = (text: string, highlight?: string): Token[][] =>
  text.split("\n").map((line) => segmentLine(line.trim(), highlight));
