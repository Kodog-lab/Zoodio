// หน้า "ติดตามรถราง" — ใช้ class CSS เดิมของแอป (pagehead, tram-now, tram-bar, line ...) เพิ่มเฉพาะ tram.css
import React, { useState } from "react";
import { useTramLive } from "./useTramLive.js";
import "./tram.css";

const T = {
  title: { th: "ติดตามรถราง", en: "Tram tracker", zh: "游览车追踪" },
  heading: { th: "รถรางกำลังไปที่", en: "The tram is heading to", zh: "游览车正前往" },
  min: { th: "นาที", en: "min", zh: "分钟" },
  arriving: { th: "กำลังเข้าป้าย", en: "Arriving", zh: "即将到站" },
  atStop: { th: "จอดอยู่ที่", en: "Now at", zh: "停靠在" },
  stopsTitle: { th: "จุดจอดตลอดสาย", en: "All stops", zh: "全线站点" },
  headway: {
    th: (c) => `ออกทุก ๆ ประมาณ ${c.headwayMin} นาที · ${c.serviceStart.replace(":", ".")}–${c.serviceEnd.replace(":", ".")} น.`,
    en: (c) => `About every ${c.headwayMin} min · ${c.serviceStart}–${c.serviceEnd}`,
    zh: (c) => `约每 ${c.headwayMin} 分钟一班 · ${c.serviceStart}–${c.serviceEnd}`,
  },
  here: { th: "รถรางอยู่ตรงนี้", en: "Tram is here", zh: "游览车在这里" },
  hereNow: { th: "อยู่ที่นี่", en: "Here now", zh: "在此" },
  justLeft: { th: "เพิ่งออก", en: "Just left", zh: "刚离开" },
  myStop: { th: "ป้ายของฉัน", en: "My stop", zh: "我的站" },
  tapHint: { th: "แตะป้ายที่จะขึ้น เพื่อดูว่ารถคันถัดไปมาเมื่อไร", en: "Tap your stop to see when the next tram comes", zh: "点选您的上车站，查看下一班到达时间" },
  nextAtMine: { th: "รถคันถัดไปถึงป้ายของคุณใน", en: "Next tram at your stop in", zh: "下一班到达您的站还有" },
  loading: { th: "กำลังหารถราง…", en: "Finding trams…", zh: "正在查找游览车…" },
  nosignal: { th: "ยังไม่มีรถรางส่งตำแหน่งตอนนี้ ลองใหม่อีกสักครู่", en: "No tram is sending its location right now. Try again shortly.", zh: "目前没有游览车回传位置，请稍后再试。" },
  offline: { th: "เชื่อมต่อไม่ได้ ข้อมูลอาจไม่เป็นปัจจุบัน", en: "Can't connect. Info may be out of date.", zh: "无法连接，信息可能不是最新。" },
  closed: { th: "รถรางปิดให้บริการแล้ว", en: "The tram is not running now", zh: "游览车目前未运行" },
  demo: { th: "โหมดเดโม · ตำแหน่งรถรางเป็นข้อมูลจำลอง", en: "Demo mode · simulated tram positions", zh: "演示模式 · 模拟位置" },
  updated: { th: (s) => `อัปเดต ${s} วินาทีที่แล้ว`, en: (s) => `Updated ${s}s ago`, zh: (s) => `${s} 秒前更新` },
  trams: { th: (n) => `รถให้บริการ ${n} คัน`, en: (n) => `${n} tram(s) running`, zh: (n) => `${n} 辆运行中` },
  back: { th: "กลับ", en: "Back", zh: "返回" },
};

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M224 128a8 8 0 0 1-8 8H59.31l58.35 58.34a8 8 0 0 1-11.32 11.32l-72-72a8 8 0 0 1 0-11.32l72-72a8 8 0 0 1 11.32 11.32L59.31 120H216a8 8 0 0 1 8 8" />
  </svg>
);

const TramIcon = () => (
  <svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M184 24H72a32 32 0 0 0-32 32v128a32 32 0 0 0 32 32h8l-14.4 19.2a8 8 0 1 0 12.8 9.6L100 216h56l21.6 28.8a8 8 0 1 0 12.8-9.6L176 216h8a32 32 0 0 0 32-32V56a32 32 0 0 0-32-32M72 40h112a16 16 0 0 1 16 16v64H56V56a16 16 0 0 1 16-16m112 160H72a16 16 0 0 1-16-16v-48h144v48a16 16 0 0 1-16 16m-88-28a12 12 0 1 1-12-12a12 12 0 0 1 12 12m88 0a12 12 0 1 1-12-12a12 12 0 0 1 12 12" />
  </svg>
);

const mins = (sec) => Math.max(1, Math.round(sec / 60));
const STORE_KEY = "zoodio.tram.myStop";

