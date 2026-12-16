import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { stock, addReceipt, type InLine } from "@/lib/server/ledger";

export const dynamic = "force-dynamic";

/** Our warehouse: what is on hand (quantity, average cost, value) and the supplier delivery notes. */
export async function GET() {
  const s = await guard();
  if (!s) return denied();
  const q = await db();
  const receipts = await q`select r.id, r.supplier, r.doc_no, r.doc_date, r.total::float, r.note, extract(epoch from r.created_at) * 1000 as at,
    (select count(*)::int from stock_moves m where m.receipt_id = r.id) as lines, c.name as by
    from receipts r left join customers c on c.id = r.created_by order by r.id desc limit 200`;
  return Response.json({ stock: await stock(), receipts });
}

/** Post a supplier's delivery note: { supplier, doc_no, doc_date, note, lines: [{ code, name, qty, cost }] }. */
export async function POST(req: Request) {
  const s = await guard();
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  const lines: InLine[] = [];
  for (const x of Array.isArray(b.lines) ? b.lines.slice(0, 2000) : []) {
    const code = Math.round(Number(x.code)), qty = Number(x.qty), cost = Math.round(Number(x.cost) * 100) / 100;
    if (!(code > 0) || !(qty > 0) || !(cost >= 0)) return Response.json({ error: "line", line: x }, { status: 400 });
    lines.push({ code, qty, cost, name: String(x.name ?? "").slice(0, 300) });
  }
  if (!lines.length) return Response.json({ error: "empty" }, { status: 400 });
  const str = (k: string, n = 200) => String(b[k] ?? "").trim().slice(0, n);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str("doc_date")) ? str("doc_date") : null;
  const r = await addReceipt({ supplier: str("supplier"), doc_no: str("doc_no", 60), doc_date: date, note: str("note", 1000) }, lines, s.id);
  return Response.json({ ok: true, ...r });
}
