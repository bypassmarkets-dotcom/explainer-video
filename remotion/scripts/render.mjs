/**
 * ตรวจและเรนเดอร์คลิปจากไฟล์เนื้อหา
 *
 *   npm run check                                  ตรวจตัวหนังสือล้นทุกฉาก + ภาพนิ่งของทุกฉาก
 *   npm run render                                 ตรวจก่อน แล้วเรนเดอร์ 9:16 และ 16:9
 *   npm run render -- content/ep02.json            ใช้ไฟล์เนื้อหาอื่น
 *   npm run render -- content/ep02.json --only 9x16
 *
 * ถ้าเครื่องเปิดเบราว์เซอร์ของ Remotion ไม่ได้ ให้ตั้ง REMOTION_BROWSER เป็นพาธของ Chrome
 */
import { bundle } from "@remotion/bundler";
import {
  ensureBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const TARGET_LUFS = -14;
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { check: { type: "boolean" }, only: { type: "string" } },
});

const aspects = ["9x16", "16x9"].filter(
  (a) => !values.only || a === values.only,
);
if (aspects.length === 0) {
  throw new Error("--only ต้องเป็น 9x16 หรือ 16x9");
}
const contentFile = resolve(
  positionals[0] ?? join(root, "content/wangsammo.json"),
);
const inputProps = JSON.parse(readFileSync(contentFile, "utf8"));
const name = basename(contentFile, ".json");
const outDir = join(root, "out");
mkdirSync(join(outDir, "check"), { recursive: true });

const browserExecutable = process.env.REMOTION_BROWSER ?? null;
await ensureBrowser({ browserExecutable });

const ffmpeg = (args) =>
  spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], {
    encoding: "utf8",
  });

const measureLoudness = (file) => {
  const { stderr } = ffmpeg([
    "-i",
    file,
    "-vn",
    "-af",
    `loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=11:print_format=json`,
    "-f",
    "null",
    "-",
  ]);
  return JSON.parse(
    stderr.slice(stderr.lastIndexOf("{"), stderr.lastIndexOf("}") + 1),
  );
};

/** ปรับความดังเป็น -14 LUFS แบบสองรอบ โดยไม่เข้ารหัสภาพซ้ำ */
const normalizeLoudness = (file) => {
  if (ffmpeg(["-version"]).error) {
    console.warn("! ไม่พบ ffmpeg ในเครื่อง จึงข้ามการปรับความดัง -14 LUFS");
    return;
  }
  const before = measureLoudness(file);
  if (!Number.isFinite(Number(before.input_i))) {
    console.warn("! คลิปไม่มีเสียง จึงข้ามการปรับความดัง");
    return;
  }
  const temp = file.replace(/\.mp4$/, ".loud.mp4");
  const filter = [
    `loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=11`,
    `measured_I=${before.input_i}`,
    `measured_TP=${before.input_tp}`,
    `measured_LRA=${before.input_lra}`,
    `measured_thresh=${before.input_thresh}`,
    `offset=${before.target_offset}`,
    "linear=true",
  ].join(":");
  const result = ffmpeg([
    "-y",
    "-i",
    file,
    "-c:v",
    "copy",
    "-af",
    filter,
    "-ar",
    "48000",
    "-c:a",
    "aac",
    "-b:a",
    "256k",
    "-movflags",
    "+faststart",
    temp,
  ]);
  if (result.status !== 0) {
    rmSync(temp, { force: true });
    throw new Error(`ปรับความดังไม่สำเร็จ\n${result.stderr}`);
  }
  renameSync(temp, file);
  const after = measureLoudness(file);
  console.log(
    `  เสียง ${before.input_i} → ${after.input_i} LUFS, peak ${after.input_tp} dBTP`,
  );
};

const serveUrl = await bundle({
  entryPoint: join(root, "src/index.ts"),
  rootDir: root,
});
const problems = new Set();
const onBrowserLog = ({ text }) => {
  if (text.includes("WSM_OVERFLOW")) {
    problems.add(text);
  }
};

const compositions = [];
for (const aspect of aspects) {
  const composition = await selectComposition({
    serveUrl,
    id: `Explainer-${aspect}`,
    inputProps,
    browserExecutable,
  });
  compositions.push({ aspect, composition });

  // ภาพนิ่งของทุกฉาก ณ จังหวะที่ทุกอย่างเข้าครบแล้ว (ก่อนเริ่มเปลี่ยนฉาก)
  const overlap = Math.round(0.6 * composition.fps);
  let from = 0;
  for (const [i, scene] of composition.props.scenes.entries()) {
    const frames = Math.round(scene.seconds * composition.fps);
    await renderStill({
      composition,
      serveUrl,
      inputProps,
      browserExecutable,
      onBrowserLog: (log) => onBrowserLog({ text: `[${aspect}] ${log.text}` }),
      frame: from + frames - overlap - 1,
      imageFormat: "jpeg",
      output: join(
        outDir,
        "check",
        `${name}-${aspect}-${i + 1}-${scene.type}.jpg`,
      ),
      overwrite: true,
    });
    from += frames - overlap;
  }
}

if (problems.size > 0) {
  console.error(
    `✗ ตัวหนังสือล้นกรอบ ${problems.size} จุด ย่อข้อความในไฟล์เนื้อหาแล้วลองใหม่`,
  );
  for (const problem of problems) {
    console.error(`  ${problem}`);
  }
  process.exit(1);
}
console.log(
  `✓ ตรวจครบทุกฉาก (${aspects.join(", ")}) ไม่มีตัวหนังสือล้น ภาพอยู่ที่ out/check/`,
);

if (!values.check) {
  for (const { aspect, composition } of compositions) {
    const file = join(outDir, `${name}-${aspect}.mp4`);
    console.log(
      `เรนเดอร์ ${aspect} ${composition.durationInFrames / composition.fps} วินาที`,
    );
    await renderMedia({
      composition,
      serveUrl,
      inputProps,
      browserExecutable,
      codec: "h264",
      crf: 17,
      pixelFormat: "yuv420p",
      colorSpace: "bt709",
      outputLocation: file,
      overwrite: true,
    });
    normalizeLoudness(file);
    console.log(`✓ ${file}`);
  }
}
