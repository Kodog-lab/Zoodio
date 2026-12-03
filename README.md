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
& "D:\ku innovation\tools\node\node.exe" --test --test-reporter=spec tests/api.test.mjs tests/tram-live.test.mjs tests/build.test.mjs   # หรือ npm test
```

`dev/server.mjs` รันโค้ด function ตัวจริง เก็บข้อมูลเป็นไฟล์ใน `.dev-data/` และเปิดโหมดทดสอบ: รหัส OTP ไม่ส่ง SMS แต่แสดงบนหน้าจอ
และประกอบ `public/index.html` จาก `src/` ใหม่ทุกครั้งที่เปิดหน้า — แก้ไฟล์ใน `src/` แล้วกดรีเฟรชได้เลย
ค่าที่ใช้ในเครื่องเขียนทับได้ด้วยไฟล์ `.env.local` (KEY=VALUE ทีละบรรทัด)

เปิดด้วย `?demo=1` → แอปทำงานโหมดเดโม (ข้อมูลจำลองทั้งหมด ไม่ใช้ server)

## หน้าตา (UI) กับ ระบบ แยกกันแล้ว

แอปนักท่องเที่ยวเขียนแยกเป็นไฟล์ใน `src/` แล้ว `scripts/build.mjs` ประกอบเป็น `public/index.html` ไฟล์เดียว
(ตัวรันแอป dc-runtime ต้องการทุกอย่างอยู่ในหน้าเดียว) — **อย่าแก้ `public/index.html` ตรง ๆ** จะถูกเขียนทับ

```
src/
├─ page.html                 เปลือกหน้าเว็บ: <head>, โหลดสคริปต์, จุดต่อ UI กับระบบ — แทบไม่ต้องแก้
├─ ui/                       ★ หน้าตา — ทีม UI แก้ตรงนี้
│  ├─ layout.html            กรอบแอป: ส่วนหัวต้นแบบ, กรอบมือถือ, ลำดับหน้าจอ
│  ├─ screens/               หนึ่งไฟล์ต่อหนึ่งหน้าจอ
│  │  ├─ landing.html        หน้าแรกหลังสแกน QR ที่ซุ้มขายบัตร + ปุ่มเข้าสู่ระบบ
│  │  ├─ otp-login.html      เข้าสู่ระบบด้วยเบอร์โทร (OTP + ยินยอม PDPA)
│  │  ├─ home.html           หน้าหลัก: ประกาศ, การ์ดสมาชิก, รอบโชว์ถัดไป, ความหนาแน่น
│  │  ├─ map.html            แผนที่ + นำทาง + โปรแกรมเที่ยวบนแผนที่
│  │  ├─ shows.html          รอบโชว์ + สัตว์ตื่นรึยัง
│  │  ├─ checkin.html        สแกน QR เช็คอิน
│  │  ├─ rewards.html        แต้ม คูปอง คูปองของฉัน
│  │  ├─ tram.html           ติดตามรถราง
│  │  ├─ tram-driver.html    หน้าคนขับรถราง (#driver)
│  │  ├─ routes.html         โปรแกรมท่องเที่ยว
│  │  ├─ story.html          สัตว์เล่าเรื่อง
│  │  └─ settings.html       ตั้งค่า + บัญชีของฉัน
│  ├─ parts/                 ส่วนที่ใช้ร่วมกันทุกหน้า
│  │  ├─ app-header.html     แถบบน: โลโก้ ภาษา ตั้งค่า
│  │  ├─ tabbar.html         แถบเมนูล่าง
│  │  └─ overlays.html       ข้อความแจ้งเตือน, เมนูภาษา, ป๊อปอัปเข้าโซน, โหมดเสียง/คำบรรยาย
│  └─ styles/
│     ├─ app.css             สไตล์ของแอป (สี พื้นหลัง แอนิเมชัน)
│     ├─ fonts.css           ฟอนต์ (Mitr, Noto Sans)
│     └─ vendor-leaflet.css  สไตล์ของแผนที่ Leaflet (ไม่ต้องแก้)
└─ app/                      ★ ระบบ — ทีมระบบแก้ตรงนี้ (แยกไฟล์ละระบบ)
   ├─ component.js           รายการระบบตามลำดับ (class Component) — build รวมทุกไฟล์ใน systems/ เป็น class เดียว
   └─ systems/
      ├─ state.js            สถานะของแอป (ค่าที่หน้าจอใช้)
      ├─ data.js             ข้อมูลสวนสัตว์: จุดต่าง ๆ รอบโชว์ คูปอง โปรแกรมเที่ยว รถราง เรื่องเล่า โซนธีม ห้องน้ำ/ร้าน
      ├─ strings.js          ข้อความทุกภาษา (S, S2, S3, S4, TPL) และข้อความแจ้งข้อผิดพลาด (ERR)
      ├─ language.js         เลือกภาษา แปลข้อความ แปลทั้งแอปเป็นภาษาเพิ่มเติม
      ├─ auth.js             เข้าสู่ระบบ: OTP, LINE/Google, ยินยอม PDPA, ออกจากระบบ, ลบบัญชี
      ├─ backend.js          เชื่อมต่อ server: โหลดข้อมูลสมาชิก ลิงก์เข้าสู่ระบบ/เช็คอิน ข้อมูลสด
      ├─ checkin-rewards.js  เช็คอินด้วย QR (กล้อง) แลกคูปอง QR สมาชิก/คูปอง
      ├─ live-data.js        ความหนาแน่น สัตว์ตื่นรึยัง รอบโชว์ (ค่าจำลองเฉพาะโหมดเดโม)
      ├─ map-navigation.js   GPS แผนที่ Leaflet นำทาง โปรแกรมเที่ยว ป๊อปอัปเข้าโซน
      ├─ tram.js             ติดตามรถราง และหน้าคนขับ (#driver)
      ├─ story-voice.js      สัตว์เล่าเรื่อง/ถาม AI เสียงสัตว์ อ่านออกเสียง สั่งงานด้วยเสียง
      └─ view.js             renderVals() ส่งข้อมูลให้หน้าตา + วงจรชีวิตแอป (เริ่ม/อัปเดต/ปิด)
```

ไฟล์ใน `systems/` เป็น "ส่วนหนึ่งของ class" (เขียนแบบ member ของ class ย่อหน้า 2 ช่อง) ไม่ใช่ไฟล์ JS ที่รันเดี่ยว ๆ ได้ —
`component.js` บอกลำดับด้วยบรรทัด `//#include app/systems/xxx.js` ลำดับนี้สำคัญ: `data.js` ต้องมาก่อน `strings.js`
(ข้อความแปลอ้างข้อมูลสถานที่) · เพิ่มฟังก์ชันใหม่ใส่ในไฟล์ของระบบนั้น ๆ ได้เลย

**จุดต่อระหว่าง UI กับระบบคือ `renderVals()`** — ระบบเตรียมข้อมูล (`{{ ชื่อ }}`) และการกระทำ (`sc-camel-on-click="{{ ชื่อ }}"`) ให้หน้าตาใช้
รายการว่าแต่ละหน้าจอใช้ค่าอะไรบ้างอยู่ใน [docs/UI-CONTRACT.md](docs/UI-CONTRACT.md) (สร้างใหม่ด้วย `node scripts/ui-contract.mjs`)

ขั้นตอนแก้หน้าตา:
1. รัน dev server แล้วแก้ไฟล์ใน `src/ui/` → รีเฟรชเห็นผลทันที
2. ต้องการข้อมูล/ปุ่มที่ยังไม่มีใน UI-CONTRACT → ให้ทีมระบบเพิ่มใน `renderVals()` ใน `src/app/component.js`
3. ก่อน commit: `node scripts/build.mjs` (เทส `build.test.mjs` จะเตือนถ้าลืม) — Netlify ประกอบให้อีกครั้งตอน deploy

## โครงสร้างโฟลเดอร์

```
zoodio/
├─ src/                            ⓪ ต้นฉบับแอปนักท่องเที่ยว แยก UI กับระบบ (ดูหัวข้อด้านบน)
├─ public/                         ① หน้าเว็บ (ฝั่งผู้ใช้) — เฉพาะโฟลเดอร์นี้ที่ถูก deploy ให้ทุกคนเปิดได้
│  ├─ index.html                   แอปนักท่องเที่ยว (ไฟล์ที่ประกอบจาก src/ — ห้ามแก้ตรง ๆ)
│  ├─ staff.html                   หน้าพนักงาน: ใช้คูปอง ประกาศ งดโชว์ ความหนาแน่น สถานะสัตว์ พิมพ์ป้าย QR บันทึกงาน
│  ├─ privacy.html                 นโยบายความเป็นส่วนตัว (ร่าง PDPA)
│  └─ assets/
│     ├─ app/                      โค้ดที่เราเขียนเอง (แก้ได้)
│     │  ├─ zoodio-api.js          ตัวเรียก API, เก็บ session, สร้าง QR และสแกน QR
│     │  ├─ tram-live.js           เครื่องคำนวณรถราง: ตำแหน่งบนเส้นทาง ป้ายถัดไป เวลาถึง
│     │  └─ zoo-geo.js             พิกัดทั้งหมดของสวนสัตว์ (หมุด โซน ป้ายรถราง ห้องน้ำ ทางเดิน) — ตอนนี้ว่าง รอเก็บพิกัดจริง
│     ├─ vendor/                   ไลบรารีจากภายนอก (ห้ามแก้ — ถ้าจะอัปเดตให้เปลี่ยนทั้งไฟล์)
│     │  ├─ dc-runtime.js          ตัวรันคอมโพเนนต์ x-dc ที่ index.html ใช้ (มาจาก Claude Design)
│     │  ├─ leaflet-1.9.4.js       ไลบรารีแผนที่
│     │  └─ react-*.min.js         สำรองไว้ — ตอนนี้ dc-runtime โหลด React จาก unpkg เอง ไฟล์นี้ยังไม่ถูกใช้
│     ├─ img/leaflet-*.png         รูปหมุดและปุ่มชั้นแผนที่ของ Leaflet
│     └─ fonts/                    ฟอนต์ ตั้งชื่อเป็น <ฟอนต์>-<น้ำหนัก>-<ชุดตัวอักษร>.woff2
│                                  mitr-* (หัวข้อ), noto-sans-thai-*, noto-sans-arabic-*, noto-sans-sc-part001..100 (จีน แบ่งเป็นชิ้น)
├─ netlify/                        ② โค้ดฝั่ง server (Netlify Functions) — ไม่ถูกเผยแพร่เป็นไฟล์
│  ├─ functions/
│  │  ├─ api.mjs                   ตัวรับเส้นทาง /api/* ทั้งหมด (ยกเว้นรถราง)
│  │  └─ tram.mjs                  /api/tram ตำแหน่งรถราง
│  └─ lib/
│     ├─ auth.mjs                  เข้าสู่ระบบ: OTP เบอร์โทร, LINE, Google
│     ├─ users.mjs                 บัญชีสมาชิก, session, QR สมาชิก
│     ├─ member.mjs                ข้อมูลของฉัน, เช็คอิน, แลกคูปอง, ลบบัญชี
│     ├─ staff.mjs                 API หน้าพนักงาน + บันทึกการทำงาน
│     ├─ live.mjs                  ข้อมูลสด: ความหนาแน่น สถานะสัตว์ รอบโชว์ ประกาศ
│     ├─ story.mjs                 สัตว์เล่าเรื่อง → Claude API
│     ├─ i18n.mjs                  แปลแอปเป็นภาษาเพิ่มเติม → Claude API (เก็บผลแปลไว้)
│     ├─ catalog.mjs               ข้อมูลหลัก: จุดในสวนสัตว์ คูปอง กติกาแต้ม (ต้องตรงกับ src/app/component.js)
│     ├─ store.mjs                 ที่เก็บข้อมูล (Netlify Blobs / ไฟล์ในเครื่อง / หน่วยความจำตอนเทส)
│     ├─ crypto.mjs                ลายเซ็น token/QR, สุ่มรหัส
│     ├─ ratelimit.mjs             กันการกดถี่
│     ├─ sms.mjs                   ส่ง SMS (Twilio / webhook)
│     └─ http.mjs                  ตัวช่วยอ่าน/ตอบ HTTP
├─ scripts/                        ③ เครื่องมือ
│  ├─ build.mjs                    ประกอบ src/ → public/index.html (Netlify รันให้ตอน deploy)
│  └─ ui-contract.mjs              สร้าง docs/UI-CONTRACT.md
├─ docs/UI-CONTRACT.md             รายการข้อมูล/ปุ่มที่ระบบส่งให้แต่ละหน้าจอ
├─ tests/                          ④ เทสอัตโนมัติ
│  ├─ api.test.mjs                 ระบบ server ทั้งหมด
│  ├─ tram-live.test.mjs           เครื่องคำนวณรถราง
│  └─ build.test.mjs               ประกอบหน้าได้ครบ และ public/index.html ตรงกับ src/
├─ dev/server.mjs                  ⑤ เซิร์ฟเวอร์ทดสอบในเครื่อง (npm run dev)
├─ archive/tram-react-standalone/  ⑥ รถรางรุ่นแรก (React) เก็บไว้อ้างอิง ไม่ได้ใช้แล้ว
├─ netlify.toml                    ตั้งค่า Netlify: build → เผยแพร่ public/, functions อยู่ netlify/functions
├─ package.json                    คำสั่ง build/dev/test และไลบรารีฝั่ง server
├─ .claude/launch.json             ให้แอป Claude เปิดเซิร์ฟเวอร์ทดสอบได้
└─ .gitignore                      ไฟล์ที่ไม่เก็บใน git (.dev-data, .env.*, node_modules)
```

แก้ส่วนไหน ไปที่ไหน:
- หน้าตาแอป → `src/ui/` (หน้าจอละไฟล์) · ข้อความทุกภาษา → `S`, `S4`, `TPL` ใน `src/app/component.js`
- กติกาแต้ม/คูปอง/จุดเช็คอิน → `netlify/lib/catalog.mjs` และ `COUPONS`/`PLACES` ใน `src/app/component.js` ให้ตรงกัน
- ป้ายรถราง/ความเร็ว → `public/assets/app/tram-live.js`
- พิกัดบนแผนที่ → `public/assets/app/zoo-geo.js` ไฟล์เดียว (หน้าเว็บและ server ใช้ร่วมกัน) จุดไหนยังไม่มีพิกัด แอปจะซ่อนหมุดและบอกว่า "ยังไม่มีพิกัด"
  ตำแหน่งผู้ใช้มาจาก GPS จริงเท่านั้น (ไม่มีตำแหน่งจำลองแล้ว) · ใส่พิกัดป้ายรถรางครบ 7 ป้ายเมื่อไหร่ ระบบติดตามรถรางจะเปิดเอง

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
| `OTP_TEST_NUMBERS` | – | เบอร์ทดสอบคั่นด้วย `,` — ไม่ส่ง SMS แต่แสดงรหัสบนจอ (ใช้ทดสอบก่อนมี SMS จริง ใครรู้เบอร์นี้ก็เข้าบัญชีทดสอบได้ ลบออกก่อนเปิดใช้จริง) |
| `SITE_URL` | – | โดเมนจริง (ใช้สร้างลิงก์ป้าย QR ถ้าไม่ตั้งใช้ URL ของ Netlify) |

ห้ามตั้ง `ZOODIO_DEV` หรือ `OTP_DEV_ECHO` บน production (จะเปิดรหัส OTP ให้เห็นบนหน้าจอ)

### Deploy
1. Deploy ผ่าน Git หรือ Netlify CLI (`netlify deploy --prod`) — การลากไฟล์วาง (Netlify Drop) จะไม่มี function
2. ตั้ง env ตามตารางด้านบน · Netlify ติดตั้ง `@netlify/blobs` และ `@anthropic-ai/sdk` จาก `package.json` ให้เอง (ควร `npm install` แล้ว commit `package-lock.json` เพื่อล็อกเวอร์ชัน)
3. เข้า `https://<โดเมน>/staff.html` → แท็บ "ป้าย QR" → พิมพ์ติดหน้าคอก

### ยังต้องทำก่อนใช้จริง
- ให้ฝ่ายกฎหมายตรวจ `public/privacy.html` และใส่ชื่อผู้ควบคุมข้อมูล + ช่องทางติดต่อ DPO
- ทดสอบกล้องสแกนบนมือถือจริง (iOS Safari / Android Chrome / LINE in-app browser)
- ทดสอบ LINE / Google login กับ credentials จริง และ SMS กับผู้ให้บริการจริง
- ออกจากระบบเป็นการลบ token ในเครื่องเท่านั้น (token ยังใช้ได้ถึงหมดอายุ) — ถ้าต้องการเพิกถอนทันทีให้เพิ่มรายการ token ที่ถูกยกเลิก
- เส้นทางรถรางจริง (`ROUTE_PATH`) — ดูด้านล่าง

## ระบบรถราง (ตำแหน่งจริง)

```
มือถือคนขับ (/#driver) --POST GPS ทุก 5 วิ--> /api/tram (Netlify Function + Netlify Blobs)
หน้าติดตามรถราง          <--GET ทุก 5 วิ------ /api/tram
  └ คำนวณป้ายถัดไป + เวลาถึงในเครื่องผู้ใช้ (public/assets/app/tram-live.js)
```

สถานะที่หน้าติดตามรถรางแสดง:
- **ตำแหน่งจริง** – มีรถส่ง GPS อยู่ (รองรับหลายคัน แต่ละป้ายแสดงคันที่ถึงเร็วสุด)
- **ยังไม่มีรถส่งตำแหน่ง** – API ทำงาน แต่ไม่มีรถส่งข้อมูลในช่วง 2 นาทีล่าสุด
- **รถรางปิดให้บริการ** – นอกเวลา 08.00–16.30 น.
- **เชื่อมต่อไม่ได้** – เคยดึงได้แล้วเน็ตหลุด (ใช้ข้อมูลล่าสุดต่อ)
- **โหมดเดโม** – ไม่มี API หรือเปิดด้วย `?demo=1` → รถจำลอง 2 คัน

มือถือในรถเปิด `https://<โดเมน>/#driver` → ใส่รหัส → "เริ่มกะ" แล้วเปิดค้างไว้ (เสียบชาร์จ)

### ปรับให้แม่นขึ้น (ใน `public/assets/app/tram-live.js`)
- `ROUTE_PATH` – ตอนนี้ใช้เส้นตรงระหว่างป้าย ให้ขับ 1 รอบแล้วเก็บพิกัดจริงมาใส่ เวลาถึงจะแม่นขึ้นมาก
- `avgSpeedMps` (12 กม./ชม.) และ `dwellSec` (จอด 60 วิ/ป้าย) – ปรับตามที่วิ่งจริง
- ถ้าย้ายพิกัดป้าย (`TRAM` ใน public/index.html) ไปไกลจากเดิม ให้ปรับ `ZOO_BOUNDS` ใน `netlify/functions/tram.mjs` ด้วย
