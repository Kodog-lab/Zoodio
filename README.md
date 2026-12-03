# ZOODIO (Khao Kheow Open Zoo) – mobile web

Unpacked from the shared claude.ai artifact and extended with a real backend (Netlify Functions + Netlify Blobs).

## รันในเครื่อง

ต้องมี Node.js 20+ (ในเครื่องนี้ใช้ตัว portable ที่ `D:\ku innovation\tools\node\node.exe`)

```powershell
& "D:\ku innovation\tools\node\node.exe" dev/server.mjs     # หรือ npm run dev
# เปิด http://localhost:8888          แอปนักท่องเที่ยว
# เปิด http://localhost:8888/staff.html  หน้าพนักงาน (รหัส dev: dev-staff-token)
# เปิด http://localhost:8888/#driver     หน้าคนขับรถราง (รหัส dev: dev-driver-1)
```

```powershell
& "D:\ku innovation\tools\node\node.exe" --test --test-reporter=spec tests/api.test.mjs tests/tram-live.test.mjs   # หรือ npm test
```

`dev/server.mjs` รันโค้ด function ตัวจริง เก็บข้อมูลเป็นไฟล์ใน `.dev-data/` และเปิดโหมดทดสอบ: รหัส OTP ไม่ส่ง SMS แต่แสดงบนหน้าจอ
ค่าที่ใช้ในเครื่องเขียนทับได้ด้วยไฟล์ `.env.local` (KEY=VALUE ทีละบรรทัด)

เปิด `index.html` ตรง ๆ หรือเปิดด้วย `?demo=1` → แอปทำงานโหมดเดโมเหมือนเดิม (ข้อมูลจำลองทั้งหมด)

## โครงสร้าง

| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | แอปนักท่องเที่ยวทั้งแอป (x-dc component) — ตรวจเจอ `/api/live` เมื่อไหร่ จะสลับไปใช้ข้อมูลจริง |
| `staff.html` | หน้าพนักงาน: สแกน/ใช้คูปอง, ตั้งประกาศ, งดรอบโชว์, ความหนาแน่น, สถานะสัตว์, พิมพ์ป้าย QR, บันทึกการทำงาน |
| `privacy.html` | นโยบายความเป็นส่วนตัว (ร่าง PDPA — ต้องให้ฝ่ายกฎหมายตรวจและใส่ชื่อผู้ควบคุมข้อมูล/DPO) |
| `assets/js/zoodio-api.js` | ตัวเรียก API, เก็บ session, สร้าง QR (qrcode-generator) และสแกน QR (BarcodeDetector / jsQR) |
| `assets/js/tram-live.js` | เครื่องคำนวณรถราง: ตำแหน่งบนเส้นทาง ป้ายถัดไป เวลาถึง |
| `netlify/functions/api.mjs` | `/api/*` ทั้งหมด (ยกเว้นรถราง) |
| `netlify/functions/tram.mjs` | `/api/tram` |
| `netlify/lib/*.mjs` | โค้ดฝั่ง server: auth, member, staff, live, story, store, crypto, ratelimit, sms |
| `tests/` | เทส 32 ข้อ (API 24 + รถราง 8) |
| `dev/server.mjs` | เซิร์ฟเวอร์สำหรับพัฒนาในเครื่อง |

## ระบบที่มี

**เข้าสู่ระบบ** — เบอร์โทร + OTP ทาง SMS, LINE, Google · ต้องติ๊กยินยอม PDPA ก่อนทุกช่องทาง · session เป็น token ลงลายเซ็น HMAC อายุ 90 วัน เก็บใน localStorage
จำกัดการขอ OTP: 1 ครั้ง/นาที และ 5 ครั้ง/ชม. ต่อเบอร์, 20 ครั้ง/ชม. ต่อ IP · ใส่รหัสผิดได้ 5 ครั้ง

**เช็คอิน** — ป้ายหน้าคอกเป็น QR ลิงก์ `https://<โดเมน>/#c=ZD1.<placeId>.<ลายเซ็น>` (ปลอมไม่ได้)
นักท่องเที่ยวสแกนด้วยกล้องมือถือ หรือกล้องในแอป หรือพิมพ์รหัส → ครบ 3 จุด/วัน = 1 แต้ม (สูงสุด 1 แต้ม/วัน) · มาวันใหม่ = นับเป็นการมาอีก 1 ครั้ง
ถ้าผู้ใช้เปิด "ใช้ตำแหน่งของฉัน" ระบบตรวจว่าอยู่ห่างป้ายไม่เกิน 300 ม. · ตั้ง `CHECKIN_REQUIRE_GPS=1` เพื่อบังคับ

