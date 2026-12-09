import { hookSecret, send } from "@/lib/server/tg";
import { setSetting, setting, hasDb } from "@/lib/server/db";

/** Bot webhook. «/connect» in the managers' chat makes it the chat that receives orders (first chat only; later changes need the same chat or TELEGRAM_CHAT_ID). */
export async function POST(req: Request) {
  if (req.headers.get("x-telegram-bot-api-secret-token") !== hookSecret()) return new Response("no", { status: 403 });
  const u = await req.json().catch(() => null);
  const m = u?.message ?? u?.channel_post;
  const text: string = m?.text ?? "";
  const chat = m?.chat?.id;
  if (!chat) return Response.json({ ok: true });
  if (/^\/connect/.test(text) && hasDb) {
    const cur = await setting("orders_chat");
    if (!cur || cur === String(chat)) { await setSetting("orders_chat", String(chat)); await send(chat, "✅ Цей чат підключено: сюди приходитимуть замовлення та заявки з сайту diyatorg.com."); }
    else await send(chat, "Замовлення вже надходять в інший чат. Щоб перенести їх сюди, напишіть розробнику сайту.");
  } else if (/^\/start/.test(text)) {
    await send(chat, "Вітаю! Я бот магазину DIYA shop. Через мене ви входите в особистий кабінет на diyatorg.com.");
  }
  return Response.json({ ok: true });
}
