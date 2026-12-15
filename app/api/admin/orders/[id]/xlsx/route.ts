import { guard, denied } from "@/lib/server/staff";
import { docOrder } from "@/lib/server/orderDocs";
import { orderXlsx } from "@/lib/server/docXlsx";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const o = await docOrder(id);
  if (!o) return Response.json({ error: "none" }, { status: 404 });
  const date = new Date(o.at).toLocaleDateString("uk-UA", { timeZone: "Europe/Kyiv" });
  const x = await orderXlsx({ id, date, buyer: o.buyer, lines: o.lines });
  return new Response(new Uint8Array(x), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`Замовлення_${id}.xlsx`)}`,
      "cache-control": "private, no-store",
    },
  });
}
