import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Clients, as in optbudtorg: company, contact person, contacts, status. ?q= search, ?archived=1 shows the archive. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const u = new URL(req.url);
  const term = (u.searchParams.get("q") ?? "").trim().replace(/^@/, "").slice(0, 60);
  const arch = u.searchParams.get("archived") === "1";
  const like = `%${term}%`;
  const digits = term.replace(/\D/g, "");
  const q = await db();
  const customers = (await q`
    select c.id, c.name, c.phone, c.email, c.tg_user, c.company, c.role, c.blocked, c.archived, extract(epoch from c.created_at) * 1000 as at,
      count(o.id)::int as orders, coalesce(sum(o.total) filter (where o.status <> 'cancelled'), 0)::float as spent
    from customers c left join orders o on o.customer_id = c.id
    where c.archived = ${arch}
      and (${term} = '' or c.name ilike ${like} or c.company ilike ${like} or c.tg_user ilike ${like} or c.email ilike ${like}
           or (length(${digits}) >= 3 and regexp_replace(c.phone, '\\D', '', 'g') like ${`%${digits}%`}))
    group by c.id order by c.id desc limit 500`) as Record<string, unknown>[];
  return Response.json({ customers });
}
