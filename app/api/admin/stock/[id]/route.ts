import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** One supplier delivery note with its lines. */
export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const r = ((await q`select id, supplier, doc_no, doc_date, total::float, note, extract(epoch from created_at) * 1000 as at from receipts where id = ${id}`) as Record<string, unknown>[])[0];
  if (!r) return Response.json({ error: "none" }, { status: 404 });
  const lines = await q`select code, name, qty::float, cost::float from stock_moves where receipt_id = ${id} order by id`;
  return Response.json({ receipt: r, lines });
}

/** Delete a wrongly posted delivery note (owners): its goods leave the warehouse again. */
export async function DELETE(_: Request, { params }: P) {
  const s = await guard(true);
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  await q`delete from cash where receipt_id = ${id}`;
  await q`delete from receipts where id = ${id}`;
  return Response.json({ ok: true });
}
