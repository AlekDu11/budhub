import { db, hasDb } from "./db";

export type Review = { name: string; rating: number; text: string; at: number; verified: boolean };

/** Published reviews of one product, newest first, with the average. Empty when there is no database. */
export async function reviewsOf(code: number) {
  if (!hasDb) return { list: [] as Review[], avg: 0, count: 0 };
  try {
    const q = await db();
    const list = (await q`select name, rating, text, verified, extract(epoch from created_at)*1000 as at from reviews where code = ${code} and not hidden order by id desc limit 100`) as Review[];
    const count = list.length;
    const avg = count ? Math.round((list.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
    return { list: list.map((r) => ({ ...r, at: Number(r.at) })), avg, count };
  } catch { return { list: [] as Review[], avg: 0, count: 0 }; }
}
