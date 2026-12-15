import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Every invoice and delivery note made in the CRM, newest first; ?customer= one client. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const cust = Number(new URL(req.url).searchParams.get("customer")) || 0;
  const q = await db();
  const docs = await q`
    select * from (
      select 'invoice' as kind, o.inv_no as no, extract(epoch from o.inv_at) * 1000 as at, o.id as order_id, o.total, o.customer_id,
        coalesce(nullif(o.buyer->>'name', ''), nullif(c.company, ''), o.name) as client
      from orders o left join customers c on c.id = o.customer_id where o.inv_no is not null
      union all
      select 'waybill', o.wb_no, extract(epoch from o.wb_at) * 1000, o.id, o.total, o.customer_id,
        coalesce(nullif(o.buyer->>'name', ''), nullif(c.company, ''), o.name)
      from orders o left join customers c on c.id = o.customer_id where o.wb_no is not null
    ) d where (${cust} = 0 or d.customer_id = ${cust}) order by at desc limit 500`;
  const clients = await q`select c.id, coalesce(nullif(c.company, ''), c.name) as name from customers c
    where exists (select 1 from orders o where o.customer_id = c.id and (o.inv_no is not null or o.wb_no is not null)) order by name`;
  return Response.json({ docs, clients });
}
