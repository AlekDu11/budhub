// Our own product descriptions, rewritten from the supplier text so the site has no copied text.
// Stored in Postgres (table descs). Pages use them first, the supplier text only until a product is rewritten.
import { db, hasDb } from "./db";
import { hasBlob, readCatalogText, writeOne } from "./catalogStore";
import { catItems } from "@/lib/serverData";
import { techCats } from "@/lib/tech";

let ready: Promise<void> | null = null;
async function sql() {
  const q = await db();
  ready ??= (async () => {
    await q`create table if not exists descs (code int primary key, text text not null default '', fails int not null default 0, model text not null default '', created_at timestamptz not null default now())`;
    await q`alter table descs add column if not exists draft text not null default ''`;
    await q`alter table descs add column if not exists why text not null default ''`;
  })().catch((e) => { ready = null; throw e; });
  await ready;
  return q;
}

// Product pages read descriptions from a file per section, so Google crawling thousands of pages does not wake the
// database (Neon bills every hour it is awake). The rewrite cron writes the files after each run.
const cache = new Map<string, { at: number; v: Record<string, string> | null }>();
const TTL = 6 * 3600_000;
async function sectionFile(d: string) {
  const c = cache.get(d);
  if (c && Date.now() - c.at < TTL) return c.v;
  let v: Record<string, string> | null = null;
  if (hasBlob) { try { const t = await readCatalogText(`own-desc-${d}`); v = t ? JSON.parse(t) : null; } catch { v = null; } }
  cache.set(d, { at: Date.now(), v });
  return v;
}

/** All descriptions for the feeds: from the section files when they exist, else from the database. */
export async function ownDescFeed(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const c of techCats) { const f = await sectionFile(c.id); if (!f) return ownDescAll(); Object.assign(out, f); }
  return out;
}

/** Writes the descriptions of every section to its file. Returns how many were written. */
export async function exportDescs() {
  const all = await ownDescAll();
  let n = 0;
  for (const c of techCats) {
    const out: Record<string, string> = {};
    for (const it of (await catItems(c.id)) ?? []) { const t = all[String(it.c)]; if (t) out[String(it.c)] = t; }
    await writeOne(`own-desc-${c.id}`, out);
    n += Object.keys(out).length;
  }
  cache.clear();
  return n;
}

/** The rewritten description of one product, or null when it is not ready yet. With its section, read from the file. */
export async function ownDesc(code: number, d?: string): Promise<string | null> {
  if (d) { const f = await sectionFile(d); if (f) return f[String(code)] ?? null; }
  if (!hasDb) return null;
  try {
    const q = await sql();
    const r = (await q`select text from descs where code = ${code} and text <> ''`) as { text: string }[];
    return r[0]?.text || null;
  } catch { return null; }
}

/** All rewritten descriptions (for the Google feed). */
export async function ownDescAll(): Promise<Record<string, string>> {
  if (!hasDb) return {};
  try {
    const q = await sql();
    const r = (await q`select code, text from descs where text <> ''`) as { code: number; text: string }[];
    return Object.fromEntries(r.map((x) => [String(x.code), x.text]));
  } catch { return {}; }
}

/** Codes already handled: rewritten, or failed twice (left with the supplier text). */
export async function handledCodes(): Promise<Set<number>> {
  const q = await sql();
  const r = (await q`select code from descs where text <> '' or fails >= 2`) as { code: number }[];
  return new Set(r.map((x) => Number(x.code)));
}

/** True when another product already has exactly this text (colour variants must not share one description). */
export async function takenText(code: number, text: string) {
  const q = await sql();
  const r = (await q`select 1 from descs where text = ${text} and code <> ${code} limit 1`) as unknown[];
  return r.length > 0;
}

export async function saveDesc(code: number, text: string, model: string) {
  const q = await sql();
  await q`insert into descs (code, text, model) values (${code}, ${text}, ${model})
    on conflict (code) do update set text = excluded.text, model = excluded.model, created_at = now()`;
}

export async function failDesc(code: number, draft = "", why = "") {
  const q = await sql();
  await q`insert into descs (code, fails, draft, why) values (${code}, 1, ${draft}, ${why}) on conflict (code) do update set fails = descs.fails + 1, draft = excluded.draft, why = excluded.why, created_at = now()`;
}

