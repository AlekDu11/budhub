import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

type P = { params: Promise<{ id: string }> };

/** Lead status (new → in work → done) and a note; whoever changes it becomes the one handling it. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const st = ["new", "work", "done"].includes(b.status) ? (b.status as string) : null;
  const note = typeof b.note === "string" ? b.note.slice(0, 1000) : null;
  const q = await db();
  await q`update leads set status = coalesce(${st}, status), note = coalesce(${note}, note), handled_by = ${s.id} where id = ${id}`;
  return Response.json({ ok: true });
}
