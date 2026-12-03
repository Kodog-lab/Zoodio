// ระบบรถราง ZOODIO — ข้อมูลเส้นทาง + การคำนวณตำแหน่ง/เวลาถึง (ใช้ได้ทั้งฝั่งเว็บและฝั่ง server)
// ไม่มี dependency ใด ๆ

// จุดจอด เรียงตามลำดับที่รถวิ่ง (วนกลับไปจุดแรก) — พิกัดเดียวกับ TRAM ในแอปปัจจุบัน
export const TRAM_STOPS = [
  { id: "t1", ll: [13.2117, 101.052], n: { th: "ทางเข้า / P1", en: "Entrance / P1", zh: "入口 / P1" } },
  { id: "t2", ll: [13.213, 101.0548], n: { th: "ศูนย์อาหาร", en: "Food court", zh: "美食广场" } },
  { id: "t3", ll: [13.21846, 101.05497], gps: true, n: { th: "สถานีแอฟริกา", en: "Africa station", zh: "非洲站" } },
  { id: "t4", ll: [13.21738, 101.05789], gps: true, n: { th: "ป้ายรถกรวยใหญ่", en: "Big Cone stop", zh: "大圆锥站" } },
  { id: "t5", ll: [13.21592, 101.05972], n: { th: "ช้าง", en: "Elephant", zh: "大象" } },
  { id: "t6", ll: [13.21752, 101.0617], n: { th: "Flying Parade", en: "Flying Parade", zh: "飞行表演场" } },
  { id: "t7", ll: [13.2142, 101.0629], n: { th: "หุบเสือป่า", en: "Tiger Valley", zh: "虎谷" } },
];

// เส้นทางละเอียด (GPS track ที่ขับจริง 1 รอบ เริ่มและจบที่ทางเข้า) — ถ้ายังไม่มี ใช้เส้นตรงระหว่างป้าย
// ใส่เป็น [[lat, lng], ...] จะทำให้เวลาถึงแม่นขึ้นมาก
export const ROUTE_PATH = null;

export const TRAM_CONFIG = {
  serviceStart: "08:00",
  serviceEnd: "16:30",
  headwayMin: 15, // ออกทุก ๆ กี่นาที
  timeZone: "Asia/Bangkok",
  avgSpeedMps: 12 / 3.6, // ความเร็วเฉลี่ยตอนวิ่ง (รวมชะลอ) — ปรับจากข้อมูลจริง
  dwellSec: 60, // จอดรับส่งแต่ละป้ายกี่วินาที
  arriveRadiusM: 35, // อยู่ใกล้ป้ายเท่านี้ถือว่า "จอดอยู่ที่ป้าย"
  staleSec: 120, // ไม่ส่งตำแหน่งนานเกินนี้ = หลุดสัญญาณ
  maxExtrapolateSec: 60, // เดาตำแหน่งล่วงหน้าจากข้อมูลเก่าได้ไม่เกินเท่านี้
};

// กรอบพื้นที่สวนสัตว์ — ฝั่ง server ใช้ปัดตำแหน่งที่ผิดปกติทิ้ง
export const ZOO_BOUNDS = { minLat: 13.195, maxLat: 13.235, minLng: 101.035, maxLng: 101.085 };

const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;

