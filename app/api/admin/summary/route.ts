import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Overview numbers (Kyiv calendar days). Sums count every order except cancelled ones. */
export async function GET() {
  const s = await guard();
  if (!s) return denied();
  const q = await db();
  const k = ((await q`
    with o as (select *, (created_at at time zone 'Europe/Kyiv')::date as d from orders), t as (select (now() at time zone 'Europe/Kyiv')::date as today)
    select
      count(*) filter (where d = today) as o_today, coalesce(sum(total) filter (where d = today and status <> 'cancelled'), 0) as s_today,
      count(*) filter (where d > today - 7) as o_week, coalesce(sum(total) filter (where d > today - 7 and status <> 'cancelled'), 0) as s_week,
      count(*) filter (where date_trunc('month', d) = date_trunc('month', today)) as o_month,
      coalesce(sum(total) filter (where date_trunc('month', d) = date_trunc('month', today) and status <> 'cancelled'), 0) as s_month,
      count(*) filter (where status = 'new') as o_new,
      count(*) filter (where status in ('confirmed', 'work', 'invoiced', 'paid')) as o_work
    from o, t`) as Record<string, string>[])[0];
  const x = ((await q`select
      (select count(*) from leads where status = 'new') as l_new,
      (select count(*) from leads where (created_at at time zone 'Europe/Kyiv')::date = (now() at time zone 'Europe/Kyiv')::date) as l_today,
      (select count(*) from customers) as c_all,
      (select count(*) from customers where created_at > now() - interval '7 days') as c_week,
      (select count(*) from reviews where created_at > now() - interval '7 days') as r_week`) as Record<string, string>[])[0];
  const days = (await q`
    with g as (select generate_series((now() at time zone 'Europe/Kyiv')::date - 13, (now() at time zone 'Europe/Kyiv')::date, interval '1 day')::date as d)
    select to_char(g.d, 'DD.MM') as d, count(o.id) as n, coalesce(sum(o.total) filter (where o.status <> 'cancelled'), 0) as s
    from g left join orders o on (o.created_at at time zone 'Europe/Kyiv')::date = g.d group by g.d order by g.d`) as { d: string; n: string; s: string }[];
  const recent = await q`select id, name, total, status, extract(epoch from created_at) * 1000 as at from orders order by id desc limit 6`;
  const num = (r: Record<string, string>) => Object.fromEntries(Object.entries(r).map(([a, b]) => [a, Number(b)]));
  return Response.json({ k: { ...num(k), ...num(x) }, days: days.map((d) => ({ d: d.d, n: Number(d.n), s: Number(d.s) })), recent });
}
