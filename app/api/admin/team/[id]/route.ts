import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

type P = { params: Promise<{ id: string }> };

/** Changes a member's role, or takes access away (role ""). Owners cannot remove themselves, and one owner always stays. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard(true);
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const role = b.role === "owner" || b.role === "manager" ? b.role : "";
  if (id === s.id) return Response.json({ error: "self" }, { status: 400 });
  const q = await db();
  await q`update customers set role = ${role} where id = ${id} and role in ('owner', 'manager')`;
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
