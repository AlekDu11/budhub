import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Status groups for the tabs above the order list. */
const GROUPS: Record<string, string[]> = {
  new: ["new"],
  work: ["confirmed", "invoiced", "paid"],
  shipped: ["shipped"],
  done: ["done"],
  cancelled: ["cancelled"],
};

/** Orders list: ?tab=new|work|shipped|done|cancelled, ?q= number, phone or name, ?page=. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const u = new URL(req.url);
  const tab = u.searchParams.get("tab") ?? "";
  const sts = GROUPS[tab] ?? [];
  const term = (u.searchParams.get("q") ?? "").trim().slice(0, 60);
  const digits = term.replace(/\D/g, "");
  const like = `%${term}%`;
  const page = Math.max(0, Number(u.searchParams.get("page")) || 0);
  const q = await db();
  const rows = (await q`
    select o.id, o.name, o.phone, o.city, o.delivery, o.pay, o.total, o.status, o.ttn, jsonb_array_length(o.lines) as items,
      extract(epoch from o.created_at) * 1000 as at, c.tg_user
    from orders o left join customers c on c.id = o.customer_id
    where (cardinality(${sts}::text[]) = 0 or o.status = any(${sts}::text[]))
      and (${term} = '' or o.id::text = ${term} or o.name ilike ${like} or o.city ilike ${like}
           or (length(${digits}) >= 3 and regexp_replace(o.phone, '\\D', '', 'g') like ${`%${digits}%`}))
    order by o.id desc limit 51 offset ${page * 50}`) as Record<string, unknown>[];
  const counts = ((await q`select status, count(*) as n from orders group by status`) as { status: string; n: string }[]).reduce<Record<string, number>>((a, r) => {
    const g = Object.keys(GROUPS).find((k) => GROUPS[k].includes(r.status));
    if (g) a[g] = (a[g] ?? 0) + Number(r.n);
    a.all = (a.all ?? 0) + Number(r.n);
    return a;
  }, {});
  return Response.json({ orders: rows.slice(0, 50), more: rows.length > 50, counts });
}
