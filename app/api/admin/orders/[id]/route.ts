import { db } from "@/lib/server/db";
import { guard, denied, actorName } from "@/lib/server/staff";
import { updateOrder } from "@/lib/server/orders";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** One order with its customer and history. */
export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const o = ((await q`select id, customer_id, name, phone, delivery, city, pay, note, lines, total, status, ttn, manager_note,
      extract(epoch from created_at) * 1000 as at from orders where id = ${id}`) as Record<string, unknown>[])[0];
  if (!o) return Response.json({ error: "none" }, { status: 404 });
  const customer = o.customer_id
    ? ((await q`select c.id, c.name, c.phone, c.tg_user, c.tg_id is not null as tg, c.company, c.b2b, c.discount,
        (select count(*) from orders where customer_id = c.id) as orders, (select coalesce(sum(total), 0) from orders where customer_id = c.id and status <> 'cancelled') as spent
        from customers c where c.id = ${o.customer_id}`) as Record<string, unknown>[])[0] ?? null
    : null;
  const events = await q`select actor, kind, text, extract(epoch from created_at) * 1000 as at from order_events where order_id = ${id} order by id desc limit 100`;
  return Response.json({ order: o, customer, events });
}

/** Status, TTN or the internal manager's note. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const ch: { status?: string; ttn?: string; note?: string } = {};
  if (typeof b.status === "string") ch.status = b.status;
  if (typeof b.ttn === "string") ch.ttn = b.ttn;
  if (typeof b.note === "string") ch.note = b.note.slice(0, 2000);
  const r = await updateOrder(id, ch, actorName(s), "crm", s.id);
  if (!r) return Response.json({ error: "bad" }, { status: 400 });
  return Response.json({ ok: true, ...r });
}
