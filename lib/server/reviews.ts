import { db, hasDb } from "./db";
import { hasBlob, readCatalogText, writeOne } from "./catalogStore";

// The codes that have any visible review, kept in a file: a product page without reviews does not wake the database.
let codes: { at: number; v: Set<number> | null } | null = null;
async function reviewCodes() {
  if (codes && Date.now() - codes.at < 600_000) return codes.v;
  let v: Set<number> | null = null;
  if (hasBlob) { try { const t = await readCatalogText("review-codes"); v = t ? new Set(JSON.parse(t) as number[]) : null; } catch { v = null; } }
  codes = { at: Date.now(), v };
  return v;
}
/** Rewrites the file of codes with reviews; called after a review is added or hidden. */
export async function exportReviewCodes() {
  if (!hasDb || !hasBlob) return;
  const q = await db();
  const r = (await q`select distinct code from reviews where not hidden`) as { code: number }[];
  await writeOne("review-codes", r.map((x) => Number(x.code)));
  codes = null;
}

export type Review = { name: string; rating: number; text: string; at: number; verified: boolean };

/** Published reviews of one product, newest first, with the average. Empty when there is no database. */
export async function reviewsOf(code: number) {
  if (!hasDb) return { list: [] as Review[], avg: 0, count: 0 };
  const has = await reviewCodes();
  if (has && !has.has(code)) return { list: [] as Review[], avg: 0, count: 0 };
  try {
    const q = await db();
    const list = (await q`select name, rating, text, verified, extract(epoch from created_at)*1000 as at from reviews where code = ${code} and not hidden order by id desc limit 100`) as Review[];
    const count = list.length;
    const avg = count ? Math.round((list.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
    return { list: list.map((r) => ({ ...r, at: Number(r.at) })), avg, count };
  } catch { return { list: [] as Review[], avg: 0, count: 0 }; }
}
