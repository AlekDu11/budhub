import { hookSecret, send } from "@/lib/server/tg";
import { setSetting, setting, hasDb, db } from "@/lib/server/db";
import { confirmToken } from "@/lib/server/login";

const SITE = "https://www.diyatorg.com";
const tgApi = (m: string, body: unknown) => fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${m}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);

/** Bot webhook. «/connect» in the managers' chat makes it the chat that receives orders (first chat only; later changes need the same chat or TELEGRAM_CHAT_ID). */
export async function POST(req: Request) {
  if (req.headers.get("x-telegram-bot-api-secret-token") !== hookSecret()) return new Response("no", { status: 403 });
  const u = await req.json().catch(() => null);
  const m = u?.message ?? u?.channel_post;
  const text: string = m?.text ?? "";
  const chat = m?.chat?.id;
  if (!chat) return Response.json({ ok: true });
  const from = m?.from;
  // phone login: «/start login_<code>» → ask for the number → confirm the code
  const login = text.match(/^\/start login_([\w-]{20,40})/);
  if (login && hasDb && m.chat.type === "private") {
    const q = await db();
    const known = (await q`select id from customers where tg_id = ${from.id} and phone <> ''`) as { id: number }[];
    if (known[0]) return finishLogin(chat, login[1], known[0].id);
    await q`insert into settings (key, value) values (${`pending_${from.id}`}, ${login[1]}) on conflict (key) do update set value = excluded.value`;
    await tgApi("sendMessage", { chat_id: chat, text: "Щоб увійти на diyatorg.com, поділіться номером телефону — натисніть кнопку нижче 👇", reply_markup: { keyboard: [[{ text: "📱 Поділитися номером", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
    return Response.json({ ok: true });
  }
  if (m.contact && hasDb && m.chat.type === "private") {
    if (m.contact.user_id !== from.id) { await send(chat, "Будь ласка, надішліть саме свій номер кнопкою «Поділитися номером»."); return Response.json({ ok: true }); }
    const q = await db();
    const pend = (await q`select value from settings where key = ${`pending_${from.id}`}`) as { value: string }[];
    const phone = "+" + String(m.contact.phone_number).replace(/\D/g, "");
    const name = [m.contact.first_name ?? from.first_name, m.contact.last_name ?? from.last_name].filter(Boolean).join(" ").slice(0, 80);
    const r = (await q`insert into customers (tg_id, tg_user, name, phone) values (${from.id}, ${from.username ?? ""}, ${name}, ${phone})
      on conflict (tg_id) do update set phone = excluded.phone, tg_user = excluded.tg_user, name = case when customers.name = '' then excluded.name else customers.name end returning id`) as { id: number }[];
    await q`delete from settings where key = ${`pending_${from.id}`}`;
    if (pend[0]) return finishLogin(chat, pend[0].value, r[0].id);
    await tgApi("sendMessage", { chat_id: chat, text: "Номер збережено ✅", reply_markup: { remove_keyboard: true } });
    return Response.json({ ok: true });
  }
  if (/^\/connect/.test(text) && hasDb) {
    const cur = await setting("orders_chat");
    if (!cur || cur === String(chat)) { await setSetting("orders_chat", String(chat)); await send(chat, "✅ Цей чат підключено: сюди приходитимуть замовлення та заявки з сайту diyatorg.com."); }
    else await send(chat, "Замовлення вже надходять в інший чат. Щоб перенести їх сюди, напишіть розробнику сайту.");
  } else if (/^\/start/.test(text)) {
    await send(chat, "Вітаю! Я бот магазину DIYA shop. Через мене ви входите в особистий кабінет на diyatorg.com.");
  }
  return Response.json({ ok: true });
}

async function finishLogin(chat: number, token: string, customerId: number) {
  const ok = await confirmToken(token, customerId);
  if (!ok) { await tgApi("sendMessage", { chat_id: chat, text: "Посилання для входу застаріло. Натисніть «Увійти через Telegram» на сайті ще раз.", reply_markup: { remove_keyboard: true } }); return Response.json({ ok: true }); }
  await tgApi("sendMessage", { chat_id: chat, text: "✅ Готово, ви увійшли на сайт DIYA shop.", reply_markup: { remove_keyboard: true } });
  await tgApi("sendMessage", { chat_id: chat, text: "Поверніться на сайт — кабінет уже відкритий:", reply_markup: { inline_keyboard: [[{ text: "Повернутися на сайт", url: `${SITE}/api/auth/tg-finish?t=${token}` }]] } });
  return Response.json({ ok: true });
}
