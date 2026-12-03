// เทสตัวคำนวณรถราง (public/assets/app/tram-live.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import "../public/assets/app/tram-live.js";

const Z = globalThis.ZoodioTram;
const STOPS = [
  { id: "t1", ll: [13.2117, 101.052] }, { id: "t2", ll: [13.213, 101.0548] }, { id: "t3", ll: [13.2174, 101.0547] },
  { id: "t4", ll: [13.21642, 101.05648] }, { id: "t5", ll: [13.21592, 101.05972] }, { id: "t6", ll: [13.21752, 101.0617] },
  { id: "t7", ll: [13.2142, 101.0629] },
];
const r = Z.buildRoute(STOPS);
const now = Date.now();
const mid = [(13.21642 + 13.21592) / 2, (101.05648 + 101.05972) / 2];

test("เส้นทางวนรอบ ป้ายเรียงตามลำดับ", () => {
  assert.ok(r.length > 2000 && r.length < 6000);
  assert.ok(r.stopS.every((s, i) => i === 0 || s > r.stopS[i - 1]));
});

test("รถจอดที่ป้าย: เวลาถึงป้ายนั้น = 0 ป้ายถัดไปถูกต้อง", () => {
  const st = Z.computeTramState(r, [{ id: "A", lat: 13.21642, lng: 101.05648, ts: now }], now);
  assert.equal(st.trams[0].atStop, 3);
  assert.equal(st.trams[0].next, 4);
  assert.equal(st.perStop[3].etaSec, 0);
});

test("รถอยู่กลางทาง: ความคืบหน้า ~50%", () => {
  const st = Z.computeTramState(r, [{ id: "B", lat: mid[0], lng: mid[1], ts: now }], now);
  assert.equal(st.trams[0].prev, 3);
  assert.ok(Math.abs(st.trams[0].progress - 0.5) < 0.05);
});

test("ข้อมูลเก่าเกิน 2 นาทีถูกตัด, ข้อมูลเก่า 30 วิ เดาตำแหน่งไปข้างหน้า", () => {
  assert.equal(Z.computeTramState(r, [{ id: "C", lat: mid[0], lng: mid[1], ts: now - 200000 }], now).trams.length, 0);
  const a = Z.computeTramState(r, [{ id: "D", lat: mid[0], lng: mid[1], ts: now }], now).trams[0].s;
  const b = Z.computeTramState(r, [{ id: "D", lat: mid[0], lng: mid[1], ts: now - 30000 }], now).trams[0].s;
  assert.ok(Math.abs(b - a - 100) < 1);
});

test("GPS แกว่งถอยหลังเล็กน้อย ไม่ทำให้ป้ายถัดไปเปลี่ยน", () => {
  const hints = new Map();
  Z.computeTramState(r, [{ id: "E", lat: mid[0], lng: mid[1], ts: now }], now, hints);
  const st = Z.computeTramState(r, [{ id: "E", lat: mid[0] + 0.00005, lng: mid[1] - 0.00005, ts: now }], now, hints);
  assert.equal(st.trams[0].next, 4);
});

test("หลายคัน: แต่ละป้ายใช้คันที่ถึงเร็วสุด", () => {
  const st = Z.computeTramState(r, [{ id: "A", lat: 13.21642, lng: 101.05648, ts: now }, { id: "F", lat: 13.2117, lng: 101.052, ts: now }], now);
  assert.equal(st.perStop[1].tramId, "F");
  assert.equal(st.perStop[5].tramId, "A");
});

test("รถจำลองวิ่งครบรอบตามลำดับป้าย", () => {
  const seq = [];
  const h = new Map();
  for (let t = 0; t < 3000; t += 5) {
    const nx = Z.computeTramState(r, Z.simulatePositions(r, t * 1000, 1), t * 1000, h).trams[0].next;
    if (seq[seq.length - 1] !== nx) seq.push(nx);
  }
  assert.ok(seq.slice(0, 8).every((v, i, a) => i === 0 || v === (a[i - 1] + 1) % 7), seq.join(""));
});

test("เวลาทำการ 08:00–16:30 เวลาไทย", () => {
  assert.equal(Z.serviceState(new Date("2026-11-20T03:00:00Z")), "open");
  assert.equal(Z.serviceState(new Date("2026-11-20T10:00:00Z")), "after");
  assert.equal(Z.serviceState(new Date("2026-11-20T00:00:00Z")), "before");
});
