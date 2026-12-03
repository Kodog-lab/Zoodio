/* ZOODIO — ระบบรถรางแบบตำแหน่งจริง
 * คำนวณตำแหน่งบนเส้นทาง ป้ายถัดไป เวลาถึง เวลาทำการ และรถจำลอง
 * ใช้ในเบราว์เซอร์ผ่าน window.ZoodioTram (ไม่มี dependency)
 */
(function (root) {
  'use strict';

  // เส้นทางละเอียด (GPS track ที่ขับจริง 1 รอบ เริ่ม/จบที่ทางเข้า) — ถ้ายังไม่มี ใช้เส้นตรงระหว่างป้าย
  // ใส่เป็น [[lat, lng], ...] จะทำให้เวลาถึงแม่นขึ้นมาก
  var ROUTE_PATH = null;

  var CONFIG = {
    serviceStart: '08:00',
    serviceEnd: '16:30',
    headwayMin: 15,
    timeZone: 'Asia/Bangkok',
    avgSpeedMps: 12 / 3.6, // ความเร็วเฉลี่ยตอนวิ่ง (รวมชะลอ) — ปรับจากข้อมูลจริง
    dwellSec: 60, // จอดรับส่งแต่ละป้ายกี่วินาที
    arriveRadiusM: 35, // ใกล้ป้ายเท่านี้ = จอดอยู่ที่ป้าย
    staleSec: 120, // ไม่ส่งตำแหน่งนานเกินนี้ = หลุดสัญญาณ
    maxExtrapolateSec: 60 // เดาตำแหน่งล่วงหน้าจากข้อมูลเก่าได้ไม่เกินเท่านี้
  };

  var R = 6371000;
  function rad(d) { return d * Math.PI / 180; }
  function mod(a, n) { return ((a % n) + n) % n; }

  function distanceM(a, b) {
    var dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
    var h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.pow(Math.sin(dLng / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function toXY(ll, lat0) { return [rad(ll[1]) * R * Math.cos(rad(lat0)), rad(ll[0]) * R]; }

  // stops: [{ id, ll: [lat, lng], n }] เรียงตามลำดับที่รถวิ่ง (วนกลับจุดแรก)
  function buildRoute(stops, path) {
    path = path === undefined ? ROUTE_PATH : path;
    var pts = path && path.length > 1 ? path.slice() : stops.map(function (s) { return s.ll; });
    if (distanceM(pts[0], pts[pts.length - 1]) > 1) pts.push(pts[0]); // ปิดวง
    var lat0 = pts[0][0];
    var xy = pts.map(function (p) { return toXY(p, lat0); });
    var cum = [0];
    for (var i = 1; i < xy.length; i++) cum.push(cum[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
    var route = { stops: stops, pts: pts, xy: xy, cum: cum, length: cum[cum.length - 1], lat0: lat0, stopS: [] };
    var hint = null;
    stops.forEach(function (s) { var p = projectOnRoute(route, s.ll, hint); route.stopS.push(p.s); hint = p.s; });
    return route;
  }

  // จุดบนเส้นทางที่ใกล้ ll ที่สุด → { s: ระยะจากจุดเริ่ม (ม.), offM: ห่างจากเส้นทาง }
  // hintS = ตำแหน่งครั้งก่อน ช่วยเลือกช่วงที่อยู่ "ข้างหน้า" เมื่อเส้นทางตัดกัน
  function projectOnRoute(route, ll, hintS) {
    var p = toXY(ll, route.lat0), px = p[0], py = p[1];
    var xy = route.xy, cum = route.cum, length = route.length, best = null;
    for (var i = 0; i < xy.length - 1; i++) {
      var ax = xy[i][0], ay = xy[i][1], dx = xy[i + 1][0] - ax, dy = xy[i + 1][1] - ay;
      var len2 = dx * dx + dy * dy;
      var t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
      var offM = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
      var s = mod(cum[i] + t * Math.sqrt(len2), length);
      var score = offM;
      if (hintS != null) {
        var fwd = mod(s - hintS, length), back = length - fwd;
        score += back < 30 ? 0 : fwd * 0.05; // GPS แกว่งถอยหลังนิดหน่อยไม่เป็นไร กระโดดไกลลงโทษ
      }
      if (!best || score < best.score) best = { s: s, offM: offM, score: score };
    }
    return { s: best.s, offM: best.offM };
  }

  // "before" | "open" | "after"
  function serviceState(now, cfg) {
    cfg = cfg || CONFIG;
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: cfg.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now || new Date());
    var get = function (t) { return +parts.filter(function (x) { return x.type === t; })[0].value; };
    var cur = get('hour') * 60 + get('minute');
    var toMin = function (s) { return +s.slice(0, 2) * 60 + +s.slice(3, 5); };
    if (cur < toMin(cfg.serviceStart)) return 'before';
    if (cur >= toMin(cfg.serviceEnd)) return 'after';
    return 'open';
  }

  // positions: [{ id, lat, lng, ts }] → { trams: [...], perStop: [{ etaSec, tramId }] }
  function computeTramState(route, positions, nowMs, hints, cfg) {
    nowMs = nowMs == null ? Date.now() : nowMs; hints = hints || new Map(); cfg = cfg || CONFIG;
    var stops = route.stops, stopS = route.stopS, length = route.length, n = stops.length, trams = [];

    positions.forEach(function (p) {
      var ageSec = Math.max(0, (nowMs - p.ts) / 1000);
      if (ageSec > cfg.staleSec) return;
      var proj = projectOnRoute(route, [p.lat, p.lng], hints.has(p.id) ? hints.get(p.id) : null);
      hints.set(p.id, proj.s);

      var atStop = -1, i, d;
      for (i = 0; i < n; i++) { d = mod(stopS[i] - proj.s, length); if (Math.min(d, length - d) <= cfg.arriveRadiusM) atStop = i; }

      var s = proj.s;
      if (atStop < 0) s = mod(s + cfg.avgSpeedMps * Math.min(ageSec, cfg.maxExtrapolateSec), length);

      var next = 0, nextD = Infinity;
      for (i = 0; i < n; i++) { d = mod(stopS[i] - s, length); if (d > cfg.arriveRadiusM && d < nextD) { nextD = d; next = i; } }
      var prev = mod(next - 1, n);
      var segLen = mod(stopS[next] - stopS[prev], length) || length;
      var progress = Math.max(0, Math.min(1, 1 - nextD / segLen));

      var etaSec = new Array(n);
      for (var k = 0; k < n; k++) {
        i = mod(next + k, n);
        d = mod(stopS[i] - s, length);
        etaSec[i] = d / cfg.avgSpeedMps + k * cfg.dwellSec + (atStop >= 0 ? cfg.dwellSec / 2 : 0);
      }
      if (atStop >= 0) etaSec[atStop] = 0;

      trams.push({ id: p.id, s: s, atStop: atStop, next: next, prev: prev, progress: progress, ageSec: ageSec, etaSec: etaSec });
    });

    var perStop = stops.map(function (stop, i) {
      var best = null;
      trams.forEach(function (t) { if (!best || t.etaSec[i] < best.etaSec) best = { tramId: t.id, etaSec: t.etaSec[i] }; });
      return { index: i, etaSec: best ? best.etaSec : null, tramId: best ? best.tramId : null };
    });
    return { trams: trams, perStop: perStop };
  }

  function pointAt(route, s) {
    var cum = route.cum, pts = route.pts;
    for (var i = 0; i < cum.length - 1; i++) {
      if (s <= cum[i + 1]) {
        var t = (s - cum[i]) / (cum[i + 1] - cum[i] || 1);
        return [pts[i][0] + t * (pts[i + 1][0] - pts[i][0]), pts[i][1] + t * (pts[i + 1][1] - pts[i][1])];
      }
    }
    return pts[pts.length - 1].slice();
  }

  // รถจำลอง (โหมดเดโม) วิ่งวนตามความเร็วเฉลี่ย + จอดแต่ละป้าย
  function simulatePositions(route, nowMs, count, cfg) {
    nowMs = nowMs == null ? Date.now() : nowMs; count = count || 2; cfg = cfg || CONFIG;
    var stopS = route.stopS, length = route.length, n = route.stops.length;
    var legs = stopS.map(function (s, i) { return mod(stopS[(i + 1) % n] - s, length) || length; });
    var lap = legs.reduce(function (a, d) { return a + d / cfg.avgSpeedMps + cfg.dwellSec; }, 0);
    var out = [];
    for (var c = 0; c < count; c++) {
      var t = mod(nowMs / 1000 + (c * lap) / count, lap), s = 0;
      for (var i = 0; i < n; i++) {
        if (t < cfg.dwellSec) { s = stopS[i]; break; }
        t -= cfg.dwellSec;
        var run = legs[i] / cfg.avgSpeedMps;
        if (t < run) { s = stopS[i] + t * cfg.avgSpeedMps; break; }
        t -= run;
      }
      var ll = pointAt(route, mod(s, length));
      out.push({ id: 'DEMO-' + (c + 1), lat: ll[0], lng: ll[1], ts: nowMs });
    }
    return out;
  }

  root.ZoodioTram = {
    CONFIG: CONFIG,
    distanceM: distanceM,
    buildRoute: buildRoute,
    projectOnRoute: projectOnRoute,
    serviceState: serviceState,
    computeTramState: computeTramState,
    simulatePositions: simulatePositions,
    pointAt: pointAt
  };
})(typeof window !== 'undefined' ? window : globalThis);
