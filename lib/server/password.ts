import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { db } from "./db";

const run = promisify(scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;

/** Password stored as «scrypt$salt$hash» — never the password itself. */
export async function hashPassword(p: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64url")}$${(await run(p, salt, 32)).toString("base64url")}`;
}
export async function checkPassword(p: string, stored: string) {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const a = await run(p, Buffer.from(salt, "base64url"), 32);
  const b = Buffer.from(hash, "base64url");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** «+38 (067) 123-45-67», «0671234567» → «+380671234567»; an email → lower case. Empty when neither. */
export function parseLogin(raw: string): { email: string; phone: string } {
  const v = raw.trim();
  if (v.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? { email: v.toLowerCase().slice(0, 120), phone: "" } : { email: "", phone: "" };
  let d = v.replace(/\D/g, "");
  if (d.length === 10 && d.startsWith("0")) d = `38${d}`;
  if (d.length === 9) d = `380${d}`;
  return d.length >= 11 && d.length <= 15 ? { email: "", phone: `+${d}` } : { email: "", phone: "" };
}

/** After 5 wrong passwords for the same login, that login waits 15 minutes. */
export async function blocked(key: string) {
  const q = await db();
  const r = (await q`select 1 from login_fails where key = ${key} and until > now()`) as unknown[];
  return r.length > 0;
}
export async function failed(key: string) {
  const q = await db();
  await q`insert into login_fails (key, n) values (${key}, 1) on conflict (key) do update set
    n = case when login_fails.until < now() then 1 else login_fails.n + 1 end,
    until = case when login_fails.until < now() then null when login_fails.n + 1 >= 5 then now() + interval '15 minutes' else login_fails.until end`;
}
export async function cleared(key: string) {
  const q = await db();
  await q`delete from login_fails where key = ${key}`;
}
