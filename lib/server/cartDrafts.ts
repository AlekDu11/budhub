import { db } from "./db";
import { notify, esc } from "./tg";

const key = (phone: string) => phone.replace(/[^\d+]/g, "").slice(0, 16);

/** An order was placed: its draft is no longer abandoned. */
export async function draftOrdered(phone: string) {
  const q = await db();
  await q`update cart_drafts set ordered = true where phone = ${key(phone)}`;
}

/** Drafts left 30+ minutes ago (and less than a day) without an order → one message to the managers each. */
export async function notifyAbandoned() {
  const q = await db();
  const rows = (await q`update cart_drafts set notified = true
    where not notified and not ordered and created_at < now() - interval '30 minutes' and created_at > now() - interval '1 day'
    returning phone, name, summary, total`) as { phone: string; name: string; summary: string; total: number }[];
  for (const r of rows) {
    await q`insert into leads (name, phone, topic, source) values (${r.name}, ${r.phone}, ${`Незавершене замовлення: ${r.summary}`.slice(0, 300)}, 'cart')`.catch(() => {});
    await notify(`🛒 <b>Незавершене замовлення</b>\n${esc(r.name || "Покупець")}, ${esc(r.phone)}\n${esc(r.summary)}${r.total ? `\nРазом: ${r.total.toLocaleString("uk-UA")} грн` : ""}\n\nПокупець ввів телефон у кошику, але не надіслав замовлення. Варто зателефонувати й допомогти оформити.`).catch(() => {});
  }
  return rows.length;
}
