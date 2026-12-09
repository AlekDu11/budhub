import { botName, BOT_TOKEN, hookSecret } from "@/lib/server/tg";

let hooked = false;
import { hasDb } from "@/lib/server/db";
import { newToken } from "@/lib/server/login";

/** Starts phone login: returns the t.me link that opens our bot with a one-time code. */
export async function POST() {
  const bot = hasDb ? await botName() : "";
  if (!bot) return Response.json({ error: "no-bot" }, { status: 503 });
  if (!hooked) {
    // make sure Telegram sends the bot's messages to this site (idempotent)
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: "https://www.diyatorg.com/api/tg", secret_token: hookSecret(), allowed_updates: ["message", "channel_post"] }) }).then((x) => x.json()).catch(() => null);
    hooked = !!r?.ok;
  }
  const t = await newToken();
  return Response.json({ t, url: `https://t.me/${bot}?start=login_${t}` });
}
