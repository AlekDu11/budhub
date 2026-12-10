import { botName, ensureHook } from "@/lib/server/tg";
import { hasDb } from "@/lib/server/db";
import { newToken } from "@/lib/server/login";

/** Starts phone login: returns the t.me link that opens our bot with a one-time code. */
export async function POST() {
  const bot = hasDb ? await botName() : "";
  if (!bot) return Response.json({ error: "no-bot" }, { status: 503 });
  await ensureHook();
  const t = await newToken();
  return Response.json({ t, url: `https://t.me/${bot}?start=login_${t}` });
}
