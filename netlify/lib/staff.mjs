// ระบบพนักงาน (ต้องมีรหัสพนักงาน)  env: STAFF_TOKENS = "ชื่อ:รหัสยาวสุ่ม,ชื่อ2:รหัส2"
import { HttpError, json, readJson, str, num, siteUrl } from "./http.mjs";
import { safeEqual } from "./crypto.mjs";
import { users, getUser, saveUser, parseMemberQr, publicUser } from "./users.mjs";
import { readLive, writeLive } from "./live.mjs";
import { placeById, couponById, SHOW_IDS, dayKey } from "./catalog.mjs";
import { checkinPlaces, signCode } from "./member.mjs";
import { rateLimit } from "./ratelimit.mjs";
import { openStore } from "./store.mjs";
import { clientIp } from "./http.mjs";

export function staffFromToken(token, envValue = process.env.STAFF_TOKENS || "") {
  if (!token) return null;
  let found = null;
  for (const e of envValue.split(",").map((x) => x.trim()).filter(Boolean)) {
    const i = e.indexOf(":");
    if (i < 1) continue;
    if (safeEqual(token, e.slice(i + 1))) found = e.slice(0, i);
  }
  return found;
}

async function requireStaff(req) {
  await rateLimit("staff-ip:" + clientIp(req), 600, 3600);
  const auth = req.headers.get("authorization") || "";
  const name = staffFromToken(auth.startsWith("Bearer ") ? auth.slice(7).trim() : "");
  if (!name) {
    await rateLimit("staff-fail:" + clientIp(req), 10, 900);
    throw new HttpError(401, "unauthorized");
  }
  return name;
}

async function audit(staff, action, detail) {
  const s = await openStore("audit");
  const key = "day:" + dayKey();
  const list = (await s.get(key)) || [];
  list.push({ at: new Date().toISOString(), staff, action, detail });
  await s.setJSON(key, list.slice(-500));
}

export async function staffLogin(req) {
  return json({ name: await requireStaff(req) });
}

// สแกน QR สมาชิก หรือพิมพ์รหัสคูปอง → ดูคูปองที่ยังไม่ได้ใช้
export async function staffLookup(req) {
  await requireStaff(req);
  const q = str(new URL(req.url).searchParams.get("q"), 100);
  let uid = parseMemberQr(q);
  const s = await users();
  if (!uid && /^ZC-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(q)) {
    const idx = await s.get("coupon:" + q.toUpperCase());
    uid = idx && idx.uid;
  }
  if (!uid) throw new HttpError(404, "not_found");
  const u = await getUser(uid);
  if (!u) throw new HttpError(404, "not_found");
  const now = Date.now();
  const pu = publicUser(u);
  return json({
    member: { memberId: pu.memberId, name: pu.name, points: u.points, visits: u.visits },
    coupons: pu.coupons.filter((c) => !c.usedAt && Date.parse(c.expiresAt) > now),
  });
}

export async function staffUseCoupon(req) {
  const staff = await requireStaff(req);
  const body = await readJson(req);
  const code = str(body.code, 20).toUpperCase();
  const s = await users();
  const idx = await s.get("coupon:" + code);
  if (!idx) throw new HttpError(404, "not_found");
  const u = await getUser(idx.uid);
  const c = u && (u.coupons || []).find((x) => x.code === code);
  if (!c) throw new HttpError(404, "not_found");
  if (c.usedAt) throw new HttpError(409, "already_used", { usedAt: c.usedAt });
  if (Date.parse(c.expiresAt) < Date.now()) throw new HttpError(410, "expired");
  c.usedAt = new Date().toISOString();
  c.usedBy = staff;
  await saveUser(u);
  await audit(staff, "use_coupon", { code, couponId: c.couponId });
  return json({ ok: true, coupon: { code, couponId: c.couponId, name: couponById(c.couponId)?.th, usedAt: c.usedAt } });
}

export async function staffSetCrowd(req) {
  const staff = await requireStaff(req);
  const b = await readJson(req);
  const p = placeById(str(b.placeId, 30));
  const level = num(b.level);
  if (!p || level == null || level < 0 || level > 100) throw new HttpError(400, "bad_input");
  const live = await readLive();
  if (b.clear === true) delete live.crowd[p.id];
  else live.crowd[p.id] = { level: Math.round(level), at: new Date().toISOString(), by: staff };
  await writeLive(live);
  await audit(staff, "crowd", { placeId: p.id, level });
  return json({ ok: true });
}

const ANIMAL_STATUS = ["awake", "napping", "inside"];
export async function staffSetAnimal(req) {
  const staff = await requireStaff(req);
  const b = await readJson(req);
  const p = placeById(str(b.placeId, 30));
  const status = str(b.status, 10);
  if (!p || (!ANIMAL_STATUS.includes(status) && status !== "auto")) throw new HttpError(400, "bad_input");
  const live = await readLive();
  if (status === "auto") delete live.animals[p.id];
  else live.animals[p.id] = { status, at: new Date().toISOString(), by: staff };
  await writeLive(live);
  await audit(staff, "animal", { placeId: p.id, status });
  return json({ ok: true });
}

export async function staffSetShow(req) {
  const staff = await requireStaff(req);
  const b = await readJson(req);
  const id = str(b.showId, 10);
  if (!SHOW_IDS.includes(id)) throw new HttpError(400, "bad_input");
  const live = await readLive();
  live.shows[id] = { day: dayKey(), cancelled: b.cancelled === true, note: str(b.note, 200), by: staff };
  await writeLive(live);
  await audit(staff, "show", { showId: id, cancelled: b.cancelled === true });
  return json({ ok: true });
}

export async function staffSetNotice(req) {
  const staff = await requireStaff(req);
  const b = await readJson(req);
  const text = str(b.text, 300);
  const live = await readLive();
  live.notice = text ? { day: dayKey(), text, at: new Date().toISOString(), by: staff } : null;
  await writeLive(live);
  await audit(staff, "notice", { text });
  return json({ ok: true });
}

// รายการป้าย QR สำหรับพิมพ์ติดหน้าคอก
export async function staffSigns(req) {
  await requireStaff(req);
  const base = siteUrl(req);
  return json({ signs: checkinPlaces().map((p) => ({ placeId: p.id, name: p.th, url: `${base}/#c=${signCode(p.id)}` })) });
}

export async function staffAudit(req) {
  await requireStaff(req);
  const s = await openStore("audit");
  return json({ items: ((await s.get("day:" + dayKey())) || []).slice(-50).reverse() });
}
