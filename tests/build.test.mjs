// เทสการแยก UI/ระบบ: public/index.html ต้องประกอบจาก src/ ได้และตรงกับที่ commit ไว้
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build, OUT, expand } from "../scripts/build.mjs";

test("public/index.html ตรงกับ src/ (ลืมรัน node scripts/build.mjs หรือเปล่า)", () => {
  assert.equal(readFileSync(OUT, "utf8"), build(), "แก้ src/ แล้วต้องรัน: node scripts/build.mjs");
});

test("ประกอบครบ: ไม่มี include ค้าง มีทุกหน้าจอ และมีระบบ (class Component)", () => {
  const html = build();
  assert.doesNotMatch(html, /<!--#include /);
  for (const flag of ["isLanding", "isOtp", "isHome", "isMap", "isSettings", "isStory", "isShows", "isCheckin", "isRewards", "isTram", "isDriver", "isRoutes", "showTabbar", "hasToast"]) {
    assert.ok(html.includes(`{{ ${flag} }}`), "หายไป: " + flag);
  }
  assert.match(html, /class Component extends DCLogic/);
  assert.equal((html.match(/<x-dc>/g) || []).length, 1);
});

test("ระบบย่อยทุกไฟล์ถูกรวมเข้า class Component ครบ และไม่มี //#include ค้าง", () => {
  const js = expand("app/component.js");
  assert.doesNotMatch(js, /^\/\/#include /m);
  for (const sys of ["state", "data", "strings", "language", "auth", "backend", "checkin-rewards", "live-data", "map-navigation", "tram", "story-voice", "view"]) {
    assert.ok(js.includes(readFileSync(new URL(`../src/app/systems/${sys}.js`, import.meta.url), "utf8").split("\n")[0]), "ไม่ได้รวม: " + sys);
  }
  // ตรวจไวยากรณ์ JS ของ class ที่ประกอบแล้ว (DCLogic เป็นคลาสว่างแทน)
  assert.doesNotThrow(() => new Function("DCLogic", "window", js + "\nreturn Component;"));
});

test("include ไฟล์ที่ไม่มีอยู่ → แจ้งชื่อไฟล์ชัดเจน", () => {
  assert.throws(() => expand("ui/screens/ไม่มีไฟล์นี้.html"), /ไม่พบไฟล์/);
});
