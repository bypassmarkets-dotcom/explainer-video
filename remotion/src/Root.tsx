import { Composition } from "remotion";
import rawContent from "../content/wangsammo.json";
import { calculateExplainerMetadata } from "./calculate-metadata";
import { Explainer } from "./Explainer";
import { explainerSchema } from "./schema";

// ทั้งสองขนาดใช้เนื้อหาไฟล์เดียวกัน แก้ที่ JSON ที่เดียวแล้วเปลี่ยนทั้งคู่
const content = explainerSchema.parse(rawContent);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Explainer-9x16"
      component={Explainer}
      schema={explainerSchema}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={900}
      calculateMetadata={calculateExplainerMetadata}
      defaultProps={content}
    />
    <Composition
      id="Explainer-16x9"
      component={Explainer}
      schema={explainerSchema}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={900}
      calculateMetadata={calculateExplainerMetadata}
      defaultProps={content}
    />
  </>
);
