// "ฟังสัตว์เล่าเรื่อง" — ตัวกลางเรียก Claude API (กุญแจ API อยู่ฝั่ง server เท่านั้น)
// env: ANTHROPIC_API_KEY, STORY_DAILY_LIMIT (ค่าเริ่มต้น 2000 ครั้ง/วัน)
// prompt สร้างที่ server ทั้งหมด — client ส่งได้แค่ชื่อสัตว์ ภาษา และข้อความเด็ก กันการเอาไปใช้ทำอย่างอื่น
import { HttpError, json, readJson, str, clientIp } from "./http.mjs";
import { placeById, STORY_PLACES, dayKey } from "./catalog.mjs";
import { rateLimit } from "./ratelimit.mjs";

const MODEL = "claude-opus-5-5";

let clientFactory = async () => {
  if (!process.env.ANTHROPIC_API_KEY) throw new HttpError(503, "ai_not_configured");
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  return new Anthropic();
};
export const setStoryClientFactory = (f) => { clientFactory = f; };

const LANGS = ["Thai", "English", "Simplified Chinese", "Russian", "Arabic", "Japanese", "Korean", "Vietnamese", "Lao", "Khmer", "Burmese", "Malay", "Indonesian", "Hindi", "French", "German", "Spanish", "Italian", "Portuguese", "Turkish", "Hebrew"];

// นิสัยของสัตว์แต่ละตัวในโหมดคุยกับเด็ก (ให้ตรงกับเสียง ANIMAL_VOICE ใน public/index.html)
const PERSONA = {
  moodeng: "Your personality: a bouncy, cheeky baby pygmy hippo who loves splashing and snacks; you start with a happy little sound like 'Pop!'. In Thai you call yourself หนู.",
  penguin: "Your personality: a cheerful, chatty penguin speaking for your whole waddle (use 'we'); you love fish and showing off your swimming.",
  elephant: "Your personality: a gentle, patient big friend who is proud of your clever trunk and loves water play.",
  tiger: "Your personality: you act a little fierce with a 'Grr!' but you are really friendly and reassuring, never scary.",
  lemur: "Your personality: a playful, curious lemur who loves sunbathing and chatting with your troop.",
  africa: "Your personality: a calm, kind giraffe who looks at everything from up high and speaks softly.",
};

export function buildRequest(body) {
  const place = placeById(str(body.placeId, 30));
  if (!place || !STORY_PLACES.includes(place.id)) throw new HttpError(400, "bad_place");
  const lang = str(body.lang, 40);
  if (!LANGS.includes(lang)) throw new HttpError(400, "bad_lang");

  if (body.mode === "translate") {
    const paras = Array.isArray(body.paragraphs) ? body.paragraphs.slice(0, 6).map((p) => str(p, 800)).filter(Boolean) : [];
    if (!paras.length) throw new HttpError(400, "bad_input");
    return {
      max_tokens: 4000,
      system: "You translate short texts for a children's zoo guide app. Reply with only a JSON array of strings, one per input paragraph, in the same order.",
      messages: [{ role: "user", content: `Translate these ${paras.length} short first-person paragraphs, told by a zoo animal to a young child, into ${lang}. Keep them warm, simple and accurate.\n${JSON.stringify(paras)}` }],
      parse: "array",
    };
  }

  if (body.mode === "chat") {
    const history = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const msgs = history
      .map((m) => ({ role: m && m.role === "assistant" ? "assistant" : "user", content: str(m && m.content, 600) }))
      .filter((m) => m.content);
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") throw new HttpError(400, "bad_input");
    if (msgs[0].role !== "user") msgs.unshift({ role: "user", content: "Please tell me about yourself." });
    const persona = PERSONA[place.id] || "";
    const thaiStyle = lang === "Thai"
      ? " In Thai, sound like a cute cartoon animal: friendly end particles such as นะ, จ้า or เลย, and playful sound words (for example งั่ม ๆ, จ๋อม, เตาะแตะ) where they fit naturally."
      : "";
    return {
      max_tokens: 2000,
      system: `You are ${place.en}, an animal living at Khao Kheow Open Zoo in Chonburi, Thailand. Talk in the first person to a child aged 5-10. ${persona} Answer in ${lang} in 2-3 short, warm, playful sentences that are fun to hear read aloud.${thaiStyle} Stay factual about your species; if you are not sure, say so kindly. Keep the conversation about animals, nature and the zoo, and gently steer back if asked about anything else. Use at most one emoji.`,
      messages: msgs,
      parse: "text",
    };
  }
  throw new HttpError(400, "bad_mode");
}

export { LANGS };

// เพดานรวมต่อวันของทุกการเรียก AI (เรื่องเล่า + แปลภาษา) — คุมค่าใช้จ่าย
export const countDailyAi = () => rateLimit("story-day:" + dayKey(), Number(process.env.STORY_DAILY_LIMIT || 2000), 86400);

// เรียก Claude แล้วคืนข้อความ (ใช้ร่วมกันทั้งเรื่องเล่าและแปลภาษา)
export async function askClaude({ system, messages, max_tokens }) {
  const client = await clientFactory();
  const msg = await client.beta.messages.create({
    model: MODEL,
    max_tokens,
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages,
  });
  if (msg.stop_reason === "refusal") throw new HttpError(422, "ai_declined");
  const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  if (!text) throw new HttpError(502, "ai_empty");
  return text;
}

export function parseStringArray(text, expectLen) {
  try {
    const arr = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
    if (!Array.isArray(arr) || !arr.every((x) => typeof x === "string")) throw new Error();
    if (expectLen != null && arr.length !== expectLen) throw new Error();
    return arr;
  } catch {
    throw new HttpError(502, "ai_bad_format");
  }
}

export async function story(req) {
  await rateLimit("story-ip:" + clientIp(req), 40, 3600);
  await countDailyAi();
  const r = buildRequest(await readJson(req, 30000));
  const text = await askClaude(r);
  if (r.parse === "array") return json({ paragraphs: parseStringArray(text) });
  return json({ text });
}
