import { sessionId } from "@/lib/server/session";
import { docOrder } from "@/lib/server/orderDocs";
import { orderXlsx } from "@/lib/server/docXlsx";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

/** Excel of the client's own order. */
export async function GET(_: Request, { params }: P) {
  const me = await sessionId();
  if (!me) return Response.json({ error: "auth" }, { status: 401 });
  const id = Number((await params).id);
  const o = await docOrder(id);
  if (!o || o.customer_id !== me) return Response.json({ error: "none" }, { status: 404 });
  const x = await orderXlsx({ id, date: new Date(o.at).toLocaleDateString("uk-UA", { timeZone: "Europe/Kyiv" }), buyer: o.buyer, lines: o.lines });
  return new Response(new Uint8Array(x), { headers: { "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`Замовлення_${id}.xlsx`)}`, "cache-control": "private, no-store" } });
}
