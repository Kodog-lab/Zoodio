import { openStore } from "./store.mjs";
import { randomId, sha256, secret, signToken, verifyToken, shortSig } from "./crypto.mjs";
import { HttpError } from "./http.mjs";

const SESSION_DAYS = 90;

export const users = () => openStore("users");

export async function getUser(uid) {
  return (await users()).get("user:" + uid);
}

export async function saveUser(u) {
  await (await users()).setJSON("user:" + u.uid, u);
}

// หา/สร้างผู้ใช้จาก "ตัวระบุตัวตน" (เบอร์โทรที่ hash แล้ว หรือ id จาก Google/LINE)
export async function findOrCreateUser(identityKey, init) {
  const s = await users();
  const idx = "idx:" + sha256(identityKey + "|" + secret());
  const found = await s.get(idx);
  if (found && found.uid) {
    const u = await s.get("user:" + found.uid);
    if (u) {
      if (init.consentAt && !u.consentAt) { u.consentAt = init.consentAt; await saveUser(u); }
      return { user: u, created: false };
    }
  }
  const u = {
    uid: randomId(),
    name: init.name || "",
    provider: init.provider,
    phoneLast4: init.phoneLast4 || null,
    consentAt: init.consentAt || null,
    createdAt: new Date().toISOString(),
    points: 0,
    visits: 0,
    lastVisitDay: null,
    coupons: [],
    identities: [idx],
  };
  await s.setJSON("user:" + u.uid, u);
  await s.setJSON(idx, { uid: u.uid });
  return { user: u, created: true };
}

export async function deleteUser(uid) {
  const s = await users();
  const u = await s.get("user:" + uid);
  if (!u) return;
  for (const idx of u.identities || []) await s.delete(idx);
  for (const c of u.coupons || []) await s.delete("coupon:" + c.code);
  const { blobs } = await s.list({ prefix: "checkin:" + uid + ":" });
  for (const b of blobs) await s.delete(b.key);
  await s.delete("user:" + uid);
}

export const issueSession = (uid) => signToken({ t: "s", uid }, SESSION_DAYS * 86400);

export async function requireUser(req) {
  const auth = req.headers.get("authorization") || "";
  const p = verifyToken(auth.startsWith("Bearer ") ? auth.slice(7) : "");
  if (!p || p.t !== "s") throw new HttpError(401, "unauthorized");
  const u = await getUser(p.uid);
  if (!u) throw new HttpError(401, "unauthorized");
  return u;
}

// QR สมาชิก: ZM1.<uid>.<sig>
export const memberQr = (uid) => `ZM1.${uid}.${shortSig("m:" + uid)}`;
export function parseMemberQr(text) {
  const m = /^ZM1\.([0-9a-f]{24})\.([A-Za-z0-9_-]{12})$/.exec(String(text || "").trim());
  if (!m || shortSig("m:" + m[1]) !== m[2]) return null;
  return m[1];
}

export function publicUser(u) {
  return {
    name: u.name,
    provider: u.provider,
    phoneLast4: u.phoneLast4,
    memberId: "KK-" + u.uid.slice(0, 4).toUpperCase() + "-" + u.uid.slice(4, 8).toUpperCase(),
    points: u.points,
    visits: u.visits,
    coupons: (u.coupons || []).map((c) => ({ code: c.code, couponId: c.couponId, issuedAt: c.issuedAt, expiresAt: c.expiresAt, usedAt: c.usedAt })),
    memberQr: memberQr(u.uid),
    consentAt: u.consentAt,
  };
}
