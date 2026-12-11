import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

/** A team member edits their own name and job title (e.g. «IT, автоматизація»). */
export async function PATCH(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  const name = typeof b.name === "string" && b.name.trim() ? b.name.trim().slice(0, 80) : null;
  const title = typeof b.title === "string" ? b.title.trim().slice(0, 80) : null;
  const q = await db();
  await q`update customers set name = coalesce(${name}, name), title = coalesce(${title}, title) where id = ${s.id}`;
  return Response.json({ ok: true });
}
