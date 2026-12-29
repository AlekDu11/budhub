import { revalidatePath } from "next/cache";
import { db, hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";
import { reviewsOf } from "@/lib/server/reviews";
import { notify, esc } from "@/lib/server/tg";
import { catItems } from "@/lib/serverData";
import { isTechId } from "@/lib/tech";
import { itemHref } from "@/lib/seo";
import { exportReviewCodes } from "@/lib/server/reviews";

/** Reviews of a product. */
export async function GET(req: Request) {
  const c = Number(new URL(req.url).searchParams.get("c"));
  if (!c) return Response.json({ list: [], avg: 0, count: 0 });
  return Response.json(await reviewsOf(c), { headers: { "cache-control": "public, s-maxage=60" } });
}

/** New review from a registered (logged-in) customer, once per product. Their name comes from the account; buyers of the product are marked. */
export async function POST(req: Request) {
  if (!hasDb) return Response.json({ error: "Відгуки тимчасово недоступні" }, { status: 503 });
  const b = await req.json().catch(() => null);
  const d = String(b?.d ?? ""), c = Number(b?.c), rating = Math.round(Number(b?.rating));
  const text = String(b?.text ?? "").trim().slice(0, 2000);
  if (!isTechId(d) || !c || !(rating >= 1 && rating <= 5)) return Response.json({ error: "Поставте оцінку від 1 до 5 зірок" }, { status: 400 });
  if (text.length < 10) return Response.json({ error: "Напишіть хоча б кілька слів про товар" }, { status: 400 });
  const it = ((await catItems(d)) ?? []).find((x) => x.c === c);
  if (!it) return Response.json({ error: "Товар не знайдено" }, { status: 404 });
  const cid = await sessionId();
  if (!cid) return Response.json({ error: "Увійдіть або зареєструйтесь, щоб залишити відгук." }, { status: 401 });

  const q = await db();
  const me = ((await q`select name from customers where id = ${cid}`) as { name: string }[])[0];
  const name = (me?.name || "Покупець").split(" ").slice(0, 2).join(" ");
  const line = JSON.stringify([{ c: `${d}:${c}` }]);
  const o = ((await q`select id from orders where customer_id = ${cid} and status <> 'cancelled' and lines @> ${line}::jsonb order by id desc limit 1`) as { id: number }[])[0];
  const r = (await q`insert into reviews (code, section, order_id, customer_id, name, rating, text, verified) values (${c}, ${d}, ${o?.id ?? null}, ${cid}, ${name}, ${rating}, ${text}, ${!!o})
    on conflict (customer_id, code) do nothing returning id`) as { id: number }[];
  if (!r.length) return Response.json({ error: "Ви вже залишили відгук про цей товар." }, { status: 409 });
  await exportReviewCodes().catch(() => {});
  revalidatePath(itemHref(d, it));
  await notify(`⭐ <b>Новий відгук ${"★".repeat(rating)}${"☆".repeat(5 - rating)}</b>${o ? ` (покупець, замовлення №${o.id})` : ""}\n${esc(it.n)}\n${esc(name)}: ${esc(text.slice(0, 500))}`).catch(() => {});
  return Response.json({ ok: true });
}
