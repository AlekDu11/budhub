import { db, hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";

/** First start of the CRM: while there is no owner yet, the logged-in person can become the first one. Closes for good after that. */
export async function POST() {
  const id = hasDb ? await sessionId() : 0;
  if (!id) return Response.json({ error: "auth" }, { status: 401 });
  const q = await db();
  const r = (await q`update customers set role = 'owner' where id = ${id} and not exists (select 1 from customers where role = 'owner') returning id`) as unknown[];
  if (!r.length) return Response.json({ error: "taken" }, { status: 409 });
  return Response.json({ ok: true });
}
