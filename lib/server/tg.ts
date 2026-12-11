import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { hasDb, setting } from "./db";

/** Telegram bot: login widget check and notifications about orders and leads to the managers' chat. */
export const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const api = (m: string, body?: unknown) =>
  fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${m}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) }).then((r) => r.json()).catch(() => null);

let me: Promise<string> | null = null;
/** The bot's @username, for the login widget. */
export const botName = () => (BOT_TOKEN ? (me ??= api("getMe").then((j) => j?.result?.username ?? "")) : Promise.resolve(""));

export const send = (chat: string | number, text: string, markup?: unknown, replyTo?: number) =>
  api("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true, ...(markup ? { reply_markup: markup } : {}), ...(replyTo ? { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } } : {}) });
export const tg = api;

/** The managers' chat: TELEGRAM_CHAT_ID, or the chat connected with /connect. */
export const ordersChat = async () => process.env.TELEGRAM_CHAT_ID || (hasDb ? await setting("orders_chat").catch(() => "") : "");

/** Sends to the managers' chat. */
/** Sends to the managers' chat; returns the sent message id (0 when there is no chat). */
export async function notify(text: string, markup?: unknown): Promise<number> {
  if (!BOT_TOKEN) return 0;
  const chat = await ordersChat();
  if (!chat) return 0;
  const r = await send(chat, text, markup);
  return Number(r?.result?.message_id) || 0;
}

/** Order statuses: what managers press in the chat and what the customer sees. */
export const STATUS: [string, string, string][] = [
  ["confirmed", "✅ Підтверджено", "Ваше замовлення №{id} підтверджено менеджером."],
  ["invoiced", "🧾 Рахунок", "До замовлення №{id} виставлено рахунок. Деталі — в кабінеті на diyatorg.com."],
  ["paid", "💳 Оплачено", "Оплату за замовлення №{id} отримано, дякуємо!"],
  ["shipped", "🚚 Відправлено", "Замовлення №{id} відправлено.{ttn}"],
  ["done", "✔️ Отримано", "Замовлення №{id} отримано. Дякуємо за покупку в DIYA TORG!"],
  ["cancelled", "✖️ Скасовано", "Замовлення №{id} скасовано. Якщо це помилка — напишіть нам."],
];
export const orderKeyboard = (id: number, current = "new") => ({
  inline_keyboard: [
    STATUS.slice(0, 3).map(([k, l]) => ({ text: (k === current ? "● " : "") + l, callback_data: `st:${id}:${k}` })),
    STATUS.slice(3).map(([k, l]) => ({ text: (k === current ? "● " : "") + l, callback_data: `st:${id}:${k}` })),
  ],
});

/** Checks the data the Telegram login widget sends (https://core.telegram.org/widgets/login#checking-authorization). */
export function checkLogin(p: Record<string, string>) {
  if (!BOT_TOKEN || !p.hash || !p.id) return false;
  const data = Object.keys(p).filter((k) => k !== "hash").sort().map((k) => `${k}=${p[k]}`).join("\n");
  const sig = createHmac("sha256", createHash("sha256").update(BOT_TOKEN).digest()).update(data).digest("hex");
  if (sig.length !== p.hash.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(p.hash))) return false;
  return Date.now() / 1000 - Number(p.auth_date) < 86400;
}

/** Secret Telegram adds to webhook calls, so nobody else can post to our webhook. */
export const hookSecret = () => createHmac("sha256", BOT_TOKEN).update("webhook").digest("hex").slice(0, 48);

export const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

let hooked = false;
/** Makes Telegram deliver the bot's messages and button presses to this site (idempotent, once per server instance). */
export async function ensureHook() {
  if (hooked || !BOT_TOKEN) return;
  const r = await api("setWebhook", { url: "https://www.diyatorg.com/api/tg", secret_token: hookSecret(), allowed_updates: ["message", "channel_post", "callback_query"] });
  hooked = !!r?.ok;
  if (hooked) await setupProfile();
}

/** Bot description, short about text, command menus for customers and for the managers' group. */
export async function setupProfile() {
  await api("setMyName", { name: "DIYA TORG" });
  await api("setMyDescription", { description: "DIYA TORG — техніка, інструмент і товари для дому від імпортера, понад 16 000 товарів з наявності.\n\nЯ допоможу:\n📦 стежити за замовленнями, статусами і ТТН\n👤 увійти в кабінет на diyatorg.com в один дотик\n💬 поставити питання менеджеру\n\nНатисніть «Старт» 👇" });
  await api("setMyShortDescription", { short_description: "Магазин DIYA TORG: замовлення, ТТН, вхід у кабінет і зв'язок з менеджером. diyatorg.com" });
  await api("setMyCommands", { scope: { type: "all_private_chats" }, commands: [
    { command: "start", description: "Головне меню і магазин" },
    { command: "orders", description: "Мої замовлення і ТТН" },
    { command: "cabinet", description: "Увійти в кабінет на сайті" },
    { command: "catalog", description: "Каталог, акції, новинки" },
    { command: "help", description: "Написати менеджеру" },
  ] });
  await api("setMyCommands", { scope: { type: "all_group_chats" }, commands: [
    { command: "stats", description: "Підсумки за сьогодні" },
    { command: "connect", description: "Отримувати замовлення в цей чат" },
    { command: "invite", description: "Посилання для входу в CRM" },
  ] });
  // the «Магазин» button next to the message field opens the shop as a Mini App inside Telegram
  await api("setChatMenuButton", { menu_button: { type: "web_app", text: "Магазин", web_app: { url: "https://www.diyatorg.com/" } } });
}
