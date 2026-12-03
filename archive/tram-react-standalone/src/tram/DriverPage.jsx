// หน้าสำหรับคนขับรถราง (เปิดที่ #driver บนมือถือที่ติดไว้ในรถ)
// กด "เริ่มกะ" แล้ววางมือถือไว้ — ส่งตำแหน่ง GPS ไปที่ /api/tram ทุก 5 วินาที
import React, { useEffect, useMemo, useRef, useState } from "react";
import { buildRoute, computeTramState } from "./tramRoute.js";
import "./tram.css";

const SEND_MS = 5000;
const TOKEN_KEY = "zoodio.tram.driverToken";

const readToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
};

export default function DriverPage({ endpoint = "/api/tram", onBack }) {
  const route = useMemo(() => buildRoute(), []);
  const [token, setToken] = useState(readToken);
  const [running, setRunning] = useState(false);
  const [tramId, setTramId] = useState(null);
  const [fix, setFix] = useState(null); // ตำแหน่ง GPS ล่าสุด
  const [lastSent, setLastSent] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  const fixRef = useRef(null);
  const sentTsRef = useRef(0); // ts ของ fix ที่ส่งไปแล้ว
  const hints = useRef(new Map());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // GPS + ส่งข้อมูล
  useEffect(() => {
    if (!running) return;
    if (!("geolocation" in navigator)) {
      setError("มือถือเครื่องนี้ไม่รองรับ GPS");
      setRunning(false);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (p) => {
        const f = {
          lat: p.coords.latitude,
          lng: p.coords.longitude,
          accuracy: p.coords.accuracy,
          speed: p.coords.speed,
          heading: p.coords.heading,
          ts: p.timestamp,
        };
        fixRef.current = f;
        setFix(f);
      },
      (e) => setError(e.code === 1 ? "ไม่ได้อนุญาตให้ใช้ตำแหน่ง — เปิดสิทธิ์ Location ให้เบราว์เซอร์" : "หาสัญญาณ GPS ไม่เจอ"),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 },
    );

    const send = async () => {
      const f = fixRef.current;
      if (!f || f.ts === sentTsRef.current) return; // ยังไม่มีตำแหน่งใหม่
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
          body: JSON.stringify(f),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setError("รหัสคนขับไม่ถูกต้อง");
          setRunning(false);
          return;
        }
        if (!res.ok) {
          setError(
            data.error === "outside zoo" ? "ตำแหน่งอยู่นอกสวนสัตว์ (ยังไม่ส่ง)" :
            data.error === "gps too inaccurate" ? "GPS ยังไม่แม่น รอสักครู่…" :
            `ส่งไม่สำเร็จ (${res.status})`,
          );
          return;
        }
        sentTsRef.current = f.ts;
        setTramId(data.tramId);
        setLastSent(Date.now());
        setError("");
      } catch {
        setError("ไม่มีอินเทอร์เน็ต — จะลองส่งใหม่อัตโนมัติ");
      }
    };
    send();
    const timer = setInterval(send, SEND_MS);

    // กันจอดับ (ถ้าจอดับ เบราว์เซอร์จะหยุดส่ง GPS)
    let lock = null;
    const getLock = async () => {
      try {
        lock = await navigator.wakeLock?.request("screen");
      } catch {}
    };
    getLock();
    const onVis = () => !document.hidden && getLock();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
      lock?.release?.().catch(() => {});
    };
  }, [running, token, endpoint]);

  const start = () => {
    if (!token.trim()) return setError("ใส่รหัสคนขับก่อน");
    try {
      localStorage.setItem(TOKEN_KEY, token.trim());
    } catch {}
    setError("");
    setRunning(true);
  };

  const stop = async () => {
    setRunning(false);
    try {
      await fetch(endpoint, { method: "DELETE", headers: { authorization: `Bearer ${token}` } });
    } catch {}
    setLastSent(null);
  };

  // แสดงให้คนขับเห็นว่าระบบคิดว่ารถอยู่ช่วงไหน (ไว้เช็กว่าตรงจริงไหม)
  const view = fix ? computeTramState(route, [{ id: "me", ...fix, ts: now }], now, hints.current).trams[0] : null;
  const stopName = (i) => route.stops[i].n.th;
  const sentAgo = lastSent ? Math.round((now - lastSent) / 1000) : null;
  const healthy = running && sentAgo != null && sentAgo < 20;

  return (
    <div className="page gutter drv">
      <header className="pagehead">
        {onBack && (
          <button className="icon-btn" aria-label="กลับ" onClick={onBack}>
            ←
          </button>
        )}
        <h1>คนขับรถราง</h1>
      </header>

      {!running ? (
        <div className="drv-card">
          <label className="small" htmlFor="drv-token">รหัสคนขับ (ได้จากหัวหน้างาน)</label>
          <input
            id="drv-token"
            className="drv-input"
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <button className="btn primary" onClick={start}>เริ่มกะ · เริ่มส่งตำแหน่ง</button>
          <p className="small">เปิดหน้านี้ค้างไว้ตลอดกะ และเสียบสายชาร์จไว้</p>
        </div>
      ) : (
        <div className="drv-card">
          <p className="small">
            <span className={`drv-dot ${error ? "err" : healthy ? "on" : ""}`} />
            {healthy ? `กำลังส่งตำแหน่ง${tramId ? ` · ${tramId}` : ""}` : "กำลังเชื่อมต่อ…"}
          </p>
          {view && (
            <>
              <p className="small">{view.atStop >= 0 ? "จอดอยู่ที่" : "กำลังไป"}</p>
              <p className="drv-big">{stopName(view.atStop >= 0 ? view.atStop : view.next)}</p>
            </>
          )}
          <p className="small">
            {sentAgo != null ? `ส่งล่าสุด ${sentAgo} วินาทีที่แล้ว` : "ยังไม่ได้ส่ง"}
            {fix ? ` · GPS แม่นยำ ±${Math.round(fix.accuracy)} ม.` : " · กำลังหา GPS…"}
          </p>
          {error && <p className="drv-err" role="alert">{error}</p>}
          <button className="btn danger" onClick={stop}>จบกะ · หยุดส่ง</button>
        </div>
      )}
      {!running && error && <p className="drv-err" role="alert">{error}</p>}
    </div>
  );
}