/** Latest results, for checking the quality by eye. */
export async function descSample(n = 6) {
  const q = await sql();
  return (await q`select code, text, draft, why, fails, model from descs order by created_at desc limit ${n}`) as { code: number; text: string; draft: string; why: string; fails: number; model: string }[];
}

/** Give products that failed twice another chance (after the prompt or the checks change). */
export async function retryFailed() {
  const q = await sql();
  const r = (await q`update descs set fails = 0 where text = '' and fails >= 2 returning code`) as unknown[];
  // identical texts on different products: keep the first, rewrite the rest
  const d = (await q`delete from descs a using descs b where a.text <> '' and a.text = b.text and a.code > b.code returning a.code`) as unknown[];
  return r.length + d.length;
}

export async function descStats() {
  const q = await sql();
  const r = (await q`select count(*) filter (where text <> '')::int as done, count(*) filter (where text = '' and fails >= 2)::int as failed, max(created_at) as last from descs`) as { done: number; failed: number; last: string | null }[];
  return r[0];
}

// ——— checks on a rewritten text ———

const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean);

/** Share of the new text's 4-word phrases that also appear in the original (0 = all new wording). */
export function overlap(orig: string, text: string) {
  const g = (w: string[]) => { const s = new Set<string>(); for (let i = 0; i + 4 <= w.length; i++) s.add(w.slice(i, i + 4).join(" ")); return s; };
  const a = g(words(orig)), b = g(words(text));
  if (!b.size) return 1;
  let n = 0;
  for (const x of b) if (a.has(x)) n++;
  return n / b.size;
}

/** Why a rewritten text is not usable, or "" when it is fine. */
export function reject(orig: string, text: string) {
  const t = text.trim();
  const o = Math.min(orig.length, 4000);
  if (t.length < Math.min(200, o * 0.5)) return "short";
  if (t.length > o * 2 + 600) return "long";
  const letters = t.replace(/[^\p{L}]/gu, "");
  const cyr = letters.replace(/[^Ѐ-ӿ]/g, "").length;
  if (cyr < letters.length * 0.7) return "language";
  if (/[ыэъё]/i.test(t)) return "russian";
  // nothing about delivery, discounts or the shop: those terms live in one place on the page
  for (const w of [/доставк/i, /гаранті/i, /знижк/i, /купуйте|замовляйте/i, /наш(ому|ого|ий)? магазин/i, /diya ?torg/i]) if (w.test(t) && !w.test(orig)) return "promises";
  // the prose must be our own words; spec lists may keep technical terms, so they get more room
  const prose = t.split("\n").filter((l) => !l.trim().startsWith("•")).join(" ");
  if (overlap(orig, prose) > 0.3 || overlap(orig, t) > 0.5) return "copy";
  if (/^\s*•[^a-zа-яіїєґ\n]*[A-ZА-ЯІЇЄҐ]{4,} [A-ZА-ЯІЇЄҐ]{4,}/m.test(t)) return "caps";
  // «Живий текст»: AI clichés and dashes everywhere read as machine-written (and Google treats such text as low value)
  if (/відіграє\s+(ключову|важливу|вирішальну)\s+роль|варто\s+(зазначити|відзначити)|важливо\s+(розуміти|пам.ятати)|у\s+сучасному\s+світі|нов(ий|ого)\s+рівень|справжн(ій|ім)\s+прорив|відкриває\s+(нові\s+)?(можливості|горизонти)|ідеальн(е|им)\s+рішення|незамінн(ий|им)\s+помічник|не\s+просто\s+[^,.]{1,40},\s+а\s/i.test(t)) return "cliche";
  if ((t.match(/ [—–] /g) ?? []).length > 2) return "dashes";
  // no invented figures: every number of two or more digits (power, size, volume…) must come from the source
  const nums = (x: string) => new Set((x.replace(/(\d)[\s\u00a0](?=\d{3}\b)/g, "$1").match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(",", ".")));
  const have = nums(orig);
  for (const n of nums(t)) if ((n.length >= 2 || n.includes(".")) && !have.has(n)) return "invented";
  return "";
}
