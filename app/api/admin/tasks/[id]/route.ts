import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** One task with its comments. */
export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const t = ((await q`select t.id, t.title, t.body, t.status, t.assignee, t.created_by, to_char(t.due, 'YYYY-MM-DD') as due, t.order_id,
      extract(epoch from t.created_at) * 1000 as at, extract(epoch from t.done_at) * 1000 as done_at,
      a.name as assignee_name, a.title as assignee_title, c.name as author_name
    from tasks t left join customers a on a.id = t.assignee left join customers c on c.id = t.created_by where t.id = ${id}`) as Record<string, unknown>[])[0];
  if (!t) return Response.json({ error: "none" }, { status: 404 });
  const comments = await q`select k.id, k.text, k.author, c.name as author_name, c.title as author_title, extract(epoch from k.created_at) * 1000 as at
    from task_comments k left join customers c on c.id = k.author where k.task_id = ${id} order by k.id`;
  return Response.json({ task: t, comments, me: s.id });
}

/** Status (new / work / done), text, who does it, due date. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const status = ["new", "work", "done"].includes(b.status) ? (b.status as string) : null;
  const title = typeof b.title === "string" && b.title.trim() ? b.title.trim().slice(0, 200) : null;
  const body = typeof b.body === "string" ? b.body.slice(0, 4000) : null;
  const assignee = Number(b.assignee) || null;
  const due = b.due === "" ? "" : /^\d{4}-\d{2}-\d{2}$/.test(String(b.due ?? "")) ? String(b.due) : null;
  const q = await db();
  if (assignee && !((await q`select 1 from customers where id = ${assignee} and role in ('owner', 'manager')`) as unknown[]).length) {
    return Response.json({ error: "assignee" }, { status: 400 });
  }
  await q`update tasks set
      status = coalesce(${status}, status),
      done_at = case when ${status}::text = 'done' and status <> 'done' then now() when ${status}::text in ('new', 'work') then null else done_at end,
      title = coalesce(${title}, title), body = coalesce(${body}, body), assignee = coalesce(${assignee}, assignee),
      due = case when ${due}::text = '' then null when ${due}::text is not null then ${due}::date else due end,
      updated_at = now()
    where id = ${id}`;
  return Response.json({ ok: true });
}

/** Deleting: the author of the task or an owner. */
export async function DELETE(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const r = (await q`delete from tasks where id = ${id} and (created_by = ${s.id} or ${s.role} = 'owner') returning id`) as unknown[];
  if (!r.length) return Response.json({ error: "forbidden" }, { status: 403 });
  await q`delete from task_comments where task_id = ${id}`;
  return Response.json({ ok: true });
}
