import { draftOrdered } from "@/lib/server/cartDrafts";
import { db, hasDb } from "@/lib/server/db";
import { notify, esc, orderKeyboard, send } from "@/lib/server/tg";
import { logOrder } from "@/lib/server/orders";
import { sessionId } from "@/lib/server/session";
import { catItems } from "@/lib/serverData";
import { isTechId } from "@/lib/tech";

const fmt = (n: number) => n.toLocaleString("uk-UA").replace(/ /g, " ");

/** New order from the cart: prices are re-checked against today's catalog, then saved and sent to the managers. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const s = (k: string, n = 200) => String(b?.[k] ?? "").trim().slice(0, n);
  const name = s("name", 80), phone = s("phone", 25);
  if (!name || phone.replace(/\D/g, "").length < 10 || !Array.isArray(b?.lines) || !b.lines.length) return Response.json({ error: "bad" }, { status: 400 });

  const lines: { c: string; name: string; price: number; qty: number; img?: string }[] = [];
  for (const l of b.lines.slice(0, 60)) {
    const [d, code] = String(l.c ?? "").split(":");
    const qty = Math.max(1, Math.min(9999, Math.floor(Number(l.qty) || 1)));
    const it = isTechId(d) ? ((await catItems(d)) ?? []).find((x) => String(x.c) === code) : undefined;
    if (!it || !it.p) continue;
    lines.push({ c: `${d}:${code}`, name: it.n, price: it.sp || it.p, qty, img: typeof l.img === "string" ? l.img.slice(0, 200) : undefined });
  }
  if (!lines.length) return Response.json({ error: "empty" }, { status: 400 });
  const total = lines.reduce((t, l) => t + l.price * l.qty, 0);
  const o = { delivery: s("delivery"), city: s("city"), pay: s("pay"), note: s("note", 600) };

  let id = 0;
  if (hasDb) {
    const q = await db();
    const cid = (await sessionId()) || null;
    const r = (await q`insert into orders (customer_id, name, phone, delivery, city, pay, note, lines, total)
      values (${cid}, ${name}, ${phone}, ${o.delivery}, ${o.city}, ${o.pay}, ${o.note}, ${JSON.stringify(lines)}, ${total}) returning id`) as { id: number }[];
    id = r[0].id;
    if (cid) {
      // confirmation to the customer in Telegram, if they logged in with it
      const tg = ((await q`select tg_id from customers where id = ${cid}`) as { tg_id: string | null }[])[0]?.tg_id;
      if (tg) await send(tg, `🛒 <b>Замовлення №${id} прийнято</b> — ${lines.reduce((n, l) => n + l.qty, 0)} шт на ${fmt(total)} грн.\nМенеджер підтвердить наявність і зв'яжеться з вами. Статуси приходитимуть сюди.`).catch(() => {});
    }
    if (cid) await q`update customers set phone = case when phone = '' then ${phone} else phone end, city = case when city = '' then ${o.city} else city end where id = ${cid}`;
  }
  await draftOrdered(phone).catch(() => {});
  const msgId = await notify(
    `🛒 <b>Нове замовлення${id ? ` №${id}` : ""}</b>\n${esc(name)}, ${esc(phone)}\n` +
      lines.map((l) => `• ${esc(l.name)} — ${l.qty} × ${fmt(l.price)} грн (арт. ${l.c.split(":")[1]})`).join("\n") +
      `\n<b>Разом: ${fmt(total)} грн</b>\n${esc(o.delivery)}${o.city ? `, ${esc(o.city)}` : ""}\n${esc(o.pay)}${o.note ? `\n💬 ${esc(o.note)}` : ""}${id ? "\n\nСтатус — кнопками нижче. Номер ТТН — відповіддю на це повідомлення." : ""}`,
    id ? orderKeyboard(id) : undefined,
  ).catch(() => 0);
  if (id) {
    // the chat message id lets the CRM keep that message's status buttons in step
    const q = await db();
    if (msgId) await q`update orders set msg_id = ${msgId} where id = ${id}`.catch(() => {});
    await logOrder(id, name, "created", "Замовлення з сайту").catch(() => {});
  }
  return Response.json({ id, total });
}
