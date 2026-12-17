import { tgLead, logReply } from "@/lib/server/leads";
import { hookSecret, send, ordersChat, STATUS, orderKeyboard, esc, notify } from "@/lib/server/tg";
import { newToken } from "@/lib/server/login";
import { setSetting, setting, hasDb, db } from "@/lib/server/db";
import { confirmToken } from "@/lib/server/login";
import { updateOrder } from "@/lib/server/orders";
import { createInvite } from "@/lib/server/staff";

/** Team member behind a Telegram account (so their actions count in their CRM profile). */
async function staffId(tgId?: number) {
  if (!tgId || !hasDb) return null;
  const q = await db();
  return ((await q`select id from customers where tg_id = ${tgId} and role <> ''`) as { id: number }[])[0]?.id ?? null;
}
const who = (f?: { first_name?: string; last_name?: string; username?: string }) => [f?.first_name, f?.last_name].filter(Boolean).join(" ") || (f?.username ? `@${f.username}` : "Telegram");

const SHOP = { url: "https://www.diyatorg.com/" };
const MENU = { keyboard: [[{ text: "🛍 Відкрити магазин", web_app: SHOP }], [{ text: "📦 Мої замовлення" }, { text: "💬 Написати менеджеру" }]], resize_keyboard: true, is_persistent: true };
const pendingAction: Record<number, string> = {};
const fmt = (n: number) => n.toLocaleString("uk-UA").replace(/\u00a0/g, " ");

const SITE = "https://www.diyatorg.com";
const tgApi = (m: string, body: unknown) => fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${m}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);

