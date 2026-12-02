// React hook: ดึงตำแหน่งรถรางจาก /api/tram ทุก ๆ 5 วินาที แล้วคำนวณป้ายถัดไป + เวลาถึง
import { useEffect, useMemo, useRef, useState } from "react";
import { buildRoute, computeTramState, serviceState, simulatePositions, TRAM_CONFIG } from "./tramRoute.js";

const POLL_MS = 5000;

// status: "loading" | "live" | "nosignal" (เวลาทำการแต่ไม่มีรถส่งตำแหน่ง) | "offline" (เน็ต/เซิร์ฟเวอร์มีปัญหา)
//         | "closed" (นอกเวลาทำการ) | "demo"
export function useTramLive({ demo = false, endpoint = "/api/tram" } = {}) {
  const route = useMemo(() => buildRoute(), []);
  const hints = useRef(new Map());
  const [state, setState] = useState({ status: "loading", trams: [], perStop: [], updatedAt: null });

  useEffect(() => {
    let alive = true;
    let timer = null;
    let ctrl = null;
    let lastGood = null; // { positions, serverNow, fetchedAt }

    const publish = (status, positions, nowMs) => {
      const { trams, perStop } = computeTramState(route, positions, nowMs, hints.current);
      if (alive) setState({ status: trams.length || status !== "live" ? status : "nosignal", trams, perStop, updatedAt: nowMs });
    };

    const tick = async () => {
      timer = setTimeout(tick, POLL_MS);
      if (document.hidden) return;
      const now = Date.now();

      if (demo) return publish("demo", simulatePositions(route, now), now);
      if (serviceState(new Date(now)) !== "open") return publish("closed", [], now);

      ctrl?.abort();
      ctrl = new AbortController();
      try {
        const res = await fetch(endpoint, { signal: ctrl.signal, cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        // ชดเชยนาฬิกาเครื่องผู้ใช้ไม่ตรงกับ server
        const skew = Date.now() - data.now;
        const positions = data.trams.map((t) => ({ ...t, ts: t.ts + skew }));
        lastGood = { positions };
        publish("live", positions, Date.now());
      } catch (err) {
        if (err.name === "AbortError") return;
        // ใช้ข้อมูลล่าสุดที่มี (ถ้ายังไม่เก่าเกิน) แต่แจ้งว่าออฟไลน์
        publish("offline", lastGood ? lastGood.positions : [], Date.now());
      }
    };

    const onVisible = () => {
      if (!document.hidden) {
        clearTimeout(timer);
        tick();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    tick();

    return () => {
      alive = false;
      clearTimeout(timer);
      ctrl?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [route, demo, endpoint]);

  return { ...state, route, config: TRAM_CONFIG };
}
