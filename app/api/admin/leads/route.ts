import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Requests from the site («Уточнити ціну», callback): ?tab=new|work|done|hidden; «all» leaves the hidden ones out. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const tab = new URL(req.url).searchParams.get("tab") ?? "";
  const st = ["new", "work", "done", "hidden"].includes(tab) ? tab : "";
  const q = await db();
  const leads = await q`
    select l.id, l.name, l.phone, l.topic, l.status, l.note, l.source, l.thread, (l.tg_id is not null) as can_reply, extract(epoch from l.created_at) * 1000 as at,
      h.name as handler, coalesce(c.tg_user, l.tg_user) as tg_username, c.id as customer_id
    from leads l left join customers h on h.id = l.handled_by left join customers c on c.id = l.customer_id
    where (${st} = '' and l.status <> 'hidden' or l.status = ${st}) order by l.id desc limit 200`;
  const counts = ((await q`select status, count(*) as n from leads group by status`) as { status: string; n: string }[]).reduce<Record<string, number>>(
    (a, r) => ({ ...a, [r.status]: Number(r.n), all: (a.all ?? 0) + (r.status === "hidden" ? 0 : Number(r.n)) }), {});
  return Response.json({ leads, counts });
}
