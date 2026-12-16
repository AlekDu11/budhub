import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

type P = { params: Promise<{ id: string; cid: string }> };

/** Only the comment's author or the owner may change it. */
async function mine(p: P) {
  const s = await guard();
  if (!s) return null;
  const { id, cid } = await p.params;
  const q = await db();
  const c = ((await q`select author from task_comments where id = ${Number(cid)} and task_id = ${Number(id)}`) as { author: number }[])[0];
  if (!c) return { s, q, ok: false as const, code: 404 };
  if (c.author !== s.id && s.role !== "owner") return { s, q, ok: false as const, code: 403 };
  return { s, q, ok: true as const, cid: Number(cid) };
}

export async function PATCH(req: Request, p: P) {
  const m = await mine(p);
  if (!m) return denied();
  if (!m.ok) return Response.json({ error: "no" }, { status: m.code });
  const b = await req.json().catch(() => ({}));
  const text = String(b.text ?? "").trim().slice(0, 4000);
  if (!text) return Response.json({ error: "text" }, { status: 400 });
  await m.q`update task_comments set text = ${text} where id = ${m.cid}`;
  return Response.json({ ok: true });
}

export async function DELETE(_: Request, p: P) {
  const m = await mine(p);
  if (!m) return denied();
  if (!m.ok) return Response.json({ error: "no" }, { status: m.code });
  await m.q`delete from task_comments where id = ${m.cid}`;
  return Response.json({ ok: true });
}
