import { BOT_TOKEN, hookSecret, setupProfile } from "@/lib/server/tg";

/** Points the bot's webhook at this site and sets the login domain hint. Safe to call again. */
export async function GET() {
  if (!BOT_TOKEN) return Response.json({ error: "no-token" }, { status: 503 });
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: "https://www.diyatorg.com/api/tg", secret_token: hookSecret(), allowed_updates: ["message", "channel_post", "callback_query"] }),
  }).then((x) => x.json()).catch(() => null);
  if (r?.ok) await setupProfile();
  return Response.json({ webhook: !!r?.ok, description: r?.description ?? "" });
}
