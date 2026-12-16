import { guard, denied } from "@/lib/server/staff";
import { docOrder, docNumber, stampData } from "@/lib/server/orderDocs";
import { docPdf } from "@/lib/server/docPdf";
import { docDate } from "@/lib/docs";
import { logOrder, updateOrder } from "@/lib/server/orders";
import { db } from "@/lib/server/db";
import { writeOff } from "@/lib/server/ledger";
import { actorName } from "@/lib/server/staff";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
type P = { params: Promise<{ id: string }> };

/** PDF: ?kind=invoice (рахунок на оплату) or ?kind=waybill (видаткова накладна); &stamp=0 without the stamp and signature. */
export async function GET(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const u = new URL(req.url);
  const kind = u.searchParams.get("kind") === "waybill" ? "waybill" : "invoice";
  const o = await docOrder(id);
  if (!o) return Response.json({ error: "none" }, { status: 404 });
  // ?preview=1 shows the document without giving it a number or writing the history
  const preview = u.searchParams.get("preview") === "1";
  const first = !preview && (kind === "invoice" ? !o.inv_no : !o.wb_no);
  const no = await docNumber(id, kind, preview);
  const fresh = (await docOrder(id))!;
  const at = kind === "invoice" ? fresh.inv_at : fresh.wb_at;
  // a delivery note leaves the date blank, like the paper ones: it is written in when the goods are handed over
  const date = kind === "invoice" ? docDate(at ? new Date(at) : new Date()) : u.searchParams.get("dated") === "1" ? docDate(new Date()) : null;
  const stamp = u.searchParams.get("stamp") === "0" ? null : (await stampData()) || null;
  let pdf: Buffer;
  try { pdf = await docPdf({ kind, no, date, buyer: o.buyer, lines: o.lines, stamp }); }
  catch (e) { return Response.json({ error: "pdf", detail: String((e as Error)?.message || e).slice(0, 300) }, { status: 500 }); }
  if (first) await logOrder(id, actorName(s), "doc", `${kind === "invoice" ? "Рахунок" : "Видаткова накладна"} №${no}`, s.id);
  // our delivery note: the goods leave our warehouse (management accounting)
  if (first && kind === "waybill") await writeOff(id, o.lines, actorName(s), s.id);
  // as in optbudtorg: an order with an invoice is confirmed (the client hears about it in Telegram)
  if (first && kind === "invoice") {
    const q = await db();
    const st = ((await q`select status from orders where id = ${id}`) as { status: string }[])[0]?.status;
    if (st === "new") await updateOrder(id, { status: "confirmed" }, actorName(s), "crm", s.id);
  }
  const file = `${kind === "invoice" ? "Рахунок" : "Видаткова"}_${no}_замовлення_${id}.pdf`;
  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${u.searchParams.get("dl") === "1" ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(file)}`,
      "cache-control": "private, no-store",
    },
  });
}
