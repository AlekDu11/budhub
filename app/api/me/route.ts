import { db, hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";

type Customer = { id: number; name: string; phone: string; email: string; company: string; edrpou: string; city: string; np: string; b2b: boolean; discount: number; tg_user: string; role: string };

/** The logged-in customer with their orders. */
export async function GET() {
  const id = hasDb ? await sessionId() : 0;
  if (!id) return Response.json({ user: null });
  const q = await db();
  const u = ((await q`select id, name, phone, email, company, edrpou, city, np, b2b, discount, tg_user, role from customers where id = ${id}`) as Customer[])[0];
  if (!u) return Response.json({ user: null });
  const orders = await q`select id, extract(epoch from created_at)*1000 as at, name, phone, delivery, city, pay, note, lines, total, status, ttn from orders where customer_id = ${id} order by id desc limit 50`;
  return Response.json({ user: u, orders });
}

/** Saves the profile: contacts, delivery, company details. */
export async function PATCH(req: Request) {
  const id = hasDb ? await sessionId() : 0;
  if (!id) return Response.json({ error: "auth" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const s = (k: string, n = 120) => String(b[k] ?? "").trim().slice(0, n);
  const q = await db();
  await q`update customers set name = ${s("name", 80)}, phone = ${s("phone", 25)}, email = ${s("email")}, company = ${s("company")},
    edrpou = ${s("edrpou", 12)}, city = ${s("city")}, np = ${s("np")}, b2b = ${!!b.b2b || !!s("edrpou")} where id = ${id}`;
  return Response.json({ ok: true });
}
