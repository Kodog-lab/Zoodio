// ที่เก็บข้อมูลแบบ key/value
// - บน Netlify: ใช้ Netlify Blobs
// - ตอนพัฒนาในเครื่อง: ตั้ง ZOODIO_DEV_STORE=<โฟลเดอร์> จะเก็บเป็นไฟล์ JSON
// - ตอนเทส: เรียก useMemoryStore() ใช้หน่วยความจำ
import { promises as fs } from "node:fs";
import path from "node:path";

let override = null;

export function useMemoryStore() {
  const stores = new Map();
  override = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return {
      async get(key) { return m.has(key) ? JSON.parse(m.get(key)) : null; },
      async setJSON(key, value) { m.set(key, JSON.stringify(value)); },
      async delete(key) { m.delete(key); },
      async list({ prefix = "" } = {}) { return { blobs: [...m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
    };
  };
  return stores;
}

function fileStore(dir, name) {
  const base = path.join(dir, name);
  const file = (key) => path.join(base, encodeURIComponent(key) + ".json");
  return {
    async get(key) {
      try { return JSON.parse(await fs.readFile(file(key), "utf8")); } catch (e) { if (e.code === "ENOENT") return null; throw e; }
    },
    async setJSON(key, value) {
      await fs.mkdir(base, { recursive: true });
      const tmp = file(key) + "." + process.pid + ".tmp";
      await fs.writeFile(tmp, JSON.stringify(value));
      await fs.rename(tmp, file(key));
    },
    async delete(key) { await fs.rm(file(key), { force: true }); },
    async list({ prefix = "" } = {}) {
      let names = [];
      try { names = await fs.readdir(base); } catch (e) { if (e.code !== "ENOENT") throw e; }
      const keys = names.filter((n) => n.endsWith(".json")).map((n) => decodeURIComponent(n.slice(0, -5)));
      return { blobs: keys.filter((k) => k.startsWith(prefix)).map((key) => ({ key })) };
    },
  };
}

export async function openStore(name) {
  if (override) return override(name);
  if (process.env.ZOODIO_DEV_STORE) return fileStore(process.env.ZOODIO_DEV_STORE, name);
  const { getStore } = await import("@netlify/blobs");
  const s = getStore({ name, consistency: "strong" });
  return {
    get: (key) => s.get(key, { type: "json" }),
    setJSON: (key, value) => s.setJSON(key, value),
    delete: (key) => s.delete(key),
    list: (opts) => s.list(opts),
  };
}
