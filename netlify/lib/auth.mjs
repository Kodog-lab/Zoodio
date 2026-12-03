// ล็อกอิน: OTP ทางเบอร์โทร และ OAuth (Google / LINE)
import { openStore } from "./store.mjs";
import { HttpError, json, redirect, readJson, clientIp, siteUrl, getCookie, str } from "./http.mjs";
import { otpCode, sha256, secret, safeEqual, signToken, verifyToken, randomId } from "./crypto.mjs";
import { rateLimit } from "./ratelimit.mjs";
import { sendSms } from "./sms.mjs";
import { findOrCreateUser, issueSession, publicUser } from "./users.mjs";

const OTP_TTL_SEC = 300;
const OTP_MAX_TRIES = 5;

// เบอร์มือถือไทย → +66XXXXXXXXX
export function normalizePhone(input) {
  let d = String(input || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+66")) d = d.slice(3);
  else if (d.startsWith("66") && d.length === 11) d = d.slice(2);
  else if (d.startsWith("0")) d = d.slice(1);
  if (!/^[689]\d{8}$/.test(d)) return null;
  return "+66" + d;
}

// OTP_TEST_NUMBERS = "0800000001,0800000002" (ไม่ตั้ง = ไม่มีเบอร์ทดสอบ)
const testNumbers = () => (process.env.OTP_TEST_NUMBERS || "").split(",").map(normalizePhone).filter(Boolean);

export async function otpRequest(req) {
  const body = await readJson(req);
  const phone = normalizePhone(body.phone);
  if (!phone) throw new HttpError(400, "bad_phone");
  const ph = sha256(phone + "|" + secret());
  await rateLimit("otp-ip:" + clientIp(req), 20, 3600);
  await rateLimit("otp-phone-min:" + ph, 1, 60);
  await rateLimit("otp-phone-hour:" + ph, 5, 3600);
  const code = otpCode();
  const s = await openStore("otp");
  await s.setJSON(ph, { codeHash: sha256(code + "|" + ph), exp: Date.now() + OTP_TTL_SEC * 1000, tries: 0 });
  // เบอร์ทดสอบ (OTP_TEST_NUMBERS) ไม่ส่ง SMS แต่แสดงรหัสบนหน้าจอ — ใช้ทดสอบบนเว็บจริงก่อนมีผู้ให้บริการ SMS
  const isTestNumber = testNumbers().includes(phone);
  if (!isTestNumber) await sendSms(phone, `รหัสเข้าสู่ระบบ ZOODIO: ${code} (ใช้ได้ 5 นาที) ห้ามบอกรหัสนี้กับผู้อื่น`);
  const res = { ok: true, expiresInSec: OTP_TTL_SEC };
  // โหมดพัฒนาในเครื่อง หรือเบอร์ทดสอบ: ส่งรหัสกลับมาให้ทดสอบได้โดยไม่ต้องมี SMS จริง
  if (isTestNumber || (process.env.ZOODIO_DEV === "1" && process.env.OTP_DEV_ECHO === "1")) res.devCode = code;
  return json(res);
}

export async function otpVerify(req) {
  const body = await readJson(req);
  const phone = normalizePhone(body.phone);
  const code = str(body.code, 6);
  if (!phone || !/^\d{6}$/.test(code)) throw new HttpError(400, "bad_input");
  if (body.consent !== true) throw new HttpError(400, "consent_required");
  const ph = sha256(phone + "|" + secret());
  const s = await openStore("otp");
  const rec = await s.get(ph);
  if (!rec || rec.exp < Date.now()) throw new HttpError(400, "otp_expired");
  if (rec.tries >= OTP_MAX_TRIES) { await s.delete(ph); throw new HttpError(429, "otp_too_many_tries"); }
  if (!safeEqual(rec.codeHash, sha256(code + "|" + ph))) {
    rec.tries += 1;
    await s.setJSON(ph, rec);
    throw new HttpError(400, "otp_wrong", { triesLeft: OTP_MAX_TRIES - rec.tries });
  }
  await s.delete(ph);
  const { user, created } = await findOrCreateUser("phone:" + phone, {
    provider: "phone",
    phoneLast4: phone.slice(-4),
    consentAt: new Date().toISOString(),
  });
  return json({ token: issueSession(user.uid), user: publicUser(user), created });
}

// ===== OAuth =====
const PROVIDERS = {
  google: {
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    profile: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid profile",
    env: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    pick: (p) => ({ sub: p.sub, name: p.given_name || p.name || "" }),
  },
  line: {
    authorize: "https://access.line.me/oauth2/v2.1/authorize",
    token: "https://api.line.me/oauth2/v2.1/token",
    profile: "https://api.line.me/v2/profile",
    scope: "profile openid",
    env: ["LINE_CHANNEL_ID", "LINE_CHANNEL_SECRET"],
    pick: (p) => ({ sub: p.userId, name: p.displayName || "" }),
  },
};

let oauthFetch = (...a) => fetch(...a);
export const setOAuthFetch = (f) => { oauthFetch = f; };

function providerConfig(name) {
  const p = PROVIDERS[name];
  if (!p) throw new HttpError(404, "unknown_provider");
  const id = process.env[p.env[0]], sec = process.env[p.env[1]];
  if (!id || !sec) throw new HttpError(503, "provider_not_configured", { provider: name });
  return { ...p, clientId: id, clientSecret: sec };
}

const cookieName = "zd_oauth";

export async function oauthStart(req, provider) {
  const p = providerConfig(provider);
  const url = new URL(req.url);
  if (url.searchParams.get("consent") !== "1") return redirect("/#login_error=consent_required");
  const nonce = randomId(16);
  const state = signToken({ t: "o", p: provider, n: nonce, c: 1 }, 600);
  const redirectUri = `${siteUrl(req)}/api/auth/oauth/${provider}/callback`;
  const auth = new URL(p.authorize);
  const params = { response_type: "code", client_id: p.clientId, redirect_uri: redirectUri, scope: p.scope, state };
  // LINE: ชวนเพิ่มเพื่อน LINE OA ระหว่างล็อกอิน (ต้องผูก OA กับ LINE Login channel ก่อน ไม่งั้น LINE จะไม่แสดง)
  //   LINE_BOT_PROMPT = normal (ค่าเริ่มต้น: มีช่องติ๊กเพิ่มเพื่อนในหน้ายินยอม) | aggressive (เปิดหน้าชวนเพิ่มเพื่อนหลังยินยอม) | off
  if (provider === "line") {
    const bp = (process.env.LINE_BOT_PROMPT || "normal").toLowerCase();
    if (bp === "normal" || bp === "aggressive") params.bot_prompt = bp;
  }
  auth.search = new URLSearchParams(params).toString();
  return redirect(auth.toString(), {
    "set-cookie": `${cookieName}=${nonce}; Path=/api/auth; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
  });
}

export async function oauthCallback(req, provider) {
  const clear = { "set-cookie": `${cookieName}=; Path=/api/auth; Max-Age=0; HttpOnly; Secure; SameSite=Lax` };
  const fail = (why) => redirect("/#login_error=" + why, clear);
  let p;
  try { p = providerConfig(provider); } catch { return fail("provider_not_configured"); }
  const url = new URL(req.url);
  if (url.searchParams.get("error")) return fail("cancelled");
  const st = verifyToken(url.searchParams.get("state") || "");
  const nonce = getCookie(req, cookieName);
  if (!st || st.t !== "o" || st.p !== provider || !nonce || !safeEqual(nonce, st.n)) return fail("bad_state");
  const code = url.searchParams.get("code");
  if (!code) return fail("no_code");
  try {
    const redirectUri = `${siteUrl(req)}/api/auth/oauth/${provider}/callback`;
    const tok = await oauthFetch(p.token, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri, client_id: p.clientId, client_secret: p.clientSecret }),
    });
    if (!tok.ok) return fail("token_failed");
    const { access_token } = await tok.json();
    const prof = await oauthFetch(p.profile, { headers: { authorization: "Bearer " + access_token } });
    if (!prof.ok) return fail("profile_failed");
    const info = p.pick(await prof.json());
    if (!info.sub) return fail("profile_failed");
    const { user } = await findOrCreateUser(`oauth:${provider}:${info.sub}`, {
      provider,
      name: String(info.name).slice(0, 60),
      consentAt: st.c ? new Date().toISOString() : null,
    });
    // ส่งโทเคนผ่าน # (ไม่ถูกส่งไปที่ server / ไม่ติด log)
    return redirect("/#login=" + issueSession(user.uid), clear);
  } catch (e) {
    console.error("oauth callback error", e);
    return fail("server_error");
  }
}

export function providersAvailable() {
  return Object.fromEntries(Object.entries(PROVIDERS).map(([k, v]) => [k, v.env.every((e) => !!process.env[e])]));
}
