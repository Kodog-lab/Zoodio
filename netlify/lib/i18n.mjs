// แปลข้อความในแอปเป็นภาษาเพิ่มเติม (ญี่ปุ่น เกาหลี เวียดนาม ฯลฯ) ด้วย Claude ฝั่ง server
// POST /api/translate  { lang: "Japanese", strings: ["...", ...] }  → { strings: [...] }
// - รับเฉพาะภาษาในรายการ (LANGS) และจำกัดขนาด กันเอาไปใช้แปลข้อความอื่น
// - เก็บผลแปลไว้ (cache) ตามภาษา + ชุดข้อความ: คนต่อไปที่เลือกภาษาเดียวกันได้ทันที ไม่เสียค่า AI ซ้ำ
import { HttpError, json, readJson, str, clientIp } from "./http.mjs";
import { openStore } from "./store.mjs";
import { sha256 } from "./crypto.mjs";
import { rateLimit } from "./ratelimit.mjs";
import { LANGS, askClaude, parseStringArray, countDailyAi } from "./story.mjs";

const MAX_ITEMS = 30;
const MAX_ITEM_LEN = 400;
const MAX_TOTAL = 8000;

export function checkTranslateBody(body) {
  const lang = str(body.lang, 40);
  if (!LANGS.includes(lang)) throw new HttpError(400, "bad_lang");
  const strings = Array.isArray(body.strings) ? body.strings : null;
  if (!strings || !strings.length || strings.length > MAX_ITEMS) throw new HttpError(400, "bad_input");
  if (!strings.every((s) => typeof s === "string" && s.length > 0 && s.length <= MAX_ITEM_LEN)) throw new HttpError(400, "bad_input");
  if (strings.reduce((n, s) => n + s.length, 0) > MAX_TOTAL) throw new HttpError(400, "bad_input");
  return { lang, strings };
}

export async function translateUi(req) {
  const { lang, strings } = checkTranslateBody(await readJson(req, 40000));
  const store = await openStore("i18n");
  const key = sha256(lang + "|" + JSON.stringify(strings));
  const cached = await store.get(key);
  if (cached && Array.isArray(cached.strings)) return json({ strings: cached.strings, cached: true });

  await rateLimit("translate-ip:" + clientIp(req), 120, 3600);
  await countDailyAi();
  const text = await askClaude({
    max_tokens: 6000,
    system: "You translate the interface of a family-friendly zoo guide app (Khao Kheow Open Zoo, Thailand). Reply with only a JSON array of strings, one per input item, in the same order, no markdown.",
    messages: [{
      role: "user",
      content: `Translate every item of this JSON array from English into ${lang}. Keep placeholders such as {n} {p} {a} {b} exactly; keep emoji, numbers and times; keep ZOODIO, QR, GPS, LINE, Google, WeChat and Flying Parade unchanged. Return exactly ${strings.length} strings.\n\n${JSON.stringify(strings)}`,
    }],
  });
  const out = parseStringArray(text, strings.length);
  await store.setJSON(key, { lang, strings: out, at: new Date().toISOString() });
  return json({ strings: out, cached: false });
}
