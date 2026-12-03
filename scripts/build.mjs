// ประกอบหน้าแอป public/index.html จากไฟล์แยกใน src/
//
//   src/page.html            เปลือกหน้าเว็บ (head, <x-dc>, <script>) — แทบไม่ต้องแก้
//   src/ui/...               หน้าตา: layout, แต่ละหน้าจอ, ส่วนประกอบ, CSS   ← ทีม UI แก้ตรงนี้
//   src/app/component.js     ระบบ/ตรรกะของแอป (class Component) — รวมไฟล์ระบบย่อยใน src/app/systems/  ← ทีมระบบแก้ตรงนี้
//
// ในไฟล์ src ใช้ <!--#include path/จาก/src--> เพื่อแทรกไฟล์อื่น (แทรกตรงตัวอักษร ไม่แก้อะไรเพิ่ม)
// dc-runtime ต้องการทุกอย่างอยู่ในหน้าเดียว จึงต้องประกอบก่อนใช้งาน
//
// ใช้:  node scripts/build.mjs           ประกอบแล้วเขียน public/index.html
//       node scripts/build.mjs --check   แค่ตรวจว่า public/index.html ตรงกับ src (ไม่ตรง = exit 1)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SRC = path.join(ROOT, "src");
export const OUT = path.join(ROOT, "public", "index.html");
const INCLUDE = /<!--#include ([\w./-]+)-->/g;
// ในไฟล์ .js ใช้บรรทัด  //#include app/systems/xxx.js  (ทั้งบรรทัด) — แทนที่ด้วยเนื้อไฟล์
const JS_INCLUDE = /^\/\/#include ([\w./-]+)[ \t]*$/gm;

export function expand(rel, stack = []) {
  if (stack.includes(rel)) throw new Error("include วนซ้ำ: " + stack.concat(rel).join(" → "));
  const file = path.join(SRC, rel);
  if (!file.startsWith(SRC + path.sep)) throw new Error("include ออกนอก src: " + rel);
  if (!existsSync(file)) throw new Error(`ไม่พบไฟล์ ${rel}` + (stack.length ? ` (include จาก ${stack[stack.length - 1]})` : ""));
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  return text
    .replace(JS_INCLUDE, (_, inc) => expand(inc, stack.concat(rel)).replace(/\n$/, ""))
    .replace(INCLUDE, (_, inc) => expand(inc, stack.concat(rel)));
}

export function build() {
  const html = expand("page.html");
  if (!html.includes("<x-dc>") || !html.includes("</x-dc>")) throw new Error("ไม่มี <x-dc> — dc-runtime จะหา template ไม่เจอ");
  if (!/<script[^>]*data-dc-script[^>]*>\s*class Component extends DCLogic/.test(html)) throw new Error("ไม่มี class Component ใน <script data-dc-script>");
  return html;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const html = build();
  if (process.argv.includes("--check")) {
    const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
    if (current !== html) {
      console.error("public/index.html ไม่ตรงกับ src/ — รัน: node scripts/build.mjs");
      process.exit(1);
    }
    console.log("public/index.html ตรงกับ src/ แล้ว");
  } else {
    writeFileSync(OUT, html);
    console.log(`สร้าง public/index.html แล้ว (${Math.round(html.length / 1024)} KB)`);
  }
}