**คูปอง** — แลกแต้มได้รหัส `ZC-XXXX-XXXX` + QR อายุ 30 วัน · ส่วนลดค่าเข้าต้องมาครบ 3 ครั้ง · ส่วนลดศูนย์อาหาร 1 สิทธิ์/วัน
พนักงานสแกน QR คูปองหรือ QR สมาชิกในหน้า staff แล้วกด "ใช้คูปองนี้" (ใช้ซ้ำไม่ได้ ทุกครั้งมีบันทึก)

**ข้อมูลสด** — พนักงานตั้งประกาศหน้าแรก (เฉพาะวันนี้), งดรอบโชว์ + หมายเหตุ, ความหนาแน่น (ใช้ได้ 60 นาที), สถานะสัตว์ (12 ชม.)
จุดที่ไม่มีค่าจากพนักงาน: ใช้จำนวนเช็คอิน 30 นาทีล่าสุดประมาณความหนาแน่น ถ้าไม่มีเลยใช้ค่าประมาณตามช่วงเวลาเหมือนเดิม

**สัตว์เล่าเรื่อง (AI)** — ไม่ได้อยู่ใน Claude → เรียก `/api/story` ซึ่งเรียก Claude API (`claude-opus-5-5`) ฝั่ง server
prompt สร้างที่ server ทั้งหมด (client ส่งได้แค่ชื่อสัตว์ ภาษา ข้อความ) · จำกัด 40 ครั้ง/ชม./IP และ `STORY_DAILY_LIMIT` ครั้ง/วัน · ไม่มีกุญแจ → แจ้งว่า AI ยังไม่เปิดใช้

**บัญชี** — ตั้งค่า → บัญชีของฉัน: ออกจากระบบ / ลบบัญชีและข้อมูลทั้งหมด (ลบจริงทันที)

**รถราง** — ดูหัวข้อด้านล่าง

## ตั้งค่าบน Netlify (Environment variables)

| ตัวแปร | จำเป็น | ค่า |
|---|---|---|
| `SESSION_SECRET` | ✔ | สุ่มยาว ≥ 32 ตัว (ลงลายเซ็น session / OTP) |
| `QR_SECRET` | แนะนำ | สุ่มยาว ≥ 32 ตัว (ลงลายเซ็น QR ป้ายและ QR สมาชิก; ไม่ตั้งจะใช้ `SESSION_SECRET`) — เปลี่ยนแล้วป้ายที่พิมพ์ไว้ใช้ไม่ได้ |
| `STAFF_TOKENS` | ✔ | `ชื่อ:รหัสสุ่มยาว,ชื่อ2:รหัส2` หนึ่งรหัสต่อพนักงาน/จุด |
| `TRAM_DRIVER_TOKENS` | ✔ | `TRAM-1:รหัสสุ่มยาว,TRAM-2:...` |
| `SMS_PROVIDER` | ✔ | `twilio` หรือ `webhook` (`log` = ไม่ส่งจริง ใช้ทดสอบเท่านั้น) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | ถ้าใช้ twilio | |
| `SMS_WEBHOOK_URL`, `SMS_WEBHOOK_TOKEN` | ถ้าใช้ webhook | ผู้ให้บริการ SMS ไทยที่รับ JSON `{to, text}` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | ถ้าเปิด Google | redirect URI: `https://<โดเมน>/api/auth/oauth/google/callback` |
| `LINE_CHANNEL_ID`, `LINE_CHANNEL_SECRET` | ถ้าเปิด LINE | callback URL: `https://<โดเมน>/api/auth/oauth/line/callback` · channel ต้องเป็น Published |
| `LINE_BOT_PROMPT` | – | ชวนเพิ่มเพื่อน LINE OA ตอนล็อกอิน: `normal` (ค่าเริ่มต้น: ช่องติ๊กในหน้ายินยอม) · `aggressive` (หน้าชวนเพิ่มเพื่อนหลังยินยอม) · `off` — ต้องผูก OA กับ LINE Login channel ก่อน (Linked LINE Official Account) |
| `ANTHROPIC_API_KEY` | ถ้าเปิด AI | |
| `STORY_DAILY_LIMIT` | – | ค่าเริ่มต้น 2000 |
| `CHECKIN_REQUIRE_GPS` | – | `1` = บังคับส่งตำแหน่งตอนเช็คอิน |
| `SITE_URL` | – | โดเมนจริง (ใช้สร้างลิงก์ป้าย QR ถ้าไม่ตั้งใช้ URL ของ Netlify) |

