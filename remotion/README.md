# เทมเพลต Remotion "ที่นี่ วังสามหมอ"

เทมเพลตคลิปเล่าเรื่องที่แก้เนื้อหาจากไฟล์ JSON ไฟล์เดียว แล้วได้ทั้ง 9:16 (TikTok, Reels, Shorts) และ 16:9 (YouTube)
เป็นโปรเจกต์ย่อยที่มี `package.json` ของตัวเอง ไม่กระทบเอนจิน Explainer Video เดิมใน repo นี้

## เริ่มใช้

ต้องมี Node.js 22 และ ffmpeg (ใช้ปรับความดังเสียง ถ้าไม่มีก็เรนเดอร์ได้แต่จะข้ามขั้นนี้)

```bash
cd remotion
npm install
npm run dev        # เปิด Remotion Studio ดูตัวอย่าง เมื่อบันทึก JSON ภาพจะอัปเดตเอง
npm run check      # ตรวจตัวหนังสือล้น และบันทึกภาพนิ่งทุกฉากที่ out/check/
npm run render     # ตรวจ แล้วเรนเดอร์ MP4 ทั้งสองขนาดที่ out/
```

## ทำคลิปใหม่

1. คัดลอก `content/wangsammo.json` เป็นไฟล์ใหม่ เช่น `content/ep02.json`
2. แก้ข้อความ วางรูป/วิดีโอใน `public/media/` และเสียงพากย์ใน `public/voice/`
3. ดูตัวอย่าง: `npx remotion studio --props=content/ep02.json`
4. เรนเดอร์: `npm run render -- content/ep02.json` (ขนาดเดียว: เพิ่ม `--only 9x16`)

แก้เนื้อหาในไฟล์ JSON เท่านั้น (แผง Props ใน Studio มีไว้ดูค่า แก้ไม่ได้)

## ฉากที่มี

| `type` | ใช้เมื่อ | ช่องหลัก |
| --- | --- | --- |
| `hook` | เปิดคลิป | `headline`, `kicker`, `highlight`, `media` |
| `stat` | ตัวเลขเดียวที่อยากให้จำ | `label`, `value`, `decimals`, `unit`, `note`, `source` |
| `story` | เล่าเรื่องพร้อมรูปหรือวิดีโอ | `title`, `body`, `highlight`, `media` |
| `list` | รายการหรือลำดับเวลา 2 ถึง 4 ข้อ | `title`, `items[].lead`, `items[].text`, `source` |
| `message` | ประโยคสรุปหรือคำพูด | `text`, `highlight`, `attribution` |
| `outro` | ปิดคลิป | `headline`, `cta` |

ทุกฉากมี `seconds` (ความยาวขั้นต่ำ), `voice` (ไฟล์เสียงพากย์) และ `tone` (`crail`, `pampas`, `ink`) เรียงหรือใช้ซ้ำได้ตามต้องการ
รายละเอียดครบทุกช่องอยู่ใน `src/schema.ts` และถ้ากรอกผิด ระบบจะหยุดพร้อมบอกช่องที่ผิด

- **เสียงพากย์**: ฉากยืดตามความยาวเสียงเอง และเพลงเบาลงช่วงที่มีเสียงพูด
- **ซับไตเติล**: ใส่ `"captionsFile": "ep02.srt"` (ไฟล์ใน `public/`) ทุกฉากจะเว้นที่ให้ซับเอง
- **ตัดคำไทย**: พาดหัวขึ้นบรรทัดที่เว้นวรรคก่อน เพิ่มชื่อเฉพาะที่ห้ามตัดกลางคำได้ที่ `src/lib/thai.ts` หรือบังคับขึ้นบรรทัดด้วย `\n`
- **แหล่งที่มา**: ฉาก `stat` และ `list` มีช่อง `source` ควรใส่ทุกครั้งที่มีตัวเลขหรือปี

## ดีไซน์

สี ฟอนต์ และจังหวะอยู่ใน `src/theme.ts` สี Crail, Cloudy, Pampas และ White คือสีแบรนด์เดิม ส่วน Ink เป็นสีเข้มที่เพิ่มเพื่อให้อ่านชัด
ฟอนต์ Noto Serif Thai และ Anuphan อยู่ใน `public/fonts/` (สัญญาอนุญาต OFL)

เพลงและเสียงประกอบสังเคราะห์จากโค้ดใน `scripts/make_audio.py` ทั้งหมด เปลี่ยนเพลงได้ที่ช่อง `music`

## หมายเหตุ

- Remotion ใช้ฟรีสำหรับบุคคลและทีมไม่เกิน 3 คน บริษัทที่ใหญ่กว่านั้นต้องซื้อสัญญาอนุญาต: https://www.remotion.dev/docs/license
- เครื่องที่ดาวน์โหลดเบราว์เซอร์ของ Remotion ไม่ได้ ให้ตั้งตัวแปร `REMOTION_BROWSER` เป็นพาธของ Chrome Headless Shell
