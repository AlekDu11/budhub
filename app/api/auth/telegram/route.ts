import { db } from "@/lib/server/db";
import { checkLogin } from "@/lib/server/tg";
import { startSession } from "@/lib/server/session";

/** Telegram login widget redirects here with the signed user data. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const p = Object.fromEntries(u.searchParams);
  const back = (path: string) => Response.redirect(new URL(path, "https://www.diyatorg.com"), 303);
  if (!checkLogin(p)) return back("/register?err=tg");
  const q = await db();
  const name = [p.first_name, p.last_name].filter(Boolean).join(" ").slice(0, 80);
  const r = (await q`insert into customers (tg_id, tg_user, name) values (${Number(p.id)}, ${p.username ?? ""}, ${name})
    on conflict (tg_id) do update set tg_user = excluded.tg_user returning id`) as { id: number }[];
  await startSession(r[0].id);
  return back("/cabinet");
}
