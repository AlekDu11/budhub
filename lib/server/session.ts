import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/** Signed login cookie: customer id + expiry. The key comes from the bot token, so no extra secret is needed. */
const NAME = "diya_s";
const key = () => createHmac("sha256", process.env.TELEGRAM_BOT_TOKEN || process.env.DATABASE_URL || "dev").update("session").digest();
const sign = (v: string) => createHmac("sha256", key()).update(v).digest("base64url");

/** crossSite: the Telegram Mini App on desktop/web shows the site inside an iframe, which only keeps SameSite=None cookies. */
export async function startSession(id: number, crossSite = false) {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 90;
  const v = `${id}.${exp}`;
  (await cookies()).set(NAME, `${v}.${sign(v)}`, { httpOnly: true, secure: true, sameSite: crossSite ? "none" : "lax", path: "/", maxAge: 60 * 60 * 24 * 90 });
}
export async function endSession() { (await cookies()).delete(NAME); }

/** Logged-in customer id, or 0. */
export async function sessionId() {
  const c = (await cookies()).get(NAME)?.value ?? "";
  const [id, exp, sig] = c.split(".");
  if (!id || !exp || !sig) return 0;
  const good = sign(`${id}.${exp}`);
  if (good.length !== sig.length || !timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return 0;
  if (!(Number(exp) > Date.now() / 1000)) return 0;
  // a client blocked in the CRM is logged out everywhere at once
  try {
    const { db } = await import("./db");
    const q = await db();
    const r = (await q`select blocked from customers where id = ${Number(id)}`) as { blocked: boolean }[];
    if (r[0]?.blocked) return 0;
  } catch { /* no database: keep the session */ }
  return Number(id);
}