export function distanceM(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// แปลงพิกัดเป็นเมตรบนระนาบ (พื้นที่เล็ก ใช้ได้แม่นพอ)
function toXY(ll, lat0) {
  return [rad(ll[1]) * R * Math.cos(rad(lat0)), rad(ll[0]) * R];
}

const mod = (a, n) => ((a % n) + n) % n;

export function buildRoute(stops = TRAM_STOPS, path = ROUTE_PATH) {
  let pts = path && path.length > 1 ? path.slice() : stops.map((s) => s.ll);
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (distanceM(first, last) > 1) pts.push(first); // ปิดวง
  const lat0 = pts[0][0];
  const xy = pts.map((p) => toXY(p, lat0));
  const cum = [0];
  for (let i = 1; i < xy.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
  }
  const route = { stops, pts, xy, cum, length: cum[cum.length - 1], lat0, stopS: [] };
  // ตำแหน่งของแต่ละป้ายบนเส้นทาง (ระยะจากจุดเริ่ม) — ไล่ไปข้างหน้าทีละป้าย กันเส้นทางที่ตัดกันเอง
  let hint = null;
  for (const s of stops) {
    const p = projectOnRoute(route, s.ll, hint);
    route.stopS.push(p.s);
    hint = p.s;
  }
  return route;
}

// หาตำแหน่งบนเส้นทางที่ใกล้จุด ll ที่สุด คืน { s: ระยะจากจุดเริ่ม (เมตร), offM: ห่างจากเส้นทาง }
// hintS = ตำแหน่งครั้งก่อน ใช้ให้เลือกช่วงที่อยู่ "ข้างหน้า" เมื่อเส้นทางตัดกัน/วิ่งสวนกัน
export function projectOnRoute(route, ll, hintS = null) {
  const [px, py] = toXY(ll, route.lat0);
  const { xy, cum, length } = route;
  let best = null;
  for (let i = 0; i < xy.length - 1; i++) {
    const [ax, ay] = xy[i];
    const [bx, by] = xy[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
    const offM = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    const s = mod(cum[i] + t * Math.sqrt(len2), length);
    let score = offM;
    if (hintS != null) {
      const fwd = mod(s - hintS, length);
      const back = length - fwd;
      // ถอยหลังนิดหน่อย (GPS แกว่ง) ไม่ลงโทษ, กระโดดไปไกล ๆ ลงโทษ
      score += back < 30 ? 0 : fwd * 0.05;
    }
    if (!best || score < best.score) best = { s, offM, score };
  }
  return { s: best.s, offM: best.offM };
}

// สถานะเวลาทำการ: "before" | "open" | "after"
export function serviceState(now = new Date(), cfg = TRAM_CONFIG) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: cfg.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const h = +parts.find((p) => p.type === "hour").value;
  const m = +parts.find((p) => p.type === "minute").value;
  const cur = h * 60 + m;
  const toMin = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
  if (cur < toMin(cfg.serviceStart)) return "before";
  if (cur >= toMin(cfg.serviceEnd)) return "after";
  return "open";
}

// คำนวณสถานะรถแต่ละคัน + เวลาถึงของทุกป้าย
// positions: [{ id, lat, lng, ts }]  (ts = ms ที่ server ได้รับ)
// hints: Map tramId -> s ครั้งก่อน (จะถูกอัปเดต)
export function computeTramState(route, positions, nowMs = Date.now(), hints = new Map(), cfg = TRAM_CONFIG) {
  const { stops, stopS, length } = route;
  const n = stops.length;
  const trams = [];

  for (const p of positions) {
    const ageSec = Math.max(0, (nowMs - p.ts) / 1000);
    if (ageSec > cfg.staleSec) continue;
    const proj = projectOnRoute(route, [p.lat, p.lng], hints.get(p.id) ?? null);
    hints.set(p.id, proj.s);

    // ป้ายที่จอดอยู่ (ถ้ามี)
    let atStop = -1;
    for (let i = 0; i < n; i++) {
      const d = mod(stopS[i] - proj.s, length);
      if (Math.min(d, length - d) <= cfg.arriveRadiusM) atStop = i;
    }

    // เดาตำแหน่งปัจจุบันจากข้อมูลที่เก่าไปหน่อย (ถ้ากำลังวิ่ง)
    let s = proj.s;
    if (atStop < 0) s = mod(s + cfg.avgSpeedMps * Math.min(ageSec, cfg.maxExtrapolateSec), length);

    // ป้ายถัดไป = ป้ายแรกที่อยู่ข้างหน้าเกินรัศมีจอด
    let next = 0;
    let nextD = Infinity;
    for (let i = 0; i < n; i++) {
      const d = mod(stopS[i] - s, length);
      if (d > cfg.arriveRadiusM && d < nextD) {
        nextD = d;
        next = i;
      }
    }
    const prev = mod(next - 1, n);
    const segLen = mod(stopS[next] - stopS[prev], length) || length;
    const progress = Math.max(0, Math.min(1, 1 - nextD / segLen));

    // เวลาถึงแต่ละป้าย
    const etaSec = new Array(n);
    for (let k = 0; k < n; k++) {
      const i = mod(next + k, n);
      const d = mod(stopS[i] - s, length);
      const remainingDwell = atStop >= 0 ? cfg.dwellSec / 2 : 0;
      etaSec[i] = d / cfg.avgSpeedMps + k * cfg.dwellSec + remainingDwell;
    }
    if (atStop >= 0) etaSec[atStop] = 0;

    trams.push({ id: p.id, s, atStop, next, prev, progress, ageSec, accuracy: p.accuracy ?? null, etaSec });
  }

  // ต่อป้าย: รถคันที่ถึงเร็วที่สุด
  const perStop = stops.map((stop, i) => {
    let best = null;
    for (const t of trams) {
      if (!best || t.etaSec[i] < best.etaSec) best = { tramId: t.id, etaSec: t.etaSec[i] };
    }
    return { stop, index: i, etaSec: best ? best.etaSec : null, tramId: best ? best.tramId : null };
  });

  return { trams, perStop };
}

// รถจำลอง สำหรับโหมดเดโม (?demo=1) — วิ่งวนตามความเร็วเฉลี่ย + จอดแต่ละป้าย
export function simulatePositions(route, nowMs = Date.now(), count = 2, cfg = TRAM_CONFIG) {
  const { stopS, length, stops } = route;
  const n = stops.length;
  const legs = stopS.map((s, i) => mod(stopS[(i + 1) % n] - s, length) || length);
  const lap = legs.reduce((a, d) => a + d / cfg.avgSpeedMps + cfg.dwellSec, 0);
  const out = [];
  for (let c = 0; c < count; c++) {
    let t = mod(nowMs / 1000 + (c * lap) / count, lap);
    let s = 0;
    for (let i = 0; i < n; i++) {
      if (t < cfg.dwellSec) {
        s = stopS[i];
        break;
      }
      t -= cfg.dwellSec;
      const run = legs[i] / cfg.avgSpeedMps;
      if (t < run) {
        s = stopS[i] + t * cfg.avgSpeedMps;
        break;
      }
      t -= run;
    }
    const ll = pointAt(route, mod(s, length));
    out.push({ id: `DEMO-${c + 1}`, lat: ll[0], lng: ll[1], ts: nowMs });
  }
  return out;
}

export function pointAt(route, s) {
  const { cum, pts } = route;
  for (let i = 0; i < cum.length - 1; i++) {
    if (s <= cum[i + 1]) {
      const t = (s - cum[i]) / (cum[i + 1] - cum[i] || 1);
      return [pts[i][0] + t * (pts[i + 1][0] - pts[i][0]), pts[i][1] + t * (pts[i + 1][1] - pts[i][1])];
    }
  }
  return pts[pts.length - 1];
}
