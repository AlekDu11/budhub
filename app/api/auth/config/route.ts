import { botName } from "@/lib/server/tg";
import { hasDb } from "@/lib/server/db";

/** Which login options the site has right now (the bot name for the Telegram button). */
export async function GET() {
  return Response.json({ bot: hasDb ? await botName() : "" }, { headers: { "cache-control": "public, s-maxage=600" } });
}
