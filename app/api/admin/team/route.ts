import { db } from "@/lib/server/db";
import { guard, denied, createInvite, type Role } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Team members and open invitations (owners only). */
export async function GET() {
  const s = await guard(true);
  if (!s) return denied();
  const q = await db();
  const members = await q`select id, name, phone, tg_user, role from customers where role in ('owner', 'manager') order by role desc, id`;
  const invites = await q`select i.code, i.role, extract(epoch from i.created_at) * 1000 as at, c.name as by from staff_invites i left join customers c on c.id = i.created_by
    where i.used_by is null and i.created_at > now() - interval '72 hours' order by i.created_at desc`;
  return Response.json({ members, invites, me: s.id });
}

/** New one-time invitation link. */
export async function POST(req: Request) {
  const s = await guard(true);
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  const role: Role = b.role === "manager" ? "manager" : "owner";
  return Response.json(await createInvite(role, s.id));
}
