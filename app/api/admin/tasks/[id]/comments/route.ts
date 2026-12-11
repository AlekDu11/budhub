import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

type P = { params: Promise<{ id: string }> };

/** Adds a comment under a task. */
export async function POST(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const text = String(b.text ?? "").trim().slice(0, 4000);
  if (!text) return Response.json({ error: "text" }, { status: 400 });
  const q = await db();
  const r = (await q`insert into task_comments (task_id, author, text) select ${id}, ${s.id}, ${text} where exists (select 1 from tasks where id = ${id}) returning id`) as unknown[];
  if (!r.length) return Response.json({ error: "none" }, { status: 404 });
  await q`update tasks set updated_at = now() where id = ${id}`;
  return Response.json({ ok: true });
}
