import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/**
 * Team tasks. ?view=mine (given to me) | created (I gave) | all, ?done=1 shows finished ones instead of open ones,
 * ?who=<id> — tasks of one team member (their profile), ?order=<id> — tasks about one order.
 */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const u = new URL(req.url).searchParams;
  const view = u.get("view") ?? "mine";
  const done = u.get("done") === "1";
  const who = Number(u.get("who")) || 0;
  const order = Number(u.get("order")) || 0;
  const q = await db();
  const tasks = await q`
    select t.id, t.title, t.body, t.status, t.assignee, t.created_by, to_char(t.due, 'YYYY-MM-DD') as due, t.order_id,
      extract(epoch from t.created_at) * 1000 as at, extract(epoch from t.done_at) * 1000 as done_at,
      a.name as assignee_name, a.title as assignee_title, c.name as author_name,
      (select count(*) from task_comments k where k.task_id = t.id)::int as comments
    from tasks t left join customers a on a.id = t.assignee left join customers c on c.id = t.created_by
    where (${order} > 0 and t.order_id = ${order})
       or (${order} = 0 and (t.status = 'done') = ${done}
           and case when ${who} > 0 then t.assignee = ${who}
                    when ${view} = 'mine' then t.assignee = ${s.id}
                    when ${view} = 'created' then t.created_by = ${s.id}
                    else true end)
    order by case when t.status = 'done' then t.done_at end desc nulls last, t.due asc nulls last, t.id desc
    limit 300`;
  const counts = ((await q`select
      count(*) filter (where assignee = ${s.id} and status <> 'done') as mine,
      count(*) filter (where created_by = ${s.id} and status <> 'done') as created,
      count(*) filter (where status <> 'done') as "all"
    from tasks`) as Record<string, string>[])[0];
  return Response.json({ tasks, counts: Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Number(v)])) });
}

/** New task: { title, body?, assignee, due? (YYYY-MM-DD), order_id? }. */
export async function POST(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  const title = String(b.title ?? "").trim().slice(0, 200);
  if (!title) return Response.json({ error: "title" }, { status: 400 });
  const q = await db();
  const assignee = Number(b.assignee) || s.id;
  const ok = (await q`select 1 from customers where id = ${assignee} and role in ('owner', 'manager')`) as unknown[];
  if (!ok.length) return Response.json({ error: "assignee" }, { status: 400 });
  const due = /^\d{4}-\d{2}-\d{2}$/.test(String(b.due ?? "")) ? String(b.due) : null;
  const order = Number(b.order_id) || null;
  const r = (await q`insert into tasks (title, body, assignee, created_by, due, order_id)
    values (${title}, ${String(b.body ?? "").slice(0, 4000)}, ${assignee}, ${s.id}, ${due}, ${order}) returning id`) as { id: number }[];
  return Response.json({ id: r[0].id });
}
