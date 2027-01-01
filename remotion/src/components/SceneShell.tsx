import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { useLayout } from "../lib/layout";
import type { SceneContext } from "../schema";
import { fonts, tones, type ToneName } from "../theme";
import { RingMark } from "./Rings";

const GRAIN_TILE = 512;

/** ลายกระดาษอยู่นิ่ง เพราะเกรนที่ขยับทุกเฟรมทำให้ไฟล์ MP4 ใหญ่ขึ้นหลายเท่า */
const Grain: React.FC = () => {
  const { width, height } = useVideoConfig();
  const columns = Math.ceil(width / GRAIN_TILE);
  const rows = Math.ceil(height / GRAIN_TILE);
  return (
    <div
      style={{
        position: "absolute",
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, ${GRAIN_TILE}px)`,
        left: 0,
        top: 0,
        opacity: 0.05,
      }}
    >
      {Array.from({ length: columns * rows }, (_, i) => (
        <Img
          key={i}
          showInTimeline={false}
          src={staticFile("brand/grain.png")}
          style={{ width: GRAIN_TILE, height: GRAIN_TILE, display: "block" }}
        />
      ))}
    </div>
  );
};

const BrandTag: React.FC<{
  readonly brand: string;
  readonly color: string;
}> = ({ brand, color }) => {
  const { portrait, edge } = useLayout();
  return (
    <div
      style={{
        position: "absolute",
        left: edge.left,
        top: portrait ? 170 : 72,
        display: "flex",
        alignItems: "center",
        gap: 18,
        color,
        fontFamily: fonts.body,
        fontWeight: 700,
        fontSize: portrait ? 38 : 32,
      }}
    >
      <RingMark size={portrait ? 54 : 46} color={color} />
      {brand}
    </div>
  );
};

/** โครงร่วมของทุกฉาก: พื้นหลัง, กราฟิก, เนื้อหาในพื้นที่ปลอดภัย, ป้ายแบรนด์ และเกรน */
export const SceneShell: React.FC<{
  readonly name: string;
  readonly tone: ToneName;
  readonly context: SceneContext;
  readonly background?: React.ReactNode;
  /** จัดเนื้อหาชิดบน กลาง หรือล่างของพื้นที่ปลอดภัย */
  readonly anchor?: "start" | "center" | "end";
  readonly box?: {
    left?: number;
    top?: number;
    width?: number;
    height?: number;
  };
  readonly footer?: React.ReactNode;
  readonly showBrand?: boolean;
  readonly children: React.ReactNode;
}> = ({
  name,
  tone,
  context,
  background,
  anchor = "center",
  box,
  footer,
  showBrand = true,
  children,
}) => {
  const layout = useLayout(context.hasCaptions);
  const boxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const t = tones[tone];

  // สคริปต์ตรวจงาน (npm run check) จับข้อความนี้เพื่อหยุดก่อนเรนเดอร์คลิปที่ตัวหนังสือล้น
  useLayoutEffect(() => {
    const outer = boxRef.current;
    const inner = contentRef.current;
    if (
      outer &&
      inner &&
      (inner.offsetHeight > outer.clientHeight + 2 ||
        inner.scrollWidth > outer.clientWidth + 2)
    ) {
      console.error(
        `WSM_OVERFLOW ฉาก "${name}": เนื้อหา ${inner.scrollWidth}x${inner.offsetHeight} เกินกรอบ ${outer.clientWidth}x${outer.clientHeight}`,
      );
    }
  });

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, overflow: "hidden" }}>
      {background}
      <div
        ref={boxRef}
        style={{
          position: "absolute",
          left: box?.left ?? layout.safe.left,
          top: box?.top ?? layout.safe.top,
          width: box?.width ?? layout.contentWidth,
          height: box?.height ?? layout.contentHeight,
          display: "flex",
          flexDirection: "column",
          justifyContent: anchor === "center" ? "center" : `flex-${anchor}`,
        }}
      >
        <div ref={contentRef}>{children}</div>
      </div>
      {footer}
      {showBrand ? <BrandTag brand={context.brand} color={t.fg} /> : null}
      <Grain />
    </AbsoluteFill>
  );
};

export const SourceLine: React.FC<{
  readonly children?: string;
  readonly color: string;
  readonly hasCaptions: boolean;
}> = ({ children, color, hasCaptions }) => {
  const { portrait, safe } = useLayout(hasCaptions);
  if (!children) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: safe.left,
        right: safe.right,
        bottom: hasCaptions ? safe.bottom : safe.bottom - (portrait ? 20 : 30),
        fontFamily: fonts.body,
        fontWeight: 500,
        fontSize: portrait ? 30 : 26,
        color,
      }}
    >
      ที่มา: {children}
    </div>
  );
};
