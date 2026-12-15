import { sessionId } from "@/lib/server/session";
import { docOrder, stampData } from "@/lib/server/orderDocs";
import { docPdf } from "@/lib/server/docPdf";
import { docDate } from "@/lib/docs";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
type P = { params: Promise<{ id: string }> };

/** The client's own invoice or delivery note — only once the manager has issued it. */
export async function GET(req: Request, { params }: P) {
  const me = await sessionId();
  if (!me) return Response.json({ error: "auth" }, { status: 401 });
  const id = Number((await params).id);
  const kind = new URL(req.url).searchParams.get("kind") === "waybill" ? "waybill" : "invoice";
  const o = await docOrder(id);
  if (!o || o.customer_id !== me) return Response.json({ error: "none" }, { status: 404 });
  const no = kind === "invoice" ? o.inv_no : o.wb_no;
  if (!no) return Response.json({ error: "not-issued" }, { status: 404 });
  const at = kind === "invoice" ? o.inv_at : null;
  const pdf = await docPdf({ kind, no, date: at ? docDate(new Date(at)) : null, buyer: o.buyer, lines: o.lines, stamp: (await stampData()) || null });
  const file = `${kind === "invoice" ? "Рахунок" : "Видаткова"}_${no}.pdf`;
  return new Response(new Uint8Array(pdf), { headers: { "content-type": "application/pdf", "content-disposition": `inline; filename*=UTF-8''${encodeURIComponent(file)}`, "cache-control": "private, no-store" } });
}
