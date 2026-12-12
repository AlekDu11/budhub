import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

type P = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

/** A team member's profile: who they are, what they did (numbers and a feed), visible to the whole team. */
export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const m = ((await q`select id, name, title, phone, email, tg_user, role, extract(epoch from created_at) * 1000 as at
    from customers where id = ${id} and role in ('owner', 'manager')`) as Record<string, unknown>[])[0];
  if (!m) return Response.json({ error: "none" }, { status: 404 });
  const st = ((await q`select
      (select count(*) from order_events where actor_id = ${id} and kind in ('status', 'ttn') and created_at > now() - interval '7 days') as orders_7,
      (select count(*) from order_events where actor_id = ${id} and kind in ('status', 'ttn') and created_at > now() - interval '30 days') as orders_30,
      (select count(distinct order_id) from order_events where actor_id = ${id}) as orders_all,
      (select count(*) from leads where handled_by = ${id} and status = 'done') as leads_done,
      (select count(*) from tasks where assignee = ${id} and status = 'done' and done_at > now() - interval '7 days') as tasks_7,
      (select count(*) from tasks where assignee = ${id} and status = 'done') as tasks_done,
      (select count(*) from tasks where assignee = ${id} and status <> 'done') as tasks_open`) as Record<string, string>[])[0];
  const feed = await q`select * from (
      select 'order' as type, order_id as ref, kind, text, extract(epoch from created_at) * 1000 as at from order_events where actor_id = ${id}
      union all select 'task', id, 'done', title, extract(epoch from done_at) * 1000 from tasks where assignee = ${id} and done_at is not null
      union all select 'task', id, 'created', title, extract(epoch from created_at) * 1000 from tasks where created_by = ${id} and assignee <> ${id}
      union all select 'task', task_id, 'comment', text, extract(epoch from created_at) * 1000 from task_comments where author = ${id}
    ) f order by at desc limit 40`;
  return Response.json({ member: m, stats: Object.fromEntries(Object.entries(st).map(([k, v]) => [k, Number(v)])), feed, me: s.id, owner: s.role === "owner" });
}

/** Adds a registered customer to the team, changes a member's role, or takes access away (role ""). Owners cannot change themselves, so one owner always stays. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard(true);
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const role = b.role === "owner" || b.role === "manager" ? b.role : "";
  if (id === s.id) return Response.json({ error: "self" }, { status: 400 });
  const q = await db();
  // owners can add any registered customer to the team, change a member's role, or take access away
  const r = (await q`update customers set role = ${role} where id = ${id} returning id`) as unknown[];
  if (!r.length) return Response.json({ error: "none" }, { status: 404 });
  return Response.json({ ok: true });
}

/** Withdraws an unused invitation (id = its code). */
export async function DELETE(_: Request, { params }: P) {
  const s = await guard(true);
  if (!s) return denied();
  const q = await db();
  await q`delete from staff_invites where code = ${(await params).id} and used_by is null`;
  return Response.json({ ok: true });
}
