import { db, hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";
import { staff } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Who is opening the CRM: a team member (with counters for the menu), a logged-in customer without access, or a guest. */
export async function GET() {
  if (!hasDb) return Response.json({ state: "nodb" });
  const s = await staff();
  if (!s) return Response.json({ state: (await sessionId()) ? "noaccess" : "guest" });
  const q = await db();
  const c = ((await q`select (select count(*) from orders where status = 'new') as orders, (select count(*) from leads where status = 'new') as leads`) as { orders: string; leads: string }[])[0];
  return Response.json({ state: "ok", staff: s, badges: { orders: Number(c.orders), leads: Number(c.leads) } });
}
