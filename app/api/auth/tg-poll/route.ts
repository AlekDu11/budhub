import { tokenCustomer } from "@/lib/server/login";
import { startSession } from "@/lib/server/session";

/** The page that started the login asks every few seconds whether the bot has confirmed it. */
export async function GET(req: Request) {
  const id = await tokenCustomer(new URL(req.url).searchParams.get("t") ?? "");
  if (!id) return Response.json({ ok: false });
  await startSession(id);
  return Response.json({ ok: true });
}
