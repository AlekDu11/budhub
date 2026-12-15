import { db, hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";
import { catItems } from "@/lib/serverData";

type Customer = { id: number; name: string; phone: string; email: string; company: string; edrpou: string; city: string; np: string; b2b: boolean; discount: number; tg_user: string; role: string; tg: boolean };

/** The logged-in customer with their orders. */
export async function GET() {
  const id = hasDb ? await sessionId() : 0;
  if (!id) return Response.json({ user: null });
  const q = await db();
  const u = ((await q`select id, name, phone, email, company, edrpou, city, np, b2b, discount, tg_user, role, tg_id is not null as tg from customers where id = ${id}`) as Customer[])[0];
  if (!u) return Response.json({ user: null });
  const orders = await q`select id, extract(epoch from created_at)*1000 as at, name, phone, delivery, city, pay, note, lines, total, status, ttn,
    inv_no, extract(epoch from inv_at)*1000 as inv_at, wb_no, extract(epoch from wb_at)*1000 as wb_at from orders where customer_id = ${id} order by id desc limit 100`;
  // «Часто замовляєте»: what the client bought most often, with today's price and stock
  const freq = (await q`select l->>'c' as c, max(l->>'name') as name, count(distinct o.id)::int as times, max((l->>'qty')::int) as qty
    from orders o, jsonb_array_elements(o.lines) l where o.customer_id = ${id} and o.status <> 'cancelled'
    group by 1 order by times desc, max(o.id) desc limit 30`) as { c: string; name: string; times: number; qty: number }[];
  const cats = new Map<string, Awaited<ReturnType<typeof catItems>> | null>();
  const often = [];
  for (const f of freq) {
    const [d, code] = f.c.split(":");
    if (!cats.has(d)) cats.set(d, await catItems(d).catch(() => null));
    const it = cats.get(d)?.find((x) => x.c === Number(code));
    often.push({ ...f, d, code: Number(code), price: it ? it.sp || it.p : null, reg: it?.p ?? null, stock: it?.q ?? 0 });
  }
  return Response.json({ user: u, orders, often });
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
