import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** Remove a wrong cash entry (owners). A client's payment is cancelled on the order instead. */
export async function DELETE(_: Request, { params }: P) {
  const s = await guard(true);
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const r = ((await q`select order_id from cash where id = ${id}`) as { order_id: number | null }[])[0];
  if (r?.order_id) await q`update orders set paid_at = null where id = ${r.order_id}`;
  await q`delete from cash where id = ${id}`;
  return Response.json({ ok: true });
}
