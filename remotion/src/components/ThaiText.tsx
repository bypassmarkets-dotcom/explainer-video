import { Fragment } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fitText } from "../lib/fit-text";
import { tokenize, toPhrases, type Token } from "../lib/thai";
import { fonts } from "../theme";

const Word: React.FC<{
  readonly token: Token;
  readonly start: number;
  readonly highlightColor: string;
}> = ({ token, start, highlightColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const range = [start, start + 0.5 * fps];
  const options = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  } as const;
  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "pre",
        color: token.highlight ? highlightColor : undefined,
        opacity: interpolate(frame, range, [0, 1], options),
        translate: interpolate(
          frame,
          range,
          ["0px 0.35em", "0px 0em"],
          options,
        ),
      }}
    >
      {token.text}
    </span>
  );
};

/** ข้อความไทยที่ตัดบรรทัดระหว่างคำเท่านั้น ย่อขนาดเองให้พอดีกรอบ และเผยทีละคำ */
export const ThaiText: React.FC<{
  readonly children: string;
  readonly highlight?: string;
  readonly highlightColor?: string;
  readonly variant: "display" | "body";
  readonly weight?: 500 | 700;
  readonly color: string;
  readonly maxWidth: number;
  readonly maxHeight: number;
  readonly max: number;
  readonly min: number;
  /** วินาทีที่เริ่มปรากฏ */
  readonly delay?: number;
  /** วินาทีระหว่างคำ */
  readonly stagger?: number;
  readonly align?: "left" | "center";
  /** กรอบหดตามความยาวข้อความ แทนที่จะกว้างเต็ม maxWidth */
  readonly shrink?: boolean;
}> = ({
  children,
  highlight,
  highlightColor = "currentColor",
  variant,
  weight = 500,
  color,
  maxWidth,
  maxHeight,
  max,
  min,
  delay = 0,
  stagger = 0.05,
  align = "left",
  shrink = false,
}) => {
  const { fps } = useVideoConfig();
  const fontFamily = fonts[variant];
  const fontWeight = variant === "display" ? 800 : weight;
  // สระและวรรณยุกต์ไทยซ้อนสองชั้น ระยะบรรทัดจึงต้องมากกว่าภาษาอังกฤษ
  const lineHeight = variant === "display" ? 1.38 : 1.5;
  const lines = tokenize(children, highlight);
  const fontSize = fitText({
    lines,
    fontFamily,
    fontWeight,
    lineHeight,
    maxWidth,
    maxHeight,
    max,
    min,
    byPhrase: variant === "display",
  });
  let index = 0;

  return (
    <div
      style={{
        fontFamily,
        fontWeight,
        fontSize,
        lineHeight,
        color,
        width: shrink ? "max-content" : maxWidth,
        maxWidth,
        textAlign: align,
        textWrap: "balance",
      }}
    >
      {lines.map((line, row) => (
        <div key={row}>
          {toPhrases(line).map((phrase, p) => (
            <Fragment key={p}>
              {p > 0 ? " " : null}
              <span
                style={
                  variant === "display"
                    ? { display: "inline-block", maxWidth: "100%" }
                    : undefined
                }
              >
                {phrase.map((token, i) => (
                  <Word
                    key={i}
                    token={token}
                    start={(delay + index++ * stagger) * fps}
                    highlightColor={highlightColor}
                  />
                ))}
              </span>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};
