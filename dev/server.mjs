// เซิร์ฟเวอร์สำหรับพัฒนาในเครื่อง: เสิร์ฟหน้าเว็บ + รัน Netlify Functions จริง (เก็บข้อมูลเป็นไฟล์ใน .dev-data)
// ใช้:  node dev/server.mjs   แล้วเปิด http://localhost:8888
// ค่าตั้งต้นสำหรับเครื่องนักพัฒนาอยู่ด้านล่าง เขียนทับได้ด้วยไฟล์ .env.local (KEY=VALUE ทีละบรรทัด)
import http from "node:http";
import { promises as fs, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const webRoot = path.join(root, "public"); // ไฟล์หน้าเว็บที่ deploy (ตรงกับ publish ใน netlify.toml)

const defaults = {
  ZOODIO_DEV: "1",
  ZOODIO_DEV_STORE: path.join(root, ".dev-data"),
  OTP_DEV_ECHO: "1",
  SMS_PROVIDER: "log",
  STAFF_TOKENS: "dev-staff:dev-staff-token",
  TRAM_DRIVER_TOKENS: "TRAM-1:dev-driver-1,TRAM-2:dev-driver-2",
};
const envFile = path.join(root, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m && !line.trim().startsWith("#")) process.env[m[1]] = m[2];
  }
}
for (const [k, v] of Object.entries(defaults)) if (process.env[k] === undefined) process.env[k] = v;

const { handle } = await import("../netlify/functions/api.mjs");
// ประกอบ public/index.html จาก src/ ใหม่ทุกครั้งที่เปิดหน้า — แก้ไฟล์ใน src/ แล้วกดรีเฟรชได้เลย
const { build, OUT } = await import("../scripts/build.mjs");
function rebuild() {
  try {
    const html = build();
    if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== html) writeFileSync(OUT, html);
    return null;
  } catch (e) {
    console.error("[build] " + e.message);
    return e.message;
  }
}
rebuild();
const tram = (await import("../netlify/functions/tram.mjs")).default;

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };

async function toRequest(req, port) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
  headers.set("x-nf-client-connection-ip", req.socket.remoteAddress || "127.0.0.1");
  return new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : body });
}

async function send(res, response) {
  const headers = {};
  response.headers.forEach((v, k) => { headers[k] = v; });
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
}

const port = Number(process.env.PORT || 8888);
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      if (url.pathname === "/api/tram") return send(res, await tram(await toRequest(req, port)));
      if (url.pathname.startsWith("/api/")) return send(res, await handle(await toRequest(req, port)));
      let p = decodeURIComponent(url.pathname);
      if (p === "/") p = "/index.html";
      if (p === "/index.html") {
        const err = rebuild();
        if (err) { res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }); return res.end("ประกอบหน้าไม่สำเร็จ (scripts/build.mjs):\n" + err); }
      }
      const file = path.join(webRoot, p);
      if (!file.startsWith(webRoot + path.sep)) { res.writeHead(403); return res.end(); }
      const data = await fs.readFile(file);
      res.writeHead(200, { "content-type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "cache-control": "no-store" });
      res.end(data);
    } catch (e) {
      if (e.code === "ENOENT") { res.writeHead(404); return res.end("not found"); }
      console.error(e);
      res.writeHead(500); res.end("server error");
    }
  })
  .listen(port, () => console.log(`ZOODIO dev server: http://localhost:${port}  (staff token: ${process.env.STAFF_TOKENS})`));
