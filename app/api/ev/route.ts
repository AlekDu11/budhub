import { db, hasDb } from "@/lib/server/db";

const ALLOWED = new Set(["quiz_open", "quiz_start", "quiz_done", "quiz_cart", "quiz_call"]);

/** Anonymous funnel counter: +1 to today's count of a known event. */
export async function POST(req: Request) {
  const e = String((await req.json().catch(() => ({})))?.e ?? "");
  if (!ALLOWED.has(e) || !hasDb) return Response.json({ ok: false });
  const q = await db();
  await q`insert into events (name, n) values (${e}, 1) on conflict (day, name) do update set n = events.n + 1`;
  return Response.json({ ok: true });
}
