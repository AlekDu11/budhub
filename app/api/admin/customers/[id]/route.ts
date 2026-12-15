import { randomInt } from "node:crypto";
import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { hashPassword } from "@/lib/server/password";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** Client card: details, numbers and orders. */
export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const c = ((await q`select id, name, phone, email, tg_user, tg_id is not null as tg, company, edrpou, address, note, city, role, title, blocked, archived,
      pass_hash is not null as has_pass, extract(epoch from created_at) * 1000 as at from customers where id = ${id}`) as Record<string, unknown>[])[0];
  if (!c) return Response.json({ error: "none" }, { status: 404 });
  const orders = await q`select id, total, status, note, jsonb_array_length(lines) as items, inv_no, wb_no, extract(epoch from created_at) * 1000 as at from orders where customer_id = ${id} order by id desc`;
  return Response.json({ customer: c, orders });
}

const words = "сонце ліс річка гора море поле хмара вітер зоря кедр дуб клен".split(" ");
const genPassword = () => `${words[randomInt(words.length)]}${randomInt(1000, 9999)}${words[randomInt(words.length)]}`;

/**
 * Edit the details ({ company, name, phone, email, edrpou, address, note }),
 * { blocked }, { archived }, { anonymize: true }, { password: true } → a new password shown once.
 */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const q = await db();
  const str = (k: string, n = 200) => (typeof b[k] === "string" ? b[k].trim().slice(0, n) : null);
  if (b.password === true) {
    const p = genPassword();
    await q`update customers set pass_hash = ${await hashPassword(p)} where id = ${id}`;
    return Response.json({ ok: true, password: p });
  }
  if (b.anonymize === true) {
    if (s.role !== "owner") return Response.json({ error: "owner" }, { status: 403 });
    await q`update customers set name = 'Анонімізовано', phone = '', email = '', tg_user = null, tg_id = null, google_sub = null, company = '', edrpou = '', address = '', note = '', pass_hash = null, archived = true where id = ${id}`;
    await q`update orders set name = 'Анонімізовано', phone = '' where customer_id = ${id}`;
    return Response.json({ ok: true });
  }
  if (typeof b.blocked === "boolean") await q`update customers set blocked = ${b.blocked} where id = ${id}`;
  if (typeof b.archived === "boolean") await q`update customers set archived = ${b.archived} where id = ${id}`;
  await q`update customers set company = coalesce(${str("company")}, company), name = coalesce(${str("name")}, name), phone = coalesce(${str("phone", 30)}, phone),
    email = coalesce(${str("email", 120)}, email), edrpou = coalesce(${str("edrpou", 20)}, edrpou), address = coalesce(${str("address", 300)}, address),
    note = coalesce(${str("note", 2000)}, note) where id = ${id}`;
  return Response.json({ ok: true });
}

/** «Видалити остаточно» (owners): the client goes, their orders stay without the link. */
export async function DELETE(_: Request, { params }: P) {
  const s = await guard(true);
  if (!s) return denied();
  const id = Number((await params).id);
  if (id === s.id) return Response.json({ error: "self" }, { status: 400 });
  const q = await db();
  await q`update orders set customer_id = null where customer_id = ${id}`;
  await q`update leads set customer_id = null where customer_id = ${id}`;
  await q`update reviews set customer_id = null where customer_id = ${id}`;
  await q`delete from login_tokens where customer_id = ${id}`;
  await q`delete from customers where id = ${id}`;
  return Response.json({ ok: true });
}