ห้ามตั้ง `ZOODIO_DEV` หรือ `OTP_DEV_ECHO` บน production (จะเปิดรหัส OTP ให้เห็นบนหน้าจอ)

### Deploy
1. Deploy ผ่าน Git หรือ Netlify CLI (`netlify deploy --prod`) — การลากไฟล์วาง (Netlify Drop) จะไม่มี function
2. ตั้ง env ตามตารางด้านบน · Netlify ติดตั้ง `@netlify/blobs` และ `@anthropic-ai/sdk` จาก `package.json` ให้เอง (ควร `npm install` แล้ว commit `package-lock.json` เพื่อล็อกเวอร์ชัน)
3. เข้า `https://<โดเมน>/staff.html` → แท็บ "ป้าย QR" → พิมพ์ติดหน้าคอก

### ยังต้องทำก่อนใช้จริง
- ให้ฝ่ายกฎหมายตรวจ `privacy.html` และใส่ชื่อผู้ควบคุมข้อมูล + ช่องทางติดต่อ DPO
- ทดสอบกล้องสแกนบนมือถือจริง (iOS Safari / Android Chrome / LINE in-app browser)
- ทดสอบ LINE / Google login กับ credentials จริง และ SMS กับผู้ให้บริการจริง
- ออกจากระบบเป็นการลบ token ในเครื่องเท่านั้น (token ยังใช้ได้ถึงหมดอายุ) — ถ้าต้องการเพิกถอนทันทีให้เพิ่มรายการ token ที่ถูกยกเลิก
- เส้นทางรถรางจริง (`ROUTE_PATH`) — ดูด้านล่าง

## ระบบรถราง (ตำแหน่งจริง)

```
มือถือคนขับ (/#driver) --POST GPS ทุก 5 วิ--> /api/tram (Netlify Function + Netlify Blobs)
หน้าติดตามรถราง          <--GET ทุก 5 วิ------ /api/tram
  └ คำนวณป้ายถัดไป + เวลาถึงในเครื่องผู้ใช้ (assets/js/tram-live.js)
```

สถานะที่หน้าติดตามรถรางแสดง:
- **ตำแหน่งจริง** – มีรถส่ง GPS อยู่ (รองรับหลายคัน แต่ละป้ายแสดงคันที่ถึงเร็วสุด)
- **ยังไม่มีรถส่งตำแหน่ง** – API ทำงาน แต่ไม่มีรถส่งข้อมูลในช่วง 2 นาทีล่าสุด
- **รถรางปิดให้บริการ** – นอกเวลา 08.00–16.30 น.
- **เชื่อมต่อไม่ได้** – เคยดึงได้แล้วเน็ตหลุด (ใช้ข้อมูลล่าสุดต่อ)
- **โหมดเดโม** – ไม่มี API หรือเปิดด้วย `?demo=1` → รถจำลอง 2 คัน

มือถือในรถเปิด `https://<โดเมน>/#driver` → ใส่รหัส → "เริ่มกะ" แล้วเปิดค้างไว้ (เสียบชาร์จ)

### ปรับให้แม่นขึ้น (ใน `assets/js/tram-live.js`)
- `ROUTE_PATH` – ตอนนี้ใช้เส้นตรงระหว่างป้าย ให้ขับ 1 รอบแล้วเก็บพิกัดจริงมาใส่ เวลาถึงจะแม่นขึ้นมาก
- `avgSpeedMps` (12 กม./ชม.) และ `dwellSec` (จอด 60 วิ/ป้าย) – ปรับตามที่วิ่งจริง
- ถ้าย้ายพิกัดป้าย (`TRAM` ใน index.html) ไปไกลจากเดิม ให้ปรับ `ZOO_BOUNDS` ใน `netlify/functions/tram.mjs` ด้วย
