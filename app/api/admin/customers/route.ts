import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Customers with their order totals; ?q= name, phone, company or @telegram. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const term = (new URL(req.url).searchParams.get("q") ?? "").trim().replace(/^@/, "").slice(0, 60);
  const like = `%${term}%`;
  const digits = term.replace(/\D/g, "");
  const q = await db();
  const customers = (await q`
    select c.id, c.name, c.phone, c.email, c.tg_user, c.company, c.city, c.b2b, c.discount, c.role, extract(epoch from c.created_at) * 1000 as at,
      count(o.id) as orders, coalesce(sum(o.total) filter (where o.status <> 'cancelled'), 0) as spent, max(o.created_at) as last
    from customers c left join orders o on o.customer_id = c.id
    where (${term} = '' or c.name ilike ${like} or c.company ilike ${like} or c.tg_user ilike ${like} or c.city ilike ${like} or c.email ilike ${like}
           or (length(${digits}) >= 3 and regexp_replace(c.phone, '\\D', '', 'g') like ${`%${digits}%`}))
    group by c.id order by max(o.created_at) desc nulls last, c.id desc limit 200`) as Record<string, unknown>[];
  return Response.json({ customers: customers.map((c) => ({ ...c, orders: Number(c.orders), spent: Number(c.spent), last: c.last ? Date.parse(String(c.last)) : null })) });
}
