// ข้อมูลหลักฝั่ง server — ต้องตรงกับ PLACES / COUPONS / SHOWS ใน public/index.html
// checkin: true = มีป้าย QR ให้เช็คอิน (โซน 1 และ 2)
// พิกัดอ่านจาก public/assets/app/zoo-geo.js ไฟล์เดียวกับหน้าเว็บ (ยังไม่มีพิกัด = ll เป็น null → ไม่ตรวจระยะตอนเช็คอิน)
import "../../public/assets/app/zoo-geo.js";

const geo = () => globalThis.ZOODIO_GEO || {};
const validLL = (v) => (Array.isArray(v) && v.length === 2 && Number.isFinite(v[0]) && Number.isFinite(v[1]) ? v : null);
export const placeLL = (id) => validLL((geo().places || {})[id]);
export const zooBounds = () => {
  const b = geo().bounds;
  return Array.isArray(b) && validLL(b[0]) && validLL(b[1]) ? b : null;
};

export const PLACES = [
  { id: "moodeng", zone: 1, th: "หมูเด้ง (ฮิปโปแคระ)", en: "Moo Deng (pygmy hippo)" },
  { id: "penguin", zone: 1, th: "เพนกวิน", en: "Penguin" },
  { id: "hippo", zone: 1, th: "ฮิปโปโปเตมัส", en: "Hippopotamus" },
  { id: "africa", zone: 1, th: "โซนแอฟริกา (ยีราฟ · แรด)", en: "Africa zone" },
  { id: "lemur", zone: 1, th: "เกาะลีเมอร์", en: "Lemur Land" },
  { id: "bear", zone: 1, th: "บ่อหมี", en: "Bear pond" },
  { id: "aviary", zone: 1, th: "กรงนกใหญ่", en: "Bird aviary" },
  { id: "elephant", zone: 2, th: "ช้าง", en: "Elephant" },
  { id: "flying", zone: 2, th: "Flying Parade", en: "Flying Parade" },
  { id: "australia", zone: 2, th: "โซนออสเตรเลีย", en: "Australia zone" },
  { id: "orangutan", zone: 2, th: "อุรังอุตัง", en: "Orangutan" },
  { id: "stork", zone: 2, th: "นกกาบบัว", en: "Painted stork" },
  { id: "tiger", zone: 2, th: "หุบเสือป่า", en: "Tiger Valley" },
  { id: "ticket", zone: 3, th: "จุดจำหน่ายบัตร P1", en: "Ticket booth P1" },
  { id: "food", zone: 3, th: "ศูนย์อาหาร · ร้านสะดวกซื้อ", en: "Food court & store" },
  { id: "service", zone: 3, th: "ศูนย์บริการนักท่องเที่ยว", en: "Visitor centre" },
  { id: "hospital", zone: 4, th: "โรงพยาบาลสัตว์", en: "Animal hospital" },
  { id: "breeding", zone: 4, th: "ศูนย์เพาะขยายพันธุ์เสือลายเมฆ", en: "Clouded leopard centre" },
].map((p) => ({ ...p, checkin: p.zone <= 2 }));

// ll อ่านสดจาก zoo-geo ทุกครั้ง (แก้ไฟล์พิกัดแล้ว deploy ใหม่ก็ใช้ได้ทันที)
export const placeById = (id) => {
  const p = PLACES.find((x) => x.id === id);
  return p ? { ...p, ll: placeLL(p.id) } : null;
};

// สัตว์ที่มีโหมด "ฟังสัตว์เล่าเรื่อง"
export const STORY_PLACES = ["moodeng", "penguin", "elephant", "tiger", "lemur", "africa"];

export const COUPONS = [
  { id: "c1", cost: 3, th: "ส่วนลดค่าเข้าครั้งถัดไป 10%", needVisits: 3 },
  { id: "c2", cost: 2, th: "ลดค่าอาหารในศูนย์อาหาร 10%", perDay: 1 },
  { id: "c3", cost: 2, th: "ลดค่าอาหารสัตว์ 20 บาท" },
  { id: "c4", cost: 5, th: "นั่งรถรางฟรี 1 เที่ยว" },
];
export const couponById = (id) => COUPONS.find((c) => c.id === id) || null;

export const SHOW_IDS = ["pen", "ele", "night"];

export const RULES = {
  spotsPerPoint: 3, // เช็คอินครบกี่จุดในหนึ่งวันได้ 1 แต้ม
  maxPointsPerDay: 1,
  couponValidDays: 30,
  checkinMaxDistanceM: 300, // ถ้าส่งพิกัดมา ต้องอยู่ใกล้คอกไม่เกินเท่านี้
  crowdTtlMin: 60, // ค่าความหนาแน่นที่พนักงานตั้ง ใช้ได้กี่นาที
  animalTtlHours: 12,
};

// วันแบบเวลาไทย (UTC+7) เช่น "2026-12-02"
export const dayKey = (ms = Date.now()) => new Date(ms + 7 * 3600 * 1000).toISOString().slice(0, 10);

export function distanceM(a, b) {
  const r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}