function loadMyStop() {
  try {
    return localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}

export default function TramPage({ lang = "th", onBack, demo = /[?&]demo=1/.test(location.search) }) {
  const { status, trams, perStop, updatedAt, route, config } = useTramLive({ demo });
  const [myStop, setMyStop] = useState(loadMyStop);
  const t = (k, ...a) => (typeof T[k][lang] === "function" ? T[k][lang](...a) : T[k][lang] ?? T[k].th);
  const name = (stop) => stop.n[lang] ?? stop.n.th;

  const pickStop = (id) => {
    const v = id === myStop ? null : id;
    setMyStop(v);
    try {
      v ? localStorage.setItem(STORE_KEY, v) : localStorage.removeItem(STORE_KEY);
    } catch {}
  };

  // รถหลักที่แสดงด้านบน: ถ้าเลือกป้ายไว้ = คันที่ถึงป้ายนั้นเร็วสุด, ไม่งั้น = คันที่ข้อมูลสดสุด
  const mine = perStop.find((p) => p.stop.id === myStop);
  const primary =
    (mine && trams.find((x) => x.id === mine.tramId)) || trams.slice().sort((a, b) => a.ageSec - b.ageSec)[0];

  const stops = route.stops;
  const hasData = !!primary;
  const banner = status === "live" ? null : t(status);
  const freshest = trams.length ? Math.min(...trams.map((x) => x.ageSec)) : null;

  return (
    <div className="page gutter">
      <header className="pagehead">
        <button className="icon-btn" aria-label={t("back")} onClick={onBack}>
          <BackIcon />
        </button>
        <h1>{t("title")}</h1>
      </header>

      {banner && (
        <p className={`tram-status tram-status--${status}`} role="status">
          {banner}
        </p>
      )}

      {hasData && (
        <>
          <section className="tram-now" aria-live="polite">
            <div className="grow">
              <p className="hand">{primary.atStop >= 0 ? t("atStop") : t("heading")}</p>
              <h2>{name(stops[primary.atStop >= 0 ? primary.atStop : primary.next])}</h2>
            </div>
            {primary.atStop < 0 && (
              <div className="pts">
                {primary.etaSec[primary.next] < 45 ? (
                  <span>{t("arriving")}</span>
                ) : (
                  <>
                    <b>{mins(primary.etaSec[primary.next])}</b>
                    <span>{t("min")}</span>
                  </>
                )}
              </div>
            )}
          </section>
          <div
            className="tram-bar"
            role="img"
            aria-label={`${name(stops[primary.prev])} → ${name(stops[primary.next])}`}
          >
            <i style={{ width: `${Math.round((primary.atStop >= 0 ? 0 : primary.progress) * 100)}%` }} />
          </div>
          <div className="tram-ends small">
            <span>{name(stops[primary.prev])}</span>
            <span>{name(stops[primary.next])}</span>
          </div>
        </>
      )}

      {mine && mine.etaSec != null && (
        <p className="tram-mine">
          {t("nextAtMine")} <b>{mine.etaSec < 45 ? t("arriving") : `${mins(mine.etaSec)} ${t("min")}`}</b>
        </p>
      )}

      <h2 className="sec">{t("stopsTitle")}</h2>
      <p className="small">{t("headway", config)}</p>
      {!myStop && hasData && <p className="small">{t("tapHint")}</p>}

      <ol className="line">
        {perStop.length
          ? perStop.map(({ stop, etaSec, index }) => {
              const tramHere = trams.find((x) => x.atStop === index || (x.atStop < 0 && x.prev === index));
              const atStop = tramHere && tramHere.atStop === index;
              return (
                <li
                  key={stop.id}
                  className={[tramHere ? "here" : "", stop.id === myStop ? "tram-mystop" : ""].join(" ").trim()}
                >
                  <button type="button" className="tram-stopbtn" onClick={() => pickStop(stop.id)} aria-pressed={stop.id === myStop}>
                    <span className="grow">
                      <strong>{name(stop)}</strong>
                      {tramHere && (
                        <em>
                          <TramIcon />
                          {t("here")}
                        </em>
                      )}
                      {stop.id === myStop && <em className="tram-mytag">{t("myStop")}</em>}
                    </span>
                    <span className="small">
                      {atStop ? t("hereNow") : tramHere ? t("justLeft") : etaSec < 45 ? t("arriving") : `${mins(etaSec)} ${t("min")}`}
                    </span>
                  </button>
                </li>
              );
            })
          : stops.map((stop) => (
              <li key={stop.id}>
                <span className="grow">
                  <strong>{name(stop)}</strong>
                </span>
              </li>
            ))}
      </ol>

      {hasData && (
        <p className="small">
          {t("trams", trams.length)}
          {freshest != null && status !== "demo" ? ` · ${t("updated", Math.round(freshest))}` : ""}
        </p>
      )}
    </div>
  );
}
