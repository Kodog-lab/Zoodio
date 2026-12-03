// Netlify Function: /api/tram
//   GET    -> ตำแหน่งล่าสุดของรถรางทุกคันที่ยังส่งสัญญาณอยู่ (สาธารณะ)
//   POST   -> คนขับส่งตำแหน่ง (ต้องมี token)
//   DELETE -> คนขับจบกะ ลบรถออกจากระบบ (ต้องมี token)
//
// ตั้งค่า env บน Netlify:  TRAM_DRIVER_TOKENS = "TRAM-1:รหัสยาวสุ่ม1,TRAM-2:รหัสยาวสุ่ม2"
import { openStore } from "../lib/store.mjs";
import { json, num } from "../lib/http.mjs";
import { safeEqual } from "../lib/crypto.mjs";
import { zooBounds } from "../lib/catalog.mjs";

// ปัดตำแหน่งที่อยู่นอกกรอบสวนสัตว์ทิ้ง (กรอบจาก zoo-geo.js + เผื่อขอบ ~500 ม.) — ยังไม่มีกรอบ = รับทุกพิกัดที่ถูกรูปแบบ
const MARGIN_DEG = 0.005;
function outsideZoo(lat, lng) {
  const b = zooBounds();
  if (!b) return false;
  return lat < b[0][0] - MARGIN_DEG || lat > b[1][0] + MARGIN_DEG || lng < b[0][1] - MARGIN_DEG || lng > b[1][1] + MARGIN_DEG;
}
const STALE_MS = 120 * 1000; // ตรงกับ CONFIG.staleSec ใน public/assets/app/tram-live.js

function tramIdFromToken(req) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  let found = null;
  for (const e of (process.env.TRAM_DRIVER_TOKENS || "").split(",").map((x) => x.trim()).filter(Boolean)) {
    const i = e.indexOf(":");
    if (i < 1) continue;
    if (safeEqual(token, e.slice(i + 1))) found = e.slice(0, i); // เทียบแบบเวลาคงที่
  }
  return found;
}

export default async (req) => {
  const store = await openStore("tram-live");

  if (req.method === "GET") {
    const now = Date.now();
    const { blobs } = await store.list();
    const all = await Promise.all(blobs.map((b) => store.get(b.key)));
    return json({ now, trams: all.filter((t) => t && now - t.ts <= STALE_MS) });
  }

  if (req.method === "POST" || req.method === "DELETE") {
    const tramId = tramIdFromToken(req);
    if (!tramId) return json({ error: "unauthorized" }, 401);

    if (req.method === "DELETE") {
      await store.delete(tramId);
      return json({ ok: true, tramId });
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "bad json" }, 400);
    }
    const lat = num(body.lat);
    const lng = num(body.lng);
    const accuracy = num(body.accuracy);
    if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return json({ error: "lat/lng required" }, 400);
    if (outsideZoo(lat, lng)) return json({ error: "outside zoo", tramId }, 422);
    if (accuracy != null && accuracy > 100) return json({ error: "gps too inaccurate", tramId }, 422);

    await store.setJSON(tramId, {
      id: tramId, lat, lng, accuracy,
      speed: num(body.speed), heading: num(body.heading),
      ts: Date.now(), // ใช้เวลาของ server เสมอ (นาฬิกามือถือคนขับอาจเพี้ยน)
    });
    return json({ ok: true, tramId });
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api/tram" };
