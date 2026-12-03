// สร้าง docs/UI-CONTRACT.md: แต่ละไฟล์หน้าตาใน src/ui ใช้ข้อมูล/ปุ่มอะไรจากระบบบ้าง
// ใช้ตอนออกแบบ UI ใหม่ — ค่าทั้งหมดนี้มาจาก renderVals() ใน src/app/component.js
// ใช้:  node scripts/ui-contract.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import path from "node:path";
import { ROOT, SRC } from "./build.mjs";

const UI = path.join(SRC, "ui");
const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) files.push(p);
  }
})(UI);
files.sort();

function analyse(text) {
  const loops = {}; // alias -> list name
  for (const m of text.matchAll(/<sc-for\s+list="\{\{\s*([\w.]+)\s*\}\}"\s+as="(\w+)"/g)) loops[m[2]] = m[1];
  const actions = new Set(), data = new Set(), texts = new Set(), items = {};
  for (const m of text.matchAll(/(sc-camel-on-[\w-]+|ref)="\{\{\s*([\w.]+)\s*\}\}"/g)) {
    const [root, ...rest] = m[2].split(".");
    if (loops[root]) (items[root] ||= new Set()).add(rest.join(".") + " (กด)");
    else actions.add(m[2]);
  }
  for (const m of text.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)) {
    const [root, ...rest] = m[1].split(".");
    if (root === "true" || root === "false") continue;
    if (root === "t") { texts.add(rest.join(".")); continue; }
    if (loops[root]) { if (rest.length && !(items[root] && items[root].has(rest.join(".") + " (กด)"))) (items[root] ||= new Set()).add(rest.join(".")); continue; }
    if (!actions.has(m[1])) data.add(m[1]);
  }
  return { loops, actions, data, texts, items };
}

let md = `# UI contract — ข้อมูลที่ "ระบบ" ส่งให้ "หน้าตา"

ไฟล์นี้สร้างอัตโนมัติด้วย \`node scripts/ui-contract.mjs\` จากไฟล์ใน \`src/ui/\` — อย่าแก้ด้วยมือ

**หลักการ:** หน้าตา (src/ui) ใช้ได้เฉพาะค่าที่ระบบเตรียมให้ผ่าน \`renderVals()\` ใน \`src/app/component.js\`
- \`{{ ชื่อ }}\` = ข้อมูลที่แสดง · \`sc-camel-on-click="{{ ชื่อ }}"\` = การกระทำ (ฟังก์ชันที่ระบบเตรียมไว้)
- \`{{ t.ชื่อ }}\` = ข้อความแปลภาษา (ไทย/อังกฤษ/จีน/...) อยู่ใน \`S\`, \`S4\` ใน component.js
- \`<sc-if value="{{ x }}">\` แสดงเมื่อ x เป็นจริง · \`<sc-for list="{{ รายการ }}" as="i">\` วนรายการ
- ต้องการข้อมูลใหม่ที่ไม่มีในรายการนี้ → ให้ทีมระบบเพิ่มใน \`renderVals()\` ก่อน

`;
for (const f of files) {
  const rel = path.relative(SRC, f).replace(/\\/g, "/");
  const a = analyse(readFileSync(f, "utf8"));
  if (!a.data.size && !a.actions.size && !a.texts.size && !Object.keys(a.loops).length) continue;
  md += `\n## \`src/${rel}\`\n\n`;
  if (a.data.size) md += `- **ข้อมูล:** ${[...a.data].sort().map((x) => "`" + x + "`").join(", ")}\n`;
  if (a.actions.size) md += `- **การกระทำ:** ${[...a.actions].sort().map((x) => "`" + x + "`").join(", ")}\n`;
  for (const [alias, list] of Object.entries(a.loops)) {
    const fields = a.items[alias] ? [...a.items[alias]].sort().map((x) => "`" + x + "`").join(", ") : "—";
    md += `- **รายการ \`${list}\`** (แต่ละรายการ = \`${alias}\`): ${fields}\n`;
  }
  if (a.texts.size) md += `- **ข้อความ (t.):** ${[...a.texts].sort().map((x) => "`" + x + "`").join(", ")}\n`;
}
mkdirSync(path.join(ROOT, "docs"), { recursive: true });
writeFileSync(path.join(ROOT, "docs", "UI-CONTRACT.md"), md);
console.log("สร้าง docs/UI-CONTRACT.md แล้ว (" + files.length + " ไฟล์)");
