// Netlify Function: /api/tram
//   GET    -> ตำแหน่งล่าสุดของรถรางทุกคันที่ยังส่งสัญญาณอยู่ (สาธารณะ)
//   POST   -> คนขับส่งตำแหน่ง (ต้องมี token)
//   DELETE -> คนขับจบกะ ลบรถออกจากระบบ (ต้องมี token)
//
// ตั้งค่า env บน Netlify:  TRAM_DRIVER_TOKENS = "TRAM-1:รหัสยาวสุ่ม1,TRAM-2:รหัสยาวสุ่ม2"
import { openStore } from "../lib/store.mjs";
import { json, num } from "../lib/http.mjs";
import { safeEqual } from "../lib/crypto.mjs";

// กรอบพื้นที่สวนสัตว์ — ปัดตำแหน่งที่ผิดปกติทิ้ง
const ZOO_BOUNDS = { minLat: 13.195, maxLat: 13.235, minLng: 101.035, maxLng: 101.085 };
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
    if (lat == null || lng == null) return json({ error: "lat/lng required" }, 400);
    const b = ZOO_BOUNDS;
    if (lat < b.minLat || lat > b.maxLat || lng < b.minLng || lng > b.maxLng) return json({ error: "outside zoo", tramId }, 422);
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
