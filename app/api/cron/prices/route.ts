import { indexNow } from "@/lib/server/indexnow";
// Price and stock update from optbudtorg, run by Vercel Cron once a day at 9:20 Kyiv (see vercel.json).
// The new catalog goes to Vercel Blob and the site uses it at once — no rebuild, no GitHub step.
// Anyone may call it, but it does nothing if the last import was less than 30 minutes ago.
// ?dry=1 (CRM owners only): imports into memory and reports how it differs from the catalog in the repository.
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { fetchRows, build, parseRules, type Item } from "@/lib/server/catalogImport";
import { readCatalogText, writeCatalog, hasBlob } from "@/lib/server/catalogStore";
import { guard } from "@/lib/server/staff";
import { db, setting } from "@/lib/server/db";
import { techCats } from "@/lib/tech";
import { itemHref } from "@/lib/seo";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
const GAP_MS = 30 * 60 * 1000;

export async function GET(req: Request) {
  const u = new URL(req.url);
  const dry = u.searchParams.get("dry") === "1";
  // «Оновити зараз» in the CRM (owners only) runs at once, without the 30-minute pause
  const force = u.searchParams.get("force") === "1" && !!(await guard(true));
  const t0 = Date.now();
  try {
    const r = await run(dry, force);
    if (!dry) {
      const j = (await r.clone().json().catch(() => null)) as Record<string, unknown> | null;
      if (j && !j.skipped) await logRun(force ? "вручну" : "авто", !!j.ok, j.ok ? `${j.items} товарів · ціна змінилась ${j.price} · залишок ${j.stock} · нових ${j.added} · прибрано ${j.removed}` : String(j.error ?? ""), Number(j.items) || null, Date.now() - t0);
    }
    return r;
  } catch (e) {
    const msg = String((e as Error)?.message || e).slice(0, 300);
    if (!dry) await logRun(force ? "вручну" : "авто", false, msg, null, Date.now() - t0);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

async function logRun(trigger: string, ok: boolean, result: string, items: number | null, ms: number) {
  try { const q = await db(); await q`insert into import_runs (trigger, ok, result, items, ms) values (${trigger}, ${ok}, ${result}, ${items}, ${ms})`; } catch { /* history is optional */ }
}

const parse = <T,>(t: string | null) => { try { return t ? (JSON.parse(t) as T) : null; } catch { return null; } };
const disk = (name: string) => readFile(path.join(process.cwd(), "public", "data", `${name}.json`), "utf8").catch(() => null);

async function run(dry: boolean, force = false) {
  const login = process.env.OPT_LOGIN, password = process.env.OPT_PASSWORD;
  if (!login || !password) return NextResponse.json({ ok: false, error: "no-opt-login" }, { status: 503 });
  if (dry && !(await guard(true))) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
  if (!dry && !hasBlob) return NextResponse.json({ ok: false, error: "no-blob" }, { status: 503 });

  const meta = parse<{ at?: string }>(await readCatalogText("meta"));
  if (!dry && !force && meta?.at && Date.now() - Date.parse(meta.at) < GAP_MS) return NextResponse.json({ ok: true, skipped: true, last: meta.at });

  // the current catalog: warehouse counts and descriptions carry over, and we count what changed
  const before = new Map<number, Item>();
  const beforeCat = new Map<number, string>();
  for (const c of techCats) for (const x of parse<Item[]>(dry ? await disk(c.id) : await readCatalogText(c.id)) ?? []) { before.set(x.c, x); beforeCat.set(x.c, c.id); }
  const rows = await fetchRows(login, password);
  // «Новинки» show only items with a photo
  const media = JSON.parse(await readFile(path.join(process.cwd(), "public/data/media.json"), "utf8").catch(() => "{}")) as Record<string, unknown>;
  const photo = Object.keys(media).length > 1 ? (c: number) => String(c) in media : () => true;
  const rules = parseRules(await setting("markup").catch(() => ""));
  const { files, meta: m } = build(rows, new Map([...before].map(([c, x]) => [c, { w: x.w, d: x.d }])), new Date(), photo, rules);

  let price = 0, stock = 0, added = 0, same = 0;
  const now = new Set<number>();
  const changed: string[] = []; // product pages to refresh; the rest stay cached
  for (const c of techCats) for (const x of (files[c.id] as Item[] | undefined) ?? []) {
    now.add(x.c);
    const b = before.get(x.c);
    if (!b || JSON.stringify(b) !== JSON.stringify(x)) changed.push(itemHref(c.id, x));
    if (!b) { added++; continue; }
    if (b.p !== x.p || b.sp !== x.sp) price++;
    if (b.q !== x.q) stock++;
    if (JSON.stringify(b) === JSON.stringify(x)) same++;
  }
  const gone = [...before.keys()].filter((c) => !now.has(c));
  const removed = gone.length;
  const summary = { rows: rows.length, items: now.size, price, stock, added, removed, same, pages: changed.length, counts: m.counts };
  if (dry) return NextResponse.json({ ok: true, dry: true, ...summary });

  await writeCatalog(files);
  // product pages, the Google feed and the catalog pick up the new prices on their next visit
  // only pages whose price, stock or name changed are rendered again — not all 16 000 at once
  if (changed.length + removed > 3000) revalidatePath("/", "layout");
  else {
    for (const h of changed) revalidatePath(h);
    for (const c of gone) { const b = before.get(c); const d = beforeCat.get(c); if (b && d) revalidatePath(itemHref(d, b)); }
    for (const p of ["/merchant.xml", "/sitemap.xml", "/llms.txt"]) revalidatePath(p);
  }
  // new and changed product pages: ask Bing to crawl them now (does not wait if Bing is slow)
  const ix = changed.length ? await indexNow(changed.slice(0, 10000)).catch(() => null) : null;
  return NextResponse.json({ ok: true, ...summary, updated: m.updated, indexnow: ix?.sent ?? 0 });
}
