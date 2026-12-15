import { guard, denied } from "@/lib/server/staff";
import { stampData, setStamp } from "@/lib/server/orderDocs";

export const dynamic = "force-dynamic";

/** The stamp with the director's signature that goes on invoices and delivery notes. Seen by the team; changed by owners only. */
export async function GET() {
  const s = await guard();
  if (!s) return denied();
  const img = await stampData();
  return Response.json({ has: !!img, img: img || null }, { headers: { "cache-control": "private, no-store" } });
}

export async function PUT(req: Request) {
  const s = await guard(true);
  if (!s) return denied();
  const b = await req.json().catch(() => ({}));
  if (!(await setStamp(String(b.img ?? "")))) return Response.json({ error: "bad" }, { status: 400 });
  return Response.json({ ok: true });
}

export async function DELETE() {
  const s = await guard(true);
  if (!s) return denied();
  await setStamp("");
  return Response.json({ ok: true });
}
