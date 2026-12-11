import { botName, ensureHook } from "@/lib/server/tg";
import { hasDb } from "@/lib/server/db";

/** Which login options the site has right now (the bot name for the Telegram button). */
export async function GET() {
  await ensureHook();
  return Response.json({ bot: hasDb ? await botName() : "", google: hasDb && !!process.env.GOOGLE_CLIENT_ID, password: hasDb }, { headers: { "cache-control": "public, s-maxage=600" } });
}
