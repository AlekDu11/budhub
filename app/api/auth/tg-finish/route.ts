import { tokenCustomer } from "@/lib/server/login";
import { startSession } from "@/lib/server/session";

/** «Повернутися на сайт» button in the bot: logs in this browser too and opens the cabinet. */
export async function GET(req: Request) {
  const id = await tokenCustomer(new URL(req.url).searchParams.get("t") ?? "");
  if (id) await startSession(id);
  return Response.redirect(new URL(id ? "/cabinet" : "/register?err=tg", "https://www.diyatorg.com"), 303);
}
