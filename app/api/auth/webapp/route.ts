import { createHmac, timingSafeEqual } from "node:crypto";
import { db, hasDb } from "@/lib/server/db";
import { BOT_TOKEN } from "@/lib/server/tg";
import { startSession } from "@/lib/server/session";

/**
 * Login inside the Telegram Mini App: Telegram signs the user data (initData) with our bot token,
 * so the customer is logged in automatically (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app).
 */
export async function POST(req: Request) {
  const { initData } = (await req.json().catch(() => ({}))) as { initData?: string };
  if (!BOT_TOKEN || !hasDb || !initData) return Response.json({ ok: false }, { status: 400 });
  const p = new URLSearchParams(initData);
  const hash = p.get("hash") ?? "";
  p.delete("hash");
  const data = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = createHmac("sha256", "WebAppData").update(BOT_TOKEN).digest();
  const sig = createHmac("sha256", secret).update(data).digest("hex");
  if (sig.length !== hash.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(hash))) return Response.json({ ok: false }, { status: 403 });
  if (Date.now() / 1000 - Number(p.get("auth_date")) > 86400) return Response.json({ ok: false, error: "expired" }, { status: 403 });
  const u = JSON.parse(p.get("user") ?? "{}") as { id?: number; first_name?: string; last_name?: string; username?: string };
  if (!u.id) return Response.json({ ok: false }, { status: 400 });
  const q = await db();
  const name = [u.first_name, u.last_name].filter(Boolean).join(" ").slice(0, 80);
  const r = (await q`insert into customers (tg_id, tg_user, name) values (${u.id}, ${u.username ?? ""}, ${name})
    on conflict (tg_id) do update set tg_user = excluded.tg_user, name = case when customers.name = '' then excluded.name else customers.name end
    returning id, phone`) as { id: number; phone: string }[];
  await startSession(r[0].id, true);
  return Response.json({ ok: true, hasPhone: !!r[0].phone });
}