/** Bot webhook. «/connect» in the managers' chat makes it the chat that receives orders (first chat only; later changes need the same chat or TELEGRAM_CHAT_ID). */
export async function POST(req: Request) {
  if (req.headers.get("x-telegram-bot-api-secret-token") !== hookSecret()) return new Response("no", { status: 403 });
  const u = await req.json().catch(() => null);
  if (u?.callback_query) return onButton(u.callback_query);
  const m = u?.message ?? u?.channel_post;
  const text: string = m?.text ?? "";
  const chat = m?.chat?.id;
  if (!chat) return Response.json({ ok: true });
  const from = m?.from;
  // «Підключити Telegram» from the cabinet: «/start link_<code>» ties this Telegram to the logged-in account
  const link = text.match(/^\/start link_([\w-]{16,40})/);
  if (link && hasDb && m.chat.type === "private") {
    const v = await setting(`tglink_${link[1]}`);
    const [cid, at] = v.split(".").map(Number);
    const q = await db();
    if (!cid || Date.now() - at > 30 * 60 * 1000) { await send(chat, "Посилання застаріло. Натисніть «Підключити Telegram» у кабінеті ще раз."); return Response.json({ ok: true }); }
    const other = (await q`select id from customers where tg_id = ${from.id} and id <> ${cid}`) as { id: number }[];
    if (other[0]) { await send(chat, "Цей Telegram уже прив'язаний до іншого акаунта на diyatorg.com. Напишіть менеджеру — допоможемо об'єднати."); return Response.json({ ok: true }); }
    await q`update customers set tg_id = ${from.id}, tg_user = ${from.username ?? ""} where id = ${cid}`;
    await q`delete from settings where key = ${`tglink_${link[1]}`}`;
    await tgApi("sendMessage", { chat_id: chat, text: "✅ Telegram підключено. Сюди приходитимуть статуси замовлень, рахунки і номери ТТН.", reply_markup: MENU });
    return Response.json({ ok: true });
  }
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
    // orders placed before logging in, with the same (now verified) phone, move into this account
    await q`update orders set customer_id = ${r[0].id} where customer_id is null and right(regexp_replace(phone, '\D', '', 'g'), 9) = ${phone.slice(-9)}`;
    if (pend[0]) return finishLogin(chat, pend[0].value, r[0].id);
    await tgApi("sendMessage", { chat_id: chat, text: "Номер збережено ✅ Тепер вам доступні замовлення і вхід на сайт.", reply_markup: MENU });
    if (pendingAction[from.id] === "orders") await myOrders(chat, from.id);
    if (pendingAction[from.id] === "cabinet") await cabinetLink(chat, from.id);
    delete pendingAction[from.id];
    return Response.json({ ok: true });
  }
  // TTN: a manager replies to the order message with the Nova Poshta number
  const ttn = text.replace(/\s/g, "").match(/^(\d{14}|\d{11,13})$/);
  const orderNo = (m.reply_to_message?.text ?? "").match(/№(\d+)/);
  if (ttn && orderNo && hasDb && String(chat) === (await ordersChat())) {
    await updateOrder(Number(orderNo[1]), { ttn: ttn[1], status: "shipped" }, who(from), "tg", await staffId(from?.id));
    await send(chat, `🚚 Замовлення №${orderNo[1]}: ТТН ${ttn[1]} збережено, клієнта повідомлено.`);
    return Response.json({ ok: true });
  }
  const isOrders = String(chat) === (await ordersChat());
  // managers' chat: a reply to a forwarded customer message goes back to that customer
  const to = (m.reply_to_message?.text ?? "").match(/\[tg:(\d+)\]/);
  if (isOrders && to && text && !text.startsWith("/")) {
    await send(to[1], `💬 <b>Менеджер DIYA TORG:</b>\n${esc(text)}`);
    await send(chat, "✅ Відповідь надіслано клієнту.");
    await logReply(Number(to[1]), who(from), text).catch(() => {});
    return Response.json({ ok: true });
  }
  if (/^\/connect/.test(text) && hasDb) {
    const cur = await setting("orders_chat");
    if (!cur || cur === String(chat)) { await setSetting("orders_chat", String(chat)); await send(chat, "✅ Цей чат підключено: сюди приходитимуть замовлення, заявки, відгуки і питання покупців з сайту diyatorg.com.\n\n• Статус замовлення — кнопками під ним\n• ТТН — відповіддю на повідомлення із замовленням\n• Відповідь покупцю — відповіддю на його повідомлення\n• /stats — підсумки за сьогодні\n• /invite — посилання для входу в CRM на сайті"); }
    else await send(chat, "Замовлення вже надходять в інший чат. Щоб перенести їх сюди, напишіть розробнику сайту.");
    return Response.json({ ok: true });
  }
  if (/^\/stats/.test(text) && isOrders && hasDb) { await stats(chat); return Response.json({ ok: true }); }
  // «/invite» in the managers' chat: a one-time link that gives CRM access (owner); «/invite manager» — manager
  if (/^\/invite/.test(text) && isOrders && hasDb) {
    const role = /manager|менеджер/i.test(text) ? "manager" : "owner";
    const inv = await createInvite(role, null);
    await send(chat, `🔑 Запрошення в CRM DIYA TORG (${role === "owner" ? "власник" : "менеджер"}), одноразове, діє 3 дні:\n${inv.url}\n\nВідкрийте його й увійдіть через Telegram. Кожному учаснику — своє посилання: /invite ще раз. Для менеджера: /invite manager`);
    return Response.json({ ok: true });
  }
  if (m.chat.type !== "private" || !hasDb) return Response.json({ ok: true });

  // «Запитати в Telegram» on a product page: «/start ask_<section>_<code>»
  const ask = text.match(/^\/start ask_([a-z]+)_(\d{1,8})/);
  if (ask) {
    const [, d, code] = ask;
    const q = await db();
    const c = ((await q`select name, phone from customers where tg_id = ${from.id}`) as { name: string; phone: string }[])[0];
    const who = esc(c?.name || [from.first_name, from.last_name].filter(Boolean).join(" ") || "Покупець");
    await tgLead({ tgId: from.id, tgUser: from.username, name: c?.name || [from.first_name, from.last_name].filter(Boolean).join(" "), phone: c?.phone, topic: `Питання по товару арт. ${code} · ${SITE}/p/${d}/${code}`, source: "tg_ask" }).catch(() => {});
    await notify(`🛎 <b>Питання по товару</b> арт. ${code}\n${who}${c?.phone ? `, ${esc(c.phone)}` : ""}${from.username ? ` (@${esc(from.username)})` : ""}\n${SITE}/p/${d}/${code}\n\nПокупець відкрив чат зі сторінки товару. Напишіть йому першим — відповіддю на це повідомлення. [tg:${from.id}]`);
    await send(chat, `Вітаю${from.first_name ? `, ${esc(from.first_name)}` : ""}! Ви питаєте про товар <b>арт. ${code}</b>.\n\nНапишіть ваше питання одним повідомленням — менеджер відповість сюди в робочий час. Можна одразу вказати місто доставки і кількість.`, MENU);
    return Response.json({ ok: true });
  }

  // customer menu in the private chat
  if (/^\/start/.test(text) || /^\/menu/.test(text)) {
    await send(chat, `Вітаю${from.first_name ? `, ${esc(from.first_name)}` : ""}! Я бот магазину <b>DIYA TORG</b> — техніка, інструмент і товари для дому.\n\n🛍 Магазин відкривається прямо тут, у Telegram — без реєстрації і паролів\n📦 Ваші замовлення, статуси і ТТН\n💬 Питання менеджеру — відповідь прийде сюди\n🔔 Сповіщу, коли замовлення підтвердять і відправлять`, MENU);
    await send(chat, "Понад 16 000 товарів з наявності 👇", { inline_keyboard: [[{ text: "🛍 Відкрити магазин", web_app: SHOP }], [{ text: "🔥 Акції", web_app: { url: `${SITE}/promo` } }, { text: "✨ Новинки", web_app: { url: `${SITE}/new` } }]] });
    return Response.json({ ok: true });
  }
  if (/^\/orders|^📦/.test(text)) { await withPhone(chat, from.id, "orders"); return Response.json({ ok: true }); }
  if (/^\/cabinet|^👤/.test(text)) { await withPhone(chat, from.id, "cabinet"); return Response.json({ ok: true }); }
  if (/^\/catalog|^🛒/.test(text)) { await send(chat, "Понад 16 000 товарів з наявності, ціни оновлюються щодня:", { inline_keyboard: [[{ text: "🛍 Відкрити каталог", web_app: { url: `${SITE}/catalog` } }], [{ text: "🔥 Акції", web_app: { url: `${SITE}/promo` } }, { text: "✨ Новинки", web_app: { url: `${SITE}/new` } }]] }); return Response.json({ ok: true }); }
  if (/^\/help|^💬/.test(text)) { await send(chat, "Напишіть ваше питання одним повідомленням — я передам його менеджеру, і відповідь прийде сюди. Можна вказати назву або посилання на товар."); return Response.json({ ok: true }); }
  if (text && !text.startsWith("/")) {
    // any other text — a question for the managers
    const q = await db();
    const c = ((await q`select name, phone from customers where tg_id = ${from.id}`) as { name: string; phone: string }[])[0];
    const who = esc(c?.name || [from.first_name, from.last_name].filter(Boolean).join(" ") || "Покупець");
    await tgLead({ tgId: from.id, tgUser: from.username, name: c?.name || [from.first_name, from.last_name].filter(Boolean).join(" "), phone: c?.phone, topic: "Питання в Telegram", text, source: "tg" }).catch(() => {});
    await notify(`💬 <b>Питання від покупця</b>\n${who}${c?.phone ? `, ${esc(c.phone)}` : ""}${from.username ? ` (@${esc(from.username)})` : ""}\n\n${esc(text.slice(0, 1500))}\n\n<i>Відповідайте відповіддю на це повідомлення</i> [tg:${from.id}]`);
    await send(chat, "Дякуємо! Передали ваше питання менеджеру — відповідь прийде сюди в робочий час.");
  }
  return Response.json({ ok: true });
}

