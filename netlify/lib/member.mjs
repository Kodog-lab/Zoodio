// สมาชิก: ข้อมูลของฉัน, เช็คอินด้วย QR ป้ายหน้าคอก, แลกคูปอง, ลบบัญชี
import { HttpError, json, readJson, str, num } from "./http.mjs";
import { requireUser, saveUser, publicUser, users, deleteUser } from "./users.mjs";
import { shortSig, couponCode } from "./crypto.mjs";
import { PLACES, placeById, couponById, RULES, dayKey, distanceM } from "./catalog.mjs";
import { rateLimit } from "./ratelimit.mjs";
import { recordActivity } from "./live.mjs";

// QR ป้ายหน้าคอก: ZD1.<placeId>.<sig>  (พิมพ์เป็น URL https://<site>/#c=ZD1....)
export const signCode = (placeId) => `ZD1.${placeId}.${shortSig("s:" + placeId)}`;
export function parseSignCode(text) {
  const raw = String(text || "").trim();
  const m = /ZD1\.([a-z]+)\.([A-Za-z0-9_-]{12})/.exec(raw);
  if (!m) return null;
  const p = placeById(m[1]);
  if (!p || !p.checkin || shortSig("s:" + p.id) !== m[2]) return null;
  return p;
}

async function todayCheckins(uid, day) {
  return (await (await users()).get(`checkin:${uid}:${day}`)) || { spots: [], points: 0 };
}

export async function getMe(req) {
  const u = await requireUser(req);
  const day = dayKey();
  const today = await todayCheckins(u.uid, day);
  return json({ user: publicUser(u), today: { day, spots: today.spots, points: today.points } });
}

// กติกาเช็คอิน (แยกออกมาเพื่อเทสได้ง่าย)
export function applyCheckin(user, today, placeId, nowMs) {
  const day = dayKey(nowMs);
  if (today.spots.some((s) => s.id === placeId)) return { status: "already", gainedPoint: false, newVisit: false };
  today.spots.push({ id: placeId, at: new Date(nowMs).toISOString() });
  let newVisit = false, gainedPoint = false;
  if (user.lastVisitDay !== day) {
    user.lastVisitDay = day;
    user.visits += 1;
    newVisit = true;
  }
  if (today.spots.length % RULES.spotsPerPoint === 0 && today.points < RULES.maxPointsPerDay) {
    today.points += 1;
    user.points += 1;
    gainedPoint = true;
  }
  return { status: "ok", gainedPoint, newVisit };
}

export async function checkin(req) {
  const u = await requireUser(req);
  await rateLimit("checkin:" + u.uid, 30, 3600);
  const body = await readJson(req);
  const place = parseSignCode(str(body.code, 300));
  if (!place) throw new HttpError(400, "bad_code");
  const lat = num(body.lat), lng = num(body.lng);
  // ตรวจระยะได้เฉพาะจุดที่มีพิกัดแล้ว (zoo-geo.js) — ยังไม่มีพิกัด ป้าย QR ที่ลงลายเซ็นก็ยืนยันได้อยู่แล้ว
  const hasGps = lat != null && lng != null;
  if (!hasGps && process.env.CHECKIN_REQUIRE_GPS === "1") throw new HttpError(422, "gps_required");
  if (hasGps && place.ll) {
    const d = distanceM([lat, lng], place.ll);
    if (d > RULES.checkinMaxDistanceM) throw new HttpError(422, "too_far", { distanceM: Math.round(d) });
  }
  const now = Date.now(), day = dayKey(now);
  const today = await todayCheckins(u.uid, day);
  const r = applyCheckin(u, today, place.id, now);
  if (r.status === "ok") {
    const s = await users();
    await s.setJSON(`checkin:${u.uid}:${day}`, today);
    await saveUser(u);
    await recordActivity(place.id, now);
  }
  return json({ ...r, placeId: place.id, user: publicUser(u), today: { day, spots: today.spots, points: today.points } });
}

export function applyRedeem(user, couponId, nowMs) {
  const c = couponById(couponId);
  if (!c) throw new HttpError(400, "bad_coupon");
  if (user.points < c.cost) throw new HttpError(400, "not_enough_points", { need: c.cost, have: user.points });
  if (c.needVisits && user.visits < c.needVisits) throw new HttpError(400, "need_more_visits", { need: c.needVisits, have: user.visits });
  if (c.perDay) {
    const day = dayKey(nowMs);
    const n = (user.coupons || []).filter((x) => x.couponId === c.id && dayKey(Date.parse(x.issuedAt)) === day).length;
    if (n >= c.perDay) throw new HttpError(400, "daily_limit");
  }
  user.points -= c.cost;
  const coupon = {
    code: couponCode(),
    couponId: c.id,
    issuedAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(nowMs + RULES.couponValidDays * 86400000).toISOString(),
    usedAt: null,
  };
  user.coupons = (user.coupons || []).concat([coupon]);
  return coupon;
}

export async function redeem(req) {
  const u = await requireUser(req);
  await rateLimit("redeem:" + u.uid, 20, 3600);
  const body = await readJson(req);
  const coupon = applyRedeem(u, str(body.couponId, 10), Date.now());
  const s = await users();
  await s.setJSON("coupon:" + coupon.code, { uid: u.uid });
  await saveUser(u);
  return json({ coupon, user: publicUser(u) });
}

export async function deleteMe(req) {
  const u = await requireUser(req);
  await deleteUser(u.uid);
  return json({ ok: true });
}

export const checkinPlaces = () => PLACES.filter((p) => p.checkin);
