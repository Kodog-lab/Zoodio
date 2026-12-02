// ส่ง SMS รหัส OTP
// SMS_PROVIDER = "twilio"  → ใช้ TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM
//              = "webhook" → POST {to, text} ไปที่ SMS_WEBHOOK_URL (ใส่ SMS_WEBHOOK_TOKEN เป็น Bearer ได้)
//                             ใช้ต่อกับผู้ให้บริการ SMS ไทยผ่านตัวกลางของคุณเอง
//              = "log"     → ไม่ส่งจริง พิมพ์ลง log (ใช้ตอนพัฒนาเท่านั้น)
import { HttpError } from "./http.mjs";

let fetchImpl = (...a) => fetch(...a);
export const setSmsFetch = (f) => { fetchImpl = f; };

export async function sendSms(to, text) {
  const provider = process.env.SMS_PROVIDER || (process.env.ZOODIO_DEV === "1" ? "log" : "");
  if (provider === "log") {
    console.log(`[sms:log] to=${to} text=${text}`);
    return { provider };
  }
  if (provider === "twilio") {
    const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN, from = process.env.TWILIO_FROM;
    if (!sid || !tok || !from) throw new HttpError(500, "server_not_configured", { missing: "TWILIO_*" });
    const res = await fetchImpl(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: { authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64"), "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: to, From: from, Body: text }),
    });
    if (!res.ok) throw new HttpError(502, "sms_failed");
    return { provider };
  }
  if (provider === "webhook") {
    const url = process.env.SMS_WEBHOOK_URL;
    if (!url) throw new HttpError(500, "server_not_configured", { missing: "SMS_WEBHOOK_URL" });
    const headers = { "content-type": "application/json" };
    if (process.env.SMS_WEBHOOK_TOKEN) headers.authorization = "Bearer " + process.env.SMS_WEBHOOK_TOKEN;
    const res = await fetchImpl(url, { method: "POST", headers, body: JSON.stringify({ to, text }) });
    if (!res.ok) throw new HttpError(502, "sms_failed");
    return { provider };
  }
  throw new HttpError(500, "server_not_configured", { missing: "SMS_PROVIDER" });
}
