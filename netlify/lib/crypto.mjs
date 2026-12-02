import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { HttpError } from "./http.mjs";

export function secret(name = "SESSION_SECRET") {
  const v = process.env[name] || (name === "QR_SECRET" ? process.env.SESSION_SECRET : "");
  if (v && v.length >= 16) return v;
  if (process.env.ZOODIO_DEV === "1") return "dev-only-secret-" + name;
  throw new HttpError(500, "server_not_configured", { missing: name });
}

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");
const b64u = (buf) => Buffer.from(buf).toString("base64url");
const hmac = (key, data) => createHmac("sha256", key).update(data).digest();

export function safeEqual(a, b) {
  const x = createHash("sha256").update(String(a)).digest();
  const y = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(x, y);
}

// โทเคนลงลายเซ็น: base64url(payload).base64url(hmac)
export function signToken(payload, ttlSec, key = secret()) {
  const body = b64u(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec }));
  return body + "." + b64u(hmac(key, body));
}

export function verifyToken(token, key = secret()) {
  if (typeof token !== "string" || token.length > 2000) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (!safeEqual(sig, b64u(hmac(key, body)))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!p.exp || p.exp < Date.now() / 1000) return null;
    return p;
  } catch {
    return null;
  }
}

// ลายเซ็นสั้นสำหรับ QR (ป้ายหน้าคอก / QR สมาชิก)
export const shortSig = (data, key = secret("QR_SECRET")) => b64u(hmac(key, data)).slice(0, 12);

export const randomId = (bytes = 12) => randomBytes(bytes).toString("hex");
export const otpCode = () => String(randomInt(0, 1000000)).padStart(6, "0");

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // ไม่มี 0/O/1/I กันอ่านผิด
export function couponCode() {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHA[randomInt(0, ALPHA.length)];
  return "ZC-" + s.slice(0, 4) + "-" + s.slice(4);
}
