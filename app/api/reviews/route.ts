import { revalidatePath } from "next/cache";
import { db, hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";
import { reviewsOf } from "@/lib/server/reviews";
import { notify, esc } from "@/lib/server/tg";
import { catItems } from "@/lib/serverData";
import { isTechId } from "@/lib/tech";
import { itemHref } from "@/lib/seo";

/** Reviews of a product. */
export async function GET(req: Request) {
  const c = Number(new URL(req.url).searchParams.get("c"));
  if (!c) return Response.json({ list: [], avg: 0, count: 0 });
  return Response.json(await reviewsOf(c), { headers: { "cache-control": "public, s-maxage=60" } });
}

/**
 * New review. Only buyers: the product must be in an order (not cancelled) that is either this customer's
 * (logged in) or matches the order number and phone they enter. One review per product per order.
 */
export async function POST(req: Request) {
  if (!hasDb) return Response.json({ error: "Відгуки тимчасово недоступні" }, { status: 503 });
  const b = await req.json().catch(() => null);
  const d = String(b?.d ?? ""), c = Number(b?.c), rating = Math.round(Number(b?.rating));
  const text = String(b?.text ?? "").trim().slice(0, 2000), name = String(b?.name ?? "").trim().slice(0, 60);
  if (!isTechId(d) || !c || !(rating >= 1 && rating <= 5)) return Response.json({ error: "Поставте оцінку від 1 до 5 зірок" }, { status: 400 });
  if (text.length < 10) return Response.json({ error: "Напишіть хоча б кілька слів про товар" }, { status: 400 });
  const it = ((await catItems(d)) ?? []).find((x) => x.c === c);
  if (!it) return Response.json({ error: "Товар не знайдено" }, { status: 404 });

  const q = await db();
  const line = JSON.stringify([{ c: `${d}:${c}` }]);
  const cid = await sessionId();
  const orderNo = Number(String(b?.order ?? "").replace(/\D/g, ""));
  const phone = String(b?.phone ?? "").replace(/\D/g, "").slice(-9);
  type O = { id: number; customer_id: number | null; name: string };
  let o: O | undefined;
  if (cid) o = ((await q`select id, customer_id, name from orders where customer_id = ${cid} and status <> 'cancelled' and lines @> ${line}::jsonb order by id desc limit 1`) as O[])[0];
  if (!o && orderNo && phone.length === 9)
    o = ((await q`select id, customer_id, name from orders where id = ${orderNo} and status <> 'cancelled' and lines @> ${line}::jsonb
      and right(regexp_replace(phone, '\D', '', 'g'), 9) = ${phone}`) as O[])[0];
  if (!o) return Response.json({ error: cid ? "Цей товар не знайдено у ваших замовленнях." : "Не знайшли замовлення з цим товаром за номером і телефоном. Перевірте номер замовлення (з повідомлення після оформлення) і телефон." }, { status: 403 });

  const shown = name || o.name.split(" ")[0] || "Покупець";
  const r = (await q`insert into reviews (code, section, order_id, customer_id, name, rating, text) values (${c}, ${d}, ${o.id}, ${o.customer_id}, ${shown}, ${rating}, ${text})
    on conflict (order_id, code) do nothing returning id`) as { id: number }[];
  if (!r.length) return Response.json({ error: "Ви вже залишили відгук про цей товар до цього замовлення." }, { status: 409 });
  revalidatePath(itemHref(d, it));
  await notify(`⭐ <b>Новий відгук ${"★".repeat(rating)}${"☆".repeat(5 - rating)}</b> (замовлення №${o.id})\n${esc(it.n)}\n${esc(shown)}: ${esc(text.slice(0, 500))}`).catch(() => {});
  return Response.json({ ok: true });
}
