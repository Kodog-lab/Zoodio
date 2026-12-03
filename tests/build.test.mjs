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

test("include ไฟล์ที่ไม่มีอยู่ → แจ้งชื่อไฟล์ชัดเจน", () => {
  assert.throws(() => expand("ui/screens/ไม่มีไฟล์นี้.html"), /ไม่พบไฟล์/);
});
