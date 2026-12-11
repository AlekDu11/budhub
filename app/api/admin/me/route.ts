import { db, hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";
import { staff } from "@/lib/server/staff";

export const dynamic = "force-dynamic";

/** Who is opening the CRM: a team member (with counters for the menu), a logged-in customer without access, or a guest. */
export async function GET() {
  if (!hasDb) return Response.json({ state: "nodb" });
  const s = await staff();
  if (!s) {
    if (!(await sessionId())) return Response.json({ state: "guest" });
    // the very first start: nobody owns the CRM yet, so the first logged-in person may claim it
    const q = await db();
    const none = ((await q`select not exists (select 1 from customers where role = 'owner') as none`) as { none: boolean }[])[0].none;
    return Response.json({ state: "noaccess", claimable: none });
  }
  const q = await db();
  const c = ((await q`select (select count(*) from orders where status = 'new') as orders, (select count(*) from leads where status = 'new') as leads, (select count(*) from tasks where assignee = ${s.id} and status <> 'done') as tasks`) as { orders: string; leads: string; tasks: string }[])[0];
  return Response.json({ state: "ok", staff: s, badges: { orders: Number(c.orders), leads: Number(c.leads), tasks: Number(c.tasks) } });
}
