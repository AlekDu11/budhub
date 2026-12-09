import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { hasDb, setting } from "./db";

/** Telegram bot: login widget check and notifications about orders and leads to the managers' chat. */
export const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const api = (m: string, body?: unknown) =>
  fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${m}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) }).then((r) => r.json()).catch(() => null);

let me: Promise<string> | null = null;
/** The bot's @username, for the login widget. */
export const botName = () => (BOT_TOKEN ? (me ??= api("getMe").then((j) => j?.result?.username ?? "")) : Promise.resolve(""));

export const send = (chat: string | number, text: string) => api("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true });

/** Sends to the managers' chat: TELEGRAM_CHAT_ID, or the chat connected with /connect. */
export async function notify(text: string) {
  if (!BOT_TOKEN) return;
  const chat = process.env.TELEGRAM_CHAT_ID || (hasDb ? await setting("orders_chat").catch(() => "") : "");
  if (chat) await send(chat, text);
}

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
