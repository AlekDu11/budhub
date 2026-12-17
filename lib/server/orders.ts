import { db } from "./db";
import { searchTitle } from "@/lib/title";
import { send, tg, ordersChat, STATUS, orderKeyboard, esc } from "./tg";

export const statusLabel = (st: string) => (st === "new" ? "🕐 Нове" : STATUS.find(([k]) => k === st)?.[1] ?? st);

/** Adds a line to the order history shown in the CRM. */
export async function logOrder(id: number, actor: string, kind: string, text = "", actorId: number | null = null) {
  const q = await db();
  await q`insert into order_events (order_id, actor, kind, text, actor_id) values (${id}, ${actor}, ${kind}, ${text}, ${actorId})`;
}

type Change = { status?: string; ttn?: string; note?: string };

/**
 * One place for every order change, from the CRM or from the managers' Telegram chat:
 * saves it, writes the history, tells the customer in Telegram and keeps the chat's status buttons in step.
 * `from` = "crm" also posts a short line under the order in the managers' chat.
 */
export async function updateOrder(id: number, ch: Change, actor: string, from: "crm" | "tg", actorId: number | null = null) {
  const q = await db();
  const cur = ((await q`select o.status, o.ttn, o.msg_id, c.tg_id as tg from orders o left join customers c on c.id = o.customer_id where o.id = ${id}`) as { status: string; ttn: string; msg_id: string | null; tg: string | null }[])[0];
  if (!cur) return null;
  const ttn = ch.ttn !== undefined ? ch.ttn.replace(/\s/g, "").slice(0, 20) : cur.ttn;
  // a new TTN means the parcel went out
  // buttons on older Telegram messages still send «рахунок» / «оплачено»: these are «підтверджено» / «в роботі» now
  let status = ch.status === "invoiced" ? "confirmed" : ch.status === "paid" ? "work" : ch.status ?? cur.status;
  if (ch.ttn && ttn && ttn !== cur.ttn && !ch.status && ["new", "confirmed", "work", "invoiced", "paid"].includes(cur.status)) status = "shipped";
  if (status !== "new" && !STATUS.some(([k]) => k === status)) return null;

  await q`update orders set status = ${status}, ttn = ${ttn}, manager_note = coalesce(${ch.note ?? null}, manager_note), updated_at = now() where id = ${id}`;
  const lines: string[] = [];
  if (status !== cur.status) { await logOrder(id, actor, "status", statusLabel(status), actorId); lines.push(statusLabel(status)); }
  if (ttn !== cur.ttn) { await logOrder(id, actor, "ttn", ttn ? `ТТН ${ttn}` : "ТТН прибрано", actorId); if (ttn) lines.push(`ТТН ${ttn}`); }
  if (ch.note !== undefined) await logOrder(id, actor, "note", ch.note.slice(0, 300), actorId);

  // the customer hears about a new status (or a new TTN on a shipped order)
  const tell = status !== cur.status || (status === "shipped" && ttn && ttn !== cur.ttn);
  const msg = STATUS.find(([k]) => k === status)?.[2];
  if (tell && cur.tg && msg) await send(cur.tg, esc(msg.replace("{id}", String(id)).replace("{ttn}", ttn ? ` ТТН Нової Пошти: ${ttn}` : ""))).catch(() => {});

  // a finished order: ask the buyer for a review of what they bought (real reviews only, one message per order)
  if (status === "done" && cur.status !== "done" && cur.tg) {
    const o = ((await q`select lines from orders where id = ${id}`) as { lines: { c: string; name: string }[] }[])[0];
    const goods = (o?.lines ?? []).filter((l) => /^[a-z]+:\d+$/.test(l.c)).slice(0, 3);
    if (goods.length) {
      const kb = { inline_keyboard: goods.map((l) => { const [d, c] = l.c.split(":"); return [{ text: `⭐ ${searchTitle(l.name).slice(0, 48)}`, url: `https://www.diyatorg.com/p/${d}/${c}#reviews` }]; }) };
      await send(cur.tg, `Як вам покупка? 🙏\n\nЯкщо маєте хвилинку — оцініть товар на сайті. Ваш відгук допоможе іншим покупцям обрати, а нам — стати кращими. Відгук буде позначено «Купив у нас».`, kb).catch(() => {});
      await logOrder(id, "Бот", "note", "Покупцю надіслано прохання залишити відгук", null);
    }
  }

  const chat = await ordersChat();
  if (chat && cur.msg_id && status !== cur.status) await tg("editMessageReplyMarkup", { chat_id: chat, message_id: Number(cur.msg_id), reply_markup: orderKeyboard(id, status) });
  if (chat && from === "crm" && lines.length) {
    await send(chat, `📋 Замовлення №${id}: ${esc(lines.join(", "))} — ${esc(actor)} (CRM)`, undefined, cur.msg_id ? Number(cur.msg_id) : undefined).catch(() => {});
  }
  return { status, ttn };
}
