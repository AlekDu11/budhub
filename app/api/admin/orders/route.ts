import { db } from "@/lib/server/db";
import { guard, denied, actorName } from "@/lib/server/staff";
import { updateOrder } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

/** Orders list: ?status=, ?customer= (client id), ?q= number, phone or name, ?page=. Counts per status for the filter. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const u = new URL(req.url);
  const st = u.searchParams.get("status") ?? "";
  const sts = st === "work" ? ["work", "paid"] : st === "confirmed" ? ["confirmed", "invoiced"] : st ? [st] : [];
  const cust = Number(u.searchParams.get("customer")) || 0;
  const term = (u.searchParams.get("q") ?? "").trim().slice(0, 60);
  const digits = term.replace(/\D/g, "");
  const like = `%${term}%`;
  const page = Math.max(0, Number(u.searchParams.get("page")) || 0);
  const q = await db();
  const rows = (await q`
    select o.id, o.name, o.phone, o.city, o.delivery, o.pay, o.total, o.status, o.ttn, o.note, o.customer_id, jsonb_array_length(o.lines) as items,
      extract(epoch from o.created_at) * 1000 as at, c.tg_user, c.company, c.name as cname, o.inv_no, o.wb_no
    from orders o left join customers c on c.id = o.customer_id
    where (cardinality(${sts}::text[]) = 0 or o.status = any(${sts}::text[]))
      and (${cust} = 0 or o.customer_id = ${cust})
      and (${term} = '' or o.id::text = ${term} or o.name ilike ${like} or o.city ilike ${like} or c.company ilike ${like}
           or (length(${digits}) >= 3 and regexp_replace(o.phone, '\\D', '', 'g') like ${`%${digits}%`}))
    order by o.id desc limit 101 offset ${page * 100}`) as Record<string, unknown>[];
  const counts = ((await q`select status, count(*) as n from orders where (${cust} = 0 or customer_id = ${cust}) group by status`) as { status: string; n: string }[]).reduce<Record<string, number>>((a, r) => {
    const k = r.status === "invoiced" ? "confirmed" : r.status === "paid" ? "work" : r.status;
    a[k] = (a[k] ?? 0) + Number(r.n);
    a.all = (a.all ?? 0) + Number(r.n);
    return a;
  }, {});
  // clients who have orders, for the «Клієнти: усі ▾» filter
  const clients = await q`select c.id, coalesce(nullif(c.company, ''), c.name) as name, count(o.id)::int as n from customers c join orders o on o.customer_id = c.id group by c.id order by name`;
  return Response.json({ orders: rows.slice(0, 100), more: rows.length > 100, counts, clients });
}

/** Bulk actions on ticked orders: { ids, status } or { ids, delete: true } (owners only). */
export async function POST(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter((n: number) => n > 0).slice(0, 500) as number[];
  if (!ids.length) return Response.json({ error: "bad" }, { status: 400 });
  if (b.delete === true) {
    if (s.role !== "owner") return Response.json({ error: "owner" }, { status: 403 });
    const q = await db();
    // orders with customer reviews stay: a review is tied to its order
    const keep = ((await q`select distinct order_id from reviews where order_id = any(${ids}::int[])`) as { order_id: number }[]).map((r) => r.order_id);
    const del = ids.filter((i) => !keep.includes(i));
    if (!del.length) return Response.json({ error: "reviews" }, { status: 400 });
    await q`delete from order_events where order_id = any(${del}::int[])`;
    await q`update tasks set order_id = null where order_id = any(${del}::int[])`;
    await q`delete from orders where id = any(${del}::int[])`;
    return Response.json({ ok: true, deleted: del.length, kept: keep.length });
  }
  if (typeof b.status !== "string") return Response.json({ error: "bad" }, { status: 400 });
  let n = 0;
  for (const id of ids) if (await updateOrder(id, { status: b.status }, actorName(s), "crm", s.id)) n++;
  if (!n) return Response.json({ error: "bad" }, { status: 400 });
  return Response.json({ ok: true, changed: n });
}
