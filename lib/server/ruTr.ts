// Russian names and descriptions of products for the /ru version, translated from our Ukrainian texts with Gemini.
// Stored in Postgres (table ru_tr); pages read them from one file per section (ru-<section>), so crawlers don't wake the DB.
import { db, hasDb } from "./db";
import { hasBlob, readCatalogText, writeOne } from "./catalogStore";
import { catItems } from "@/lib/serverData";
import { techCats } from "@/lib/tech";

let ready: Promise<void> | null = null;
async function sql() {
  const q = await db();
  ready ??= (async () => {
    await q`create table if not exists ru_tr (code int primary key, name text not null default '', text text not null default '', fails int not null default 0, why text not null default '', model text not null default '', created_at timestamptz not null default now())`;
  })().catch((e) => { ready = null; throw e; });
  await ready;
  return q;
}

export type RuTr = [name: string, text: string];
const cache = new Map<string, { at: number; v: Record<string, RuTr> | null }>();
const TTL = 6 * 3600_000;
/** Translations of one section: code → [name, description]. */
export async function ruSection(d: string): Promise<Record<string, RuTr> | null> {
  const c = cache.get(d);
  if (c && Date.now() - c.at < TTL) return c.v;
  let v: Record<string, RuTr> | null = null;
  if (hasBlob) { try { const t = await readCatalogText(`ru-${d}`); v = t ? JSON.parse(t) : null; } catch { v = null; } }
  cache.set(d, { at: Date.now(), v });
  return v;
}
export async function ruOf(code: number, d: string): Promise<RuTr | null> { return (await ruSection(d))?.[String(code)] ?? null; }

export async function saveRu(code: number, name: string, text: string, model: string) {
  const q = await sql();
  await q`insert into ru_tr (code, name, text, model) values (${code}, ${name}, ${text}, ${model}) on conflict (code) do update set name = excluded.name, text = excluded.text, model = excluded.model, why = '', created_at = now()`;
}
export async function failRu(code: number, why: string) {
  const q = await sql();
  await q`insert into ru_tr (code, fails, why) values (${code}, 1, ${why}) on conflict (code) do update set fails = ru_tr.fails + 1, why = excluded.why`;
}
/** Codes translated, or failed twice. */
export async function ruDone(): Promise<Set<number>> {
  if (!hasDb) return new Set();
  const q = await sql();
  const r = (await q`select code from ru_tr where name <> '' or fails >= 2`) as { code: number }[];
  return new Set(r.map((x) => x.code));
}
export async function ruStats() {
  const q = await sql();
  const r = (await q`select count(*) filter (where name <> '')::int as done, count(*) filter (where name = '' and fails >= 2)::int as failed from ru_tr`) as { done: number; failed: number }[];
  return r[0] ?? { done: 0, failed: 0 };
}
/** Writes every section's translations to its file. */
export async function exportRu() {
  const q = await sql();
  const rows = (await q`select code, name, text from ru_tr where name <> ''`) as { code: number; name: string; text: string }[];
  const all = new Map(rows.map((r) => [r.code, [r.name, r.text] as RuTr]));
  let n = 0;
  for (const c of techCats) {
    const out: Record<string, RuTr> = {};
    for (const it of (await catItems(c.id)) ?? []) { const t = all.get(it.c); if (t) out[String(it.c)] = t; }
    await writeOne(`ru-${c.id}`, out);
    n += Object.keys(out).length;
  }
  cache.clear();
  return n;
}
