// Netlify Function: API หลักของ ZOODIO (ยกเว้น /api/tram ซึ่งอยู่ใน tram.mjs)
import { HttpError, json } from "../lib/http.mjs";
import { otpRequest, otpVerify, oauthStart, oauthCallback } from "../lib/auth.mjs";
import { getMe, checkin, redeem, deleteMe } from "../lib/member.mjs";
import { getLive } from "../lib/live.mjs";
import { story } from "../lib/story.mjs";
import { translateUi } from "../lib/i18n.mjs";
import {
  staffLogin, staffLookup, staffUseCoupon, staffSetCrowd, staffSetAnimal, staffSetShow, staffSetNotice, staffSigns, staffAudit,
} from "../lib/staff.mjs";

const routes = [
  ["GET", /^\/api\/live$/, getLive],
  ["POST", /^\/api\/auth\/otp\/request$/, otpRequest],
  ["POST", /^\/api\/auth\/otp\/verify$/, otpVerify],
  ["GET", /^\/api\/auth\/oauth\/(google|line)\/start$/, oauthStart],
  ["GET", /^\/api\/auth\/oauth\/(google|line)\/callback$/, oauthCallback],
  ["GET", /^\/api\/me$/, getMe],
  ["DELETE", /^\/api\/me$/, deleteMe],
  ["POST", /^\/api\/checkin$/, checkin],
  ["POST", /^\/api\/redeem$/, redeem],
  ["POST", /^\/api\/story$/, story],
  ["POST", /^\/api\/translate$/, translateUi],
  ["GET", /^\/api\/staff\/login$/, staffLogin],
  ["GET", /^\/api\/staff\/lookup$/, staffLookup],
  ["POST", /^\/api\/staff\/use$/, staffUseCoupon],
  ["PUT", /^\/api\/staff\/crowd$/, staffSetCrowd],
  ["PUT", /^\/api\/staff\/animal$/, staffSetAnimal],
  ["PUT", /^\/api\/staff\/show$/, staffSetShow],
  ["PUT", /^\/api\/staff\/notice$/, staffSetNotice],
  ["GET", /^\/api\/staff\/signs$/, staffSigns],
  ["GET", /^\/api\/staff\/audit$/, staffAudit],
];

export async function handle(req) {
  const path = new URL(req.url).pathname.replace(/\/$/, "");
  let pathMatched = false;
  for (const [method, re, fn] of routes) {
    const m = re.exec(path);
    if (!m) continue;
    pathMatched = true;
    if (method !== req.method) continue;
    try {
      return await fn(req, ...m.slice(1));
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.code, ...e.extra }, e.status, e.extra.retryAfterSec ? { "retry-after": String(e.extra.retryAfterSec) } : {});
      console.error("api error", path, e);
      return json({ error: "server_error" }, 500);
    }
  }
  return json({ error: pathMatched ? "method_not_allowed" : "not_found" }, pathMatched ? 405 : 404);
}

export default handle;

export const config = {
  path: ["/api/live", "/api/auth/*", "/api/me", "/api/checkin", "/api/redeem", "/api/story", "/api/translate", "/api/staff/*"],
};