async function finishLogin(chat: number, token: string, customerId: number) {
  const ok = await confirmToken(token, customerId);
  if (!ok) { await tgApi("sendMessage", { chat_id: chat, text: "Посилання для входу застаріло. Натисніть «Увійти через Telegram» на сайті ще раз.", reply_markup: { remove_keyboard: true } }); return Response.json({ ok: true }); }
  await tgApi("sendMessage", { chat_id: chat, text: "✅ Готово, ви увійшли на сайт DIYA TORG.", reply_markup: { remove_keyboard: true } });
  await tgApi("sendMessage", { chat_id: chat, text: "Поверніться на сайт — кабінет уже відкритий:", reply_markup: { inline_keyboard: [[{ text: "Повернутися на сайт", url: `${SITE}/api/auth/tg-finish?t=${token}` }]] } });
  return Response.json({ ok: true });
}

/** Status button pressed in the managers' chat. */
async function onButton(cq: { id: string; data?: string; from?: { id?: number; first_name?: string; last_name?: string; username?: string }; message?: { chat: { id: number }; message_id: number } }) {
  const ans = (text: string) => tgApi("answerCallbackQuery", { callback_query_id: cq.id, text });
  const mm = (cq.data ?? "").match(/^st:(\d+):(\w+)$/);
  if (!mm || !hasDb || !cq.message || String(cq.message.chat.id) !== (await ordersChat())) { await ans("Недоступно"); return Response.json({ ok: true }); }
  const id = Number(mm[1]), st = mm[2];
  if (!STATUS.some(([k]) => k === st)) { await ans("Невідомий статус"); return Response.json({ ok: true }); }
  await updateOrder(id, { status: st }, who(cq.from), "tg", await staffId(cq.from?.id));
  await tgApi("editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: orderKeyboard(id, st) });
  await ans(`№${id}: ${STATUS.find(([k]) => k === st)![1]}`);
  return Response.json({ ok: true });
}

/** Orders and the website login need a known phone; ask for it once. */
async function withPhone(chat: number, tgId: number, action: "orders" | "cabinet") {
  const q = await db();
  const c = ((await q`select id from customers where tg_id = ${tgId} and phone <> ''`) as { id: number }[])[0];
  if (!c) {
    pendingAction[tgId] = action;
    await tgApi("sendMessage", { chat_id: chat, text: "Спершу поділіться номером телефону — так я знайду ваші замовлення 👇", reply_markup: { keyboard: [[{ text: "📱 Поділитися номером", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
    return;
  }
  return action === "orders" ? myOrders(chat, tgId) : cabinetLink(chat, tgId);
}

/** The customer's last orders with status and TTN. */
async function myOrders(chat: number, tgId: number) {
  const q = await db();
  const os = (await q`select o.id, o.total, o.status, o.ttn, to_char(o.created_at, 'DD.MM.YYYY') as d from orders o join customers c on c.id = o.customer_id where c.tg_id = ${tgId} order by o.id desc limit 5`) as { id: number; total: number; status: string; ttn: string; d: string }[];
  if (!os.length) { await send(chat, "У вас поки немає замовлень. Оформіть перше на сайті — статуси приходитимуть сюди.", { inline_keyboard: [[{ text: "🛍 До каталогу", web_app: { url: `${SITE}/catalog` } }]] }); return; }
  const label = (st: string) => (st === "new" ? "🕐 Прийнято, чекає підтвердження" : STATUS.find(([k]) => k === st)?.[1] ?? st);
  await send(chat, "<b>Ваші замовлення:</b>\n\n" + os.map((o) => `<b>№${o.id}</b> від ${o.d} — ${fmt(o.total)} грн\n${label(o.status)}${o.ttn ? `\nТТН: <code>${o.ttn}</code>` : ""}`).join("\n\n"), { inline_keyboard: [[{ text: "👤 Детальніше в кабінеті", web_app: { url: `${SITE}/cabinet` } }]] });
}

/** One-tap login link for the website. */
async function cabinetLink(chat: number, tgId: number) {
  const q = await db();
  const c = ((await q`select id from customers where tg_id = ${tgId}`) as { id: number }[])[0];
  if (!c) return;
  const t = await newToken();
  await confirmToken(t, c.id);
  await send(chat, "Ваш кабінет на сайті — посилання діє 15 хвилин:", { inline_keyboard: [[{ text: "👤 Відкрити кабінет", url: `${SITE}/api/auth/tg-finish?t=${t}` }]] });
}

/** Today's summary for managers. */
async function stats(chat: number) {
  const q = await db();
  const r = ((await q`select
    (select count(*) from orders where created_at::date = current_date) as o, (select coalesce(sum(total),0) from orders where created_at::date = current_date) as s,
    (select count(*) from leads where created_at::date = current_date) as l, (select count(*) from orders where status = 'new') as n,
    (select count(*) from customers where created_at::date = current_date) as c`) as { o: number; s: number; l: number; n: number; c: number }[])[0];
  await send(chat, `📊 <b>Сьогодні</b>\nЗамовлень: ${r.o} на ${fmt(Number(r.s))} грн\nЗаявок: ${r.l}\nНових клієнтів: ${r.c}\n\n⏳ Непідтверджених замовлень усього: ${r.n}`);
}
