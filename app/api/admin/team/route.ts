import { db } from "@/lib/server/db";
import { guard, denied, createInvite, type Role } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Team members (everyone in the team sees them) and open invitations (owners only). */
export async function GET() {
  const s = await guard();
  if (!s) return denied();
  const q = await db();
  const members = await q`select c.id, c.name, c.title, c.phone, c.tg_user, c.role,
      (select count(*) from tasks t where t.assignee = c.id and t.status <> 'done')::int as open,
      (select count(*) from tasks t where t.assignee = c.id and t.status = 'done')::int as done
    from customers c where c.role in ('owner', 'manager') order by c.role desc, c.id`;
  if (s.role !== "owner") return Response.json({ members, invites: [], me: s.id, owner: false });
  const invites = await q`select i.code, i.role, extract(epoch from i.created_at) * 1000 as at, c.name as by from staff_invites i left join customers c on c.id = i.created_by
    where i.used_by is null and i.created_at > now() - interval '72 hours' order by i.created_at desc`;
  return Response.json({ members, invites, me: s.id, owner: true });
}

/** New one-time invitation link. */
export async function POST(req: Request) {
  const s = await guard(true);
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  const role: Role = b.role === "manager" ? "manager" : "owner";
  return Response.json(await createInvite(role, s.id));
}
