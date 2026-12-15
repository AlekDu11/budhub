import { db } from "@/lib/server/db";
import { guard, denied, actorName } from "@/lib/server/staff";
import { logOrder } from "@/lib/server/orders";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** «Повторити замовлення»: a new order for the same client with the same goods, status «Нове». */
export async function POST(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  const r = (await q`insert into orders (customer_id, name, phone, delivery, city, pay, note, lines, total, status, buyer)
    select customer_id, name, phone, delivery, city, pay, '', lines, total, 'new', buyer from orders where id = ${id} returning id`) as { id: number }[];
  if (!r[0]) return Response.json({ error: "none" }, { status: 404 });
  await logOrder(r[0].id, actorName(s), "created", `Повтор замовлення №${id}`, s.id);
  return Response.json({ ok: true, id: r[0].id });
}
