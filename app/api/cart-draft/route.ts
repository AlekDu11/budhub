import { db, hasDb } from "@/lib/server/db";

/** The cart page saves the phone and cart once the phone is complete; nothing is sent to anyone yet. */
export async function POST(req: Request) {
  if (!hasDb) return Response.json({ ok: false });
  const b = await req.json().catch(() => null);
  const phone = String(b?.phone ?? "").replace(/[^\d+]/g, "").slice(0, 16);
  if (phone.replace(/\D/g, "").length < 10) return Response.json({ ok: false }, { status: 400 });
  const name = String(b?.name ?? "").trim().slice(0, 80);
  const summary = String(b?.summary ?? "").trim().slice(0, 800);
  const total = Math.max(0, Math.round(Number(b?.total) || 0));
  const q = await db();
  // a new draft (or an old one that was already handled) starts the 30-minute wait again
  await q`insert into cart_drafts (phone, name, summary, total) values (${phone}, ${name}, ${summary}, ${total})
    on conflict (phone) do update set name = excluded.name, summary = excluded.summary, total = excluded.total,
      created_at = case when cart_drafts.notified or cart_drafts.ordered then now() else cart_drafts.created_at end,
      notified = false, ordered = false`;
  return Response.json({ ok: true });
}
