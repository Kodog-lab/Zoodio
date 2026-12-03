// ข้อมูลหลักฝั่ง server — ต้องตรงกับ PLACES / COUPONS / SHOWS ใน public/index.html
// checkin: true = มีป้าย QR ให้เช็คอิน (โซน 1 และ 2)
export const PLACES = [
  { id: "moodeng", zone: 1, ll: [13.2169, 101.05534], th: "หมูเด้ง (ฮิปโปแคระ)", en: "Moo Deng (pygmy hippo)" },
  { id: "penguin", zone: 1, ll: [13.21628, 101.05624], th: "เพนกวิน", en: "Penguin" },
  { id: "hippo", zone: 1, ll: [13.21668, 101.05572], th: "ฮิปโปโปเตมัส", en: "Hippopotamus" },
  { id: "africa", zone: 1, ll: [13.21872, 101.05452], th: "โซนแอฟริกา (ยีราฟ · แรด)", en: "Africa zone" },
  { id: "lemur", zone: 1, ll: [13.21786, 101.05284], th: "เกาะลีเมอร์", en: "Lemur Land" },
  { id: "bear", zone: 1, ll: [13.22012, 101.05386], th: "บ่อหมี", en: "Bear pond" },
  { id: "aviary", zone: 1, ll: [13.21958, 101.05716], th: "กรงนกใหญ่", en: "Bird aviary" },
  { id: "elephant", zone: 2, ll: [13.21583, 101.05962], th: "ช้าง", en: "Elephant" },
  { id: "flying", zone: 2, ll: [13.21752, 101.06168], th: "Flying Parade", en: "Flying Parade" },
  { id: "australia", zone: 2, ll: [13.21884, 101.06118], th: "โซนออสเตรเลีย", en: "Australia zone" },
  { id: "orangutan", zone: 2, ll: [13.21828, 101.06452], th: "อุรังอุตัง", en: "Orangutan" },
  { id: "stork", zone: 2, ll: [13.21622, 101.06182], th: "นกกาบบัว", en: "Painted stork" },
  { id: "tiger", zone: 2, ll: [13.21402, 101.06296], th: "หุบเสือป่า", en: "Tiger Valley" },
  { id: "ticket", zone: 3, ll: [13.21162, 101.05184], th: "จุดจำหน่ายบัตร P1", en: "Ticket booth P1" },
  { id: "food", zone: 3, ll: [13.21292, 101.05482], th: "ศูนย์อาหาร · ร้านสะดวกซื้อ", en: "Food court & store" },
  { id: "service", zone: 3, ll: [13.21334, 101.05356], th: "ศูนย์บริการนักท่องเที่ยว", en: "Visitor centre" },
  { id: "hospital", zone: 4, ll: [13.21002, 101.06448], th: "โรงพยาบาลสัตว์", en: "Animal hospital" },
  { id: "breeding", zone: 4, ll: [13.20924, 101.06618], th: "ศูนย์เพาะขยายพันธุ์เสือลายเมฆ", en: "Clouded leopard centre" },
].map((p) => ({ ...p, checkin: p.zone <= 2 }));

export const placeById = (id) => PLACES.find((p) => p.id === id) || null;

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
