import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { readCatalogText } from "@/lib/server/catalogStore";

export const dynamic = "force-dynamic";

/** Price import from optbudtorg: the catalog's state and the history of runs. */
export async function GET() {
  const s = await guard();
  if (!s) return denied();
  const q = await db();
  const runs = await q`select id, extract(epoch from started_at) * 1000 as at, trigger, ok, result, items, ms from import_runs order by id desc limit 60`;
  let meta: { at?: string; updated?: string } = {};
  try { meta = JSON.parse((await readCatalogText("meta")) ?? "{}"); } catch { /* none */ }
  return Response.json({ runs, at: meta.at ?? null });
}
