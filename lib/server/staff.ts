import { randomBytes } from "node:crypto";
import { db, hasDb } from "./db";
import { sessionId } from "./session";

/** Shop team: customers with a role can open the CRM at /admin. Owners also manage the team. */
export type Role = "owner" | "manager";
export type Staff = { id: number; name: string; role: Role; tg_user: string; title: string };
export const ROLES: Record<Role, string> = { owner: "Власник", manager: "Менеджер" };

/** The logged-in team member, or null. */
export async function staff(): Promise<Staff | null> {
  if (!hasDb) return null;
  const id = await sessionId();
  if (!id) return null;
  const q = await db();
  const r = (await q`select id, name, role, tg_user, title from customers where id = ${id} and role in ('owner', 'manager')`) as Staff[];
  return r[0] ?? null;
}

/** Team member allowed for this route (owners only when `owner`), or null. */
export async function guard(owner = false) {
  const s = await staff();
  return s && (!owner || s.role === "owner") ? s : null;
}
export const denied = () => Response.json({ error: "auth" }, { status: 401 });

/** Name shown in the order history. */
export const actorName = (s: Pick<Staff, "name" | "tg_user">) => s.name || (s.tg_user ? `@${s.tg_user}` : "Команда");

const INVITE_HOURS = 72;
/** One-time invitation link, valid for 3 days. */
export async function createInvite(role: Role, by: number | null) {
  const q = await db();
  const code = randomBytes(9).toString("base64url");
  await q`insert into staff_invites (code, role, created_by) values (${code}, ${role}, ${by})`;
  return { code, url: `https://www.diyatorg.com/admin/join?code=${code}`, hours: INVITE_HOURS };
}

/** Uses an invitation: gives the logged-in customer its role. */
export async function acceptInvite(code: string, customerId: number) {
  const q = await db();
  const r = (await q`update staff_invites set used_by = ${customerId}, used_at = now()
    where code = ${code} and used_by is null and created_at > now() - make_interval(hours => ${INVITE_HOURS}) returning role`) as { role: Role }[];
  if (!r[0]) return null;
  // an invitation never lowers an owner to a manager
  await q`update customers set role = case when role = 'owner' then role else ${r[0].role} end where id = ${customerId}`;
  return r[0].role;
}
