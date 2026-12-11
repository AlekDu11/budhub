import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { catItems } from "@/lib/serverData";
import { isTechId } from "@/lib/tech";

export const dynamic = "force-dynamic";

/** Latest reviews with the product name. */
export async function GET() {
  const s = await guard();
  if (!s) return denied();
  const q = await db();
  const rows = (await q`select id, code, section, name, rating, text, hidden, verified, extract(epoch from created_at) * 1000 as at
    from reviews order by id desc limit 200`) as { code: number; section: string }[];
  const reviews = await Promise.all(rows.map(async (r) => {
    const it = isTechId(r.section) ? ((await catItems(r.section)) ?? []).find((x) => x.c === r.code) : undefined;
    return { ...r, product: it?.n ?? `Товар арт. ${r.code}` };
  }));
  return Response.json({ reviews });
}
