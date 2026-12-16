import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Analytics, as in optbudtorg: ?days=30|90|180|365|0 (all time), ?customer=. Cancelled orders don't count. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const u = new URL(req.url);
  const days = Math.max(0, Math.min(3650, Number(u.searchParams.get("days") ?? 90) || 0));
  const cust = Number(u.searchParams.get("customer")) || 0;
  const since = days ? new Date(Date.now() - days * 864e5).toISOString() : "2000-01-01";
  const q = await db();
  const kpi = ((await q`select coalesce(sum(total), 0)::float as turnover, count(*)::int as orders, count(distinct customer_id)::int as buyers
    from orders where status <> 'cancelled' and created_at >= ${since} and (${cust} = 0 or customer_id = ${cust})`) as Record<string, number>[])[0];
  const regs = ((await q`select count(*)::int as n from customers where created_at >= ${since}`) as { n: number }[])[0].n;
  const months = await q`select to_char(date_trunc('month', created_at at time zone 'Europe/Kyiv'), 'YYYY-MM') as m, coalesce(sum(total), 0)::float as turnover, count(*)::int as orders
    from orders where status <> 'cancelled' and created_at >= now() - interval '6 months' and (${cust} = 0 or customer_id = ${cust}) group by 1 order by 1`;
  const clients = await q`select c.id, c.company, c.name, count(o.id)::int as orders, coalesce(sum(o.total), 0)::float as sum, max(o.created_at) as last
    from customers c left join orders o on o.customer_id = c.id and o.status <> 'cancelled' and o.created_at >= ${since}
    where c.role is null or c.role = '' group by c.id order by sum desc, c.id desc limit 300`;
  const top = await q`select l->>'c' as c, l->>'name' as name, sum((l->>'qty')::numeric)::float as qty,
      sum((l->>'qty')::numeric * (l->>'price')::numeric * (1 - coalesce((l->>'disc')::numeric, 0) / 100))::float as sum, count(distinct o.customer_id)::int as clients
    from orders o, jsonb_array_elements(o.lines) l
    where o.status <> 'cancelled' and o.created_at >= ${since} and (${cust} = 0 or o.customer_id = ${cust})
    group by 1, 2 order by sum desc limit 50`;
  // profit: sale minus the supplier's price, on orders where the purchase is filled in
  const pr = ((await q`select coalesce(sum(total), 0)::float as revenue, coalesce(sum(purchase), 0)::float as cost, count(*)::int as n
    from orders where status <> 'cancelled' and purchase is not null and created_at >= ${since} and (${cust} = 0 or customer_id = ${cust})`) as { revenue: number; cost: number; n: number }[])[0];
  const all = await q`select c.id, coalesce(nullif(c.company, ''), c.name) as name from customers c where exists (select 1 from orders o where o.customer_id = c.id) order by name`;
  return Response.json({ kpi: { ...kpi, avg: kpi.orders ? kpi.turnover / kpi.orders : 0, regs, profit: pr.revenue - pr.cost, sold: pr.revenue, counted: pr.n }, months, clients, top, all });
}
