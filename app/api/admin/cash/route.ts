import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { cashAdd, CASH_IN, CASH_OUT } from "@/lib/server/ledger";

export const dynamic = "force-dynamic";

/** Cash book: entries for ?days= (0 — all), balance, totals by category. */
export async function GET(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const days = Math.max(0, Number(new URL(req.url).searchParams.get("days") ?? 30) || 0);
  const since = days ? new Date(Date.now() - days * 864e5).toISOString() : "2000-01-01";
  const q = await db();
  const entries = await q`select k.id, k.dir, k.amount::float, k.category, k.note, k.order_id, k.receipt_id, extract(epoch from k.at) * 1000 as at, c.name as by
    from cash k left join customers c on c.id = k.created_by where k.at >= ${since} order by k.id desc limit 500`;
  const bal = ((await q`select coalesce(sum(case when dir = 'in' then amount else -amount end), 0)::float as b from cash`) as { b: number }[])[0].b;
  const cats = await q`select dir, category, sum(amount)::float as sum from cash where at >= ${since} group by dir, category order by sum desc`;
  return Response.json({ entries, balance: bal, cats, in: CASH_IN, out: CASH_OUT });
}

/** New entry: { dir: "in" | "out", amount, category, note }. */
export async function POST(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  const dir = b.dir === "out" ? "out" : "in";
  const amount = Number(b.amount);
  if (!(amount > 0)) return Response.json({ error: "amount" }, { status: 400 });
  const id = await cashAdd({ dir, amount, category: String(b.category ?? "").slice(0, 80), note: String(b.note ?? "").slice(0, 500), receipt_id: Number(b.receipt_id) || null }, s.id);
  return Response.json({ ok: true, id });
}
