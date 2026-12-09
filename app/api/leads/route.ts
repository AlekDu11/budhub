import { db, hasDb } from "@/lib/server/db";
import { notify, esc } from "@/lib/server/tg";
import { sessionId } from "@/lib/server/session";

/** Callback requests, «Уточнити ціну», «Купити в 1 клік», wholesale price requests. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const name = String(b?.name ?? "").trim().slice(0, 80), phone = String(b?.phone ?? "").trim().slice(0, 25), topic = String(b?.topic ?? "").trim().slice(0, 300);
  if (phone.replace(/\D/g, "").length < 10) return Response.json({ error: "bad" }, { status: 400 });
  if (hasDb) {
    const q = await db();
    await q`insert into leads (customer_id, name, phone, topic) values (${(await sessionId()) || null}, ${name}, ${phone}, ${topic})`;
  }
  await notify(`📞 <b>Заявка: ${esc(topic || "Зворотний дзвінок")}</b>\n${esc(name || "Без імені")}, ${esc(phone)}`).catch(() => {});
  return Response.json({ ok: true });
}
