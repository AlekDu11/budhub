import { hasDb } from "@/lib/server/db";
import { sessionId } from "@/lib/server/session";
import { acceptInvite } from "@/lib/server/staff";

/** Accepts a CRM invitation for the logged-in customer. */
export async function POST(req: Request) {
  const id = hasDb ? await sessionId() : 0;
  if (!id) return Response.json({ error: "auth" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const role = await acceptInvite(String(b.code ?? "").slice(0, 40), id);
  if (!role) return Response.json({ error: "invite" }, { status: 400 });
  return Response.json({ ok: true, role });
}
