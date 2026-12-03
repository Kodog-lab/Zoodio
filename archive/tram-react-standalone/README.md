> **เก็บไว้อ้างอิงเท่านั้น — ไม่ได้ใช้งานแล้ว**
> นี่คือระบบรถรางรุ่นแรกที่เขียนเป็น React แยกไฟล์ ก่อนจะย้ายเข้าแอปจริง
> ตัวที่ใช้งานอยู่: `public/assets/app/tram-live.js` + `netlify/functions/tram.mjs` + หน้า `#driver` ใน `public/index.html`
> โฟลเดอร์นี้ไม่ถูก deploy (Netlify เผยแพร่เฉพาะ `public/`)

# ระบบรถราง ZOODIO (ตำแหน่งจริงแบบเรียลไทม์)

```
มือถือคนขับ (#driver)  --POST ตำแหน่ง GPS ทุก 5 วิ-->  /api/tram (Netlify Function + Netlify Blobs)
หน้าติดตามรถราง (#tram) <--GET ทุก 5 วิ--------------  /api/tram
                         └ คำนวณป้ายถัดไป + เวลาถึงในเครื่องผู้ใช้ (tramRoute.js)
```

## ไฟล์

| ไฟล์ | หน้าที่ |
|---|---|
| `src/tram/tramRoute.js` | ข้อมูลป้าย (พิกัดเดียวกับแอปเดิม) + คำนวณตำแหน่งบนเส้นทาง เวลาถึง เวลาทำการ และรถจำลอง |
| `src/tram/useTramLive.js` | React hook ดึงข้อมูลทุก 5 วิ หยุดดึงตอนแท็บซ่อน และแจ้งสถานะ live / nosignal / offline / closed / demo |
| `src/tram/TramPage.jsx` | หน้าติดตามรถราง แทนของเดิม ใช้ class CSS เดิม รองรับ th/en/zh แตะเลือก "ป้ายของฉัน" ได้ |
| `src/tram/DriverPage.jsx` | หน้าคนขับ: ใส่รหัส → เริ่มกะ → ส่ง GPS อัตโนมัติ (กันจอดับด้วย Wake Lock) |
| `src/tram/tram.css` | สไตล์ส่วนที่เพิ่ม ใช้ token สีเดิมของแอป |
| `netlify/functions/tram.mjs` | API `/api/tram` (GET สาธารณะ / POST, DELETE ต้องใช้รหัสคนขับ) |

## ติดตั้ง

1. คัดลอก `src/tram/` และ `netlify/functions/` เข้าโปรเจกต์
2. `npm i @netlify/blobs`
3. ตั้ง env บน Netlify (Site configuration → Environment variables):
   ```
   TRAM_DRIVER_TOKENS = TRAM-1:<รหัสสุ่มยาว ๆ>,TRAM-2:<รหัสสุ่มยาว ๆ>
   ```
   หนึ่งคันต่อหนึ่งรหัส (ชื่อหน้า `:` คือชื่อรถที่จะแสดง)
4. ในแอป (class `pf`) ให้เปลี่ยนหน้าที่ render ตอน `#tram` เป็น
   ```jsx
   <TramPage lang={this.state.lang} onBack={() => /* กลับหน้าก่อน */} />
   ```
   และเพิ่มหน้า `#driver` → `<DriverPage />` (ไม่ต้องใส่ลิงก์ไว้ในเมนู)
5. Deploy แล้วเปิด `https://zoodio.netlify.app/#driver` บนมือถือในรถ

ทดลองโดยยังไม่มีรถจริง: เปิด `?demo=1#tram` จะมีรถจำลอง 2 คันวิ่งวน

## สิ่งที่ควรปรับด้วยข้อมูลจริง

- **`ROUTE_PATH`** ใน `tramRoute.js`: ตอนนี้ใช้เส้นตรงระหว่างป้าย (รอบละประมาณ 3.4 กม.) ให้ขับรถ 1 รอบพร้อมเปิดหน้า driver แล้วเก็บพิกัดมาใส่ เวลาถึงจะแม่นขึ้นมาก
- **`avgSpeedMps` และ `dwellSec`**: ตั้งไว้ที่ 12 กม./ชม. และจอดป้ายละ 60 วิ ปรับตามที่วิ่งจริง
- **`ZOO_BOUNDS`**: กรอบที่ server ยอมรับพิกัด
