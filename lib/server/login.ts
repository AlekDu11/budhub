import { randomBytes } from "node:crypto";
import { db } from "./db";

/** One-time login codes for «Увійти через Telegram» on phones: the site creates a code, the bot confirms it after the user shares their number. Valid 15 minutes. */
export async function newToken() {
  const t = randomBytes(18).toString("base64url");
  const q = await db();
  await q`delete from login_tokens where created_at < now() - interval '1 day'`;
  await q`insert into login_tokens (token) values (${t})`;
  return t;
}
export async function confirmToken(t: string, customerId: number) {
  const q = await db();
  const r = (await q`update login_tokens set customer_id = ${customerId} where token = ${t} and customer_id is null and created_at > now() - interval '15 minutes' returning token`) as unknown[];
  return r.length > 0;
}
/** Customer id once the bot confirmed the code, else 0. */
export async function tokenCustomer(t: string) {
  if (!/^[\w-]{20,40}$/.test(t)) return 0;
  const q = await db();
  const r = (await q`select customer_id from login_tokens where token = ${t} and created_at > now() - interval '15 minutes'`) as { customer_id: number | null }[];
  return r[0]?.customer_id ?? 0;
}
