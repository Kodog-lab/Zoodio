import { openStore } from "./store.mjs";
import { HttpError } from "./http.mjs";
import { sha256 } from "./crypto.mjs";

// นับจำนวนครั้งต่อช่วงเวลา เกินแล้วโยน 429
// key เก็บเป็นค่าแฮช — ไม่เก็บ IP / uid ตรง ๆ ไว้ใน store
export async function rateLimit(key, limit, windowSec) {
  const store = await openStore("ratelimit");
  const now = Date.now();
  key = sha256("rl|" + key);
  let rec = await store.get(key);
  if (!rec || rec.resetAt <= now) rec = { count: 0, resetAt: now + windowSec * 1000 };
  rec.count += 1;
  await store.setJSON(key, rec);
  if (rec.count > limit) throw new HttpError(429, "rate_limited", { retryAfterSec: Math.ceil((rec.resetAt - now) / 1000) });
}
