import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { send, esc } from "@/lib/server/tg";
import { logReply } from "@/lib/server/leads";
import { actorName } from "@/lib/server/staff";

type P = { params: Promise<{ id: string }> };

/** A manager answers a Telegram question from the CRM: the customer gets it from the bot. */
export async function POST(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const text = String((await req.json().catch(() => ({})))?.text ?? "").trim().slice(0, 1500);
  if (!text) return Response.json({ error: "empty" }, { status: 400 });
  const q = await db();
  const l = ((await q`select tg_id from leads where id = ${id}`) as { tg_id: string | null }[])[0];
  if (!l?.tg_id) return Response.json({ error: "no_tg" }, { status: 400 });
  const r = await send(l.tg_id, `💬 <b>Менеджер DIYA TORG:</b>\n${esc(text)}`);
  if (!r?.ok) return Response.json({ error: "tg" }, { status: 502 });
  await logReply(Number(l.tg_id), actorName(s), text);
  await q`update leads set handled_by = ${s.id} where id = ${id}`;
  return Response.json({ ok: true });
}
