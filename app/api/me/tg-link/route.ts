import { randomBytes } from "node:crypto";
import { sessionId } from "@/lib/server/session";
import { setSetting } from "@/lib/server/db";
import { botName, ensureHook } from "@/lib/server/tg";

/** «Підключити Telegram» in the cabinet: a one-time bot link that ties this account to the client's Telegram. */
export async function POST() {
  const me = await sessionId();
  if (!me) return Response.json({ error: "auth" }, { status: 401 });
  const bot = await botName();
  if (!bot) return Response.json({ error: "no-bot" }, { status: 503 });
  await ensureHook();
  const t = randomBytes(15).toString("base64url");
  await setSetting(`tglink_${t}`, `${me}.${Date.now()}`);
  return Response.json({ url: `https://t.me/${bot}?start=link_${t}` });
}
