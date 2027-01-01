import { parseSrt, type Caption } from "@remotion/captions";
import { useEffect, useState } from "react";
import { useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { useLayout } from "../lib/layout";
import { resolveSrc } from "../lib/src";
import { colors } from "../theme";
import { ThaiText } from "./ThaiText";

export const Captions: React.FC<{ readonly file: string }> = ({ file }) => {
  const [captions, setCaptions] = useState<Caption[]>([]);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`โหลดซับ ${file}`));
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, edge, width } = useLayout();

  useEffect(() => {
    fetch(resolveSrc(file))
      .then((response) => {
        if (!response.ok) {
          throw new Error(`โหลดซับไม่ได้: ${file} (${response.status})`);
        }
        return response.text();
      })
      .then((input) => {
        setCaptions(parseSrt({ input }).captions);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [file, handle, continueRender, cancelRender]);

  const ms = (frame / fps) * 1000;
  const current = captions.find((c) => c.startMs <= ms && ms < c.endMs);
  if (!current) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: edge.left,
        right: edge.right,
        bottom: edge.bottom,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: colors.ink,
          borderRadius: 18,
          padding: portrait ? "10px 28px" : "8px 32px",
        }}
      >
        <ThaiText
          variant="body"
          weight={700}
          color={colors.white}
          align="center"
          shrink
          maxWidth={(portrait ? width - edge.left - edge.right : 1060) - 64}
          maxHeight={portrait ? 145 : 112}
          max={portrait ? 48 : 42}
          min={30}
          delay={-1}
          stagger={0}
        >
          {current.text.trim()}
        </ThaiText>
      </div>
    </div>
  );
};
