// ข้อมูลสดสาธารณะ: ความหนาแน่น สถานะสัตว์ รอบโชว์ที่เปลี่ยน ประกาศ
import { openStore } from "./store.mjs";
import { json } from "./http.mjs";
import { RULES, dayKey } from "./catalog.mjs";
import { providersAvailable } from "./auth.mjs";

const KEY = "state";
export const liveStore = () => openStore("live");

export async function readLive() {
  return (await (await liveStore()).get(KEY)) || { crowd: {}, animals: {}, shows: {}, notice: null };
}
export async function writeLive(v) {
  await (await liveStore()).setJSON(KEY, v);
}

// นับเช็คอินต่อจุดเป็นช่วงละ 15 นาที — ใช้ประมาณความหนาแน่นเมื่อพนักงานยังไม่ได้อัปเดต
export async function recordActivity(placeId, nowMs) {
  const s = await liveStore();
  const bucket = Math.floor(nowMs / 900000);
  const key = "act:" + bucket;
  const rec = (await s.get(key)) || {};
  rec[placeId] = (rec[placeId] || 0) + 1;
  await s.setJSON(key, rec);
}

async function recentActivity(nowMs) {
  const s = await liveStore();
  const b = Math.floor(nowMs / 900000);
  const out = {};
  for (const k of [b, b - 1]) {
    const rec = (await s.get("act:" + k)) || {};
    for (const [id, n] of Object.entries(rec)) out[id] = (out[id] || 0) + n;
  }
  return out;
}

export function publicLive(state, activity, nowMs) {
  const day = dayKey(nowMs);
  const crowd = {};
  for (const [id, c] of Object.entries(state.crowd || {})) {
    if (nowMs - Date.parse(c.at) <= RULES.crowdTtlMin * 60000) crowd[id] = { level: c.level, at: c.at, source: "staff" };
  }
  // ไม่มีค่าจากพนักงาน → ประมาณจากจำนวนเช็คอิน 30 นาทีล่าสุด (1 เช็คอิน ≈ 8 คะแนน, สูงสุด 100)
  for (const [id, n] of Object.entries(activity || {})) {
    if (!crowd[id]) crowd[id] = { level: Math.min(100, 10 + n * 8), at: new Date(nowMs).toISOString(), source: "checkins" };
  }
  const animals = {};
  for (const [id, a] of Object.entries(state.animals || {})) {
    if (nowMs - Date.parse(a.at) <= RULES.animalTtlHours * 3600000) animals[id] = { status: a.status, at: a.at };
  }
  const shows = {};
  for (const [id, s] of Object.entries(state.shows || {})) if (s.day === day) shows[id] = { cancelled: !!s.cancelled, note: s.note || "" };
  const notice = state.notice && state.notice.day === day ? { text: state.notice.text, at: state.notice.at } : null;
  return { crowd, animals, shows, notice };
}

export async function getLive() {
  const now = Date.now();
  const body = publicLive(await readLive(), await recentActivity(now), now);
  return json({ now, ...body, auth: providersAvailable() });
}
