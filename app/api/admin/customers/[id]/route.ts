import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** Customer card with all their orders and requests. */
export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const c = ((await q`select id, name, phone, email, tg_user, tg_id is not null as tg, company, edrpou, city, np, b2b, discount, role,
      extract(epoch from created_at) * 1000 as at from customers where id = ${id}`) as Record<string, unknown>[])[0];
  if (!c) return Response.json({ error: "none" }, { status: 404 });
  const orders = await q`select id, total, status, ttn, jsonb_array_length(lines) as items, extract(epoch from created_at) * 1000 as at from orders where customer_id = ${id} order by id desc`;
  const leads = await q`select id, topic, status, extract(epoch from created_at) * 1000 as at from leads where customer_id = ${id} order by id desc limit 50`;
  return Response.json({ customer: c, orders, leads });
}

/** B2B mark and personal discount, %. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const b2b = typeof b.b2b === "boolean" ? b.b2b : null;
  const discount = Number.isFinite(Number(b.discount)) && b.discount !== undefined ? Math.max(0, Math.min(50, Math.round(Number(b.discount)))) : null;
  const q = await db();
  await q`update customers set b2b = coalesce(${b2b}, b2b), discount = coalesce(${discount}, discount) where id = ${id}`;
  return Response.json({ ok: true });
}
