// Netlify Function: /api/tram
//   GET    -> ตำแหน่งล่าสุดของรถรางทุกคันที่ยังส่งสัญญาณอยู่ (สาธารณะ)
//   POST   -> คนขับส่งตำแหน่ง (ต้องมี token)
//   DELETE -> คนขับจบกะ ลบรถออกจากระบบ (ต้องมี token)
//
// ตั้งค่า env บน Netlify:  TRAM_DRIVER_TOKENS = "TRAM-1:รหัสยาวสุ่ม1,TRAM-2:รหัสยาวสุ่ม2"
// ต้องติดตั้ง:  npm i @netlify/blobs

import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";
import { ZOO_BOUNDS, TRAM_CONFIG } from "../../src/tram/tramRoute.js";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const sha = (s) => createHash("sha256").update(s).digest();

function tramIdFromToken(req) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  const given = sha(token);
  const entries = (process.env.TRAM_DRIVER_TOKENS || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  let found = null;
  for (const e of entries) {
    const i = e.indexOf(":");
    if (i < 1) continue;
    // เทียบทุกตัวแบบเวลาคงที่ กันการเดารหัสจากเวลาตอบกลับ
    if (timingSafeEqual(given, sha(e.slice(i + 1)))) found = e.slice(0, i);
  }
  return found;
}

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export default async (req) => {
  const store = getStore({ name: "tram-live", consistency: "strong" });

  if (req.method === "GET") {
    const now = Date.now();
    const { blobs } = await store.list();
    const all = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
    const trams = all.filter((t) => t && now - t.ts <= TRAM_CONFIG.staleSec * 1000);
    return json({ now, trams });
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
    if (lat < b.minLat || lat > b.maxLat || lng < b.minLng || lng > b.maxLng) {
      return json({ error: "outside zoo", tramId }, 422);
    }
    if (accuracy != null && accuracy > 100) return json({ error: "gps too inaccurate", tramId }, 422);

    const rec = {
      id: tramId,
      lat,
      lng,
      accuracy,
      speed: num(body.speed),
      heading: num(body.heading),
      ts: Date.now(), // ใช้เวลาของ server เสมอ (นาฬิกามือถือคนขับอาจเพี้ยน)
    };
    await store.setJSON(tramId, rec);
    return json({ ok: true, tramId });
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api/tram" };
