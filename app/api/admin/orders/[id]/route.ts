import { db } from "@/lib/server/db";
import { guard, denied, actorName } from "@/lib/server/staff";
import { updateOrder } from "@/lib/server/orders";
import { docOrder, saveBuyer, saveLines, setDocNumber } from "@/lib/server/orderDocs";
import { markPaid, unmarkPaid, setPurchase, paySupplier, unpaySupplier } from "@/lib/server/ledger";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** One order with its customer and history. */
export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const o = ((await q`select id, customer_id, name, phone, delivery, city, pay, note, lines, total, status, ttn, manager_note, paid_at, purchase::float, supplier_paid_at,
      extract(epoch from created_at) * 1000 as at from orders where id = ${id}`) as Record<string, unknown>[])[0];
  if (!o) return Response.json({ error: "none" }, { status: 404 });
  const customer = o.customer_id
    ? ((await q`select c.id, c.name, c.phone, c.tg_user, c.tg_id is not null as tg, c.company, c.b2b, c.discount,
        (select count(*) from orders where customer_id = c.id) as orders, (select coalesce(sum(total), 0) from orders where customer_id = c.id and status <> 'cancelled') as spent
        from customers c where c.id = ${o.customer_id}`) as Record<string, unknown>[])[0] ?? null
    : null;
  const events = await q`select actor, kind, text, extract(epoch from created_at) * 1000 as at from order_events where order_id = ${id} order by id desc limit 100`;
  const d = await docOrder(id);
  return Response.json({ order: { ...o, buyer: d?.buyer, inv_no: d?.inv_no ?? null, inv_at: d?.inv_at ?? null, wb_no: d?.wb_no ?? null, wb_at: d?.wb_at ?? null }, customer, events });
}

/** Status, TTN or the internal manager's note. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  // goods, buyer's details and document numbers
  if (b.purchase !== undefined) {
    const v = b.purchase === null || b.purchase === "" ? null : Math.round(Number(b.purchase) * 100) / 100;
    if (v !== null && !(v >= 0)) return Response.json({ error: "bad" }, { status: 400 });
    await setPurchase(id, v, actorName(s), s.id);
    return Response.json({ ok: true });
  }
  if (typeof b.supplierPaid === "boolean") {
    const qq = await db();
    const cur = ((await qq`select purchase, supplier_paid_at from orders where id = ${id}`) as { purchase: number | null; supplier_paid_at: string | null }[])[0];
    if (!cur) return Response.json({ error: "none" }, { status: 404 });
    if (b.supplierPaid && !cur.supplier_paid_at) await paySupplier(id, Number(b.amount) > 0 ? Number(b.amount) : Number(cur.purchase) || 0, actorName(s), s.id);
    if (!b.supplierPaid && cur.supplier_paid_at) await unpaySupplier(id, actorName(s), s.id);
    return Response.json({ ok: true });
  }
  if (typeof b.paid === "boolean") {
    const qq = await db();
    const cur = ((await qq`select total, paid_at from orders where id = ${id}`) as { total: number; paid_at: string | null }[])[0];
    if (!cur) return Response.json({ error: "none" }, { status: 404 });
    if (b.paid && !cur.paid_at) await markPaid(id, Number(b.amount) > 0 ? Number(b.amount) : Number(cur.total), actorName(s), s.id);
    if (!b.paid && cur.paid_at) await unmarkPaid(id, actorName(s), s.id);
    return Response.json({ ok: true });
  }
  if (b.lines !== undefined || b.buyer !== undefined || b.inv_no !== undefined || b.wb_no !== undefined) {
    if (b.lines !== undefined && !(await saveLines(id, b.lines, actorName(s), s.id))) return Response.json({ error: "bad" }, { status: 400 });
    if (b.buyer && typeof b.buyer === "object") await saveBuyer(id, b.buyer);
    if (b.inv_no !== undefined) await setDocNumber(id, "invoice", Number(b.inv_no) || 0);
    if (b.wb_no !== undefined) {
      await setDocNumber(id, "waybill", Number(b.wb_no) || 0);
    }
    return Response.json({ ok: true });
  }
  const ch: { status?: string; ttn?: string; note?: string } = {};
  if (typeof b.status === "string") ch.status = b.status;
  if (typeof b.ttn === "string") ch.ttn = b.ttn;
  if (typeof b.note === "string") ch.note = b.note.slice(0, 2000);
  const r = await updateOrder(id, ch, actorName(s), "crm", s.id);
  if (!r) return Response.json({ error: "bad" }, { status: 400 });
  return Response.json({ ok: true, ...r });
}
