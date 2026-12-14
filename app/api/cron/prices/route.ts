// Price and stock update from optbudtorg, run by Vercel Cron twice a day (see vercel.json).
// The new catalog goes to Vercel Blob and the site uses it at once — no rebuild, no GitHub step.
// Anyone may call it, but it does nothing if the last import was less than 30 minutes ago.
// ?dry=1 (CRM owners only): imports into memory and reports how it differs from the catalog in the repository.
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { fetchRows, build, type Item } from "@/lib/server/catalogImport";
import { readCatalogText, writeCatalog, hasBlob } from "@/lib/server/catalogStore";
import { guard } from "@/lib/server/staff";
import { techCats } from "@/lib/tech";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
const GAP_MS = 30 * 60 * 1000;

export async function GET(req: Request) {
  try {
    return await run(new URL(req.url).searchParams.get("dry") === "1");
  } catch (e) {
    return NextResponse.json({ ok: false, error: String((e as Error)?.message || e).slice(0, 300) }, { status: 500 });
  }
}

const parse = <T,>(t: string | null) => { try { return t ? (JSON.parse(t) as T) : null; } catch { return null; } };
const disk = (name: string) => readFile(path.join(process.cwd(), "public", "data", `${name}.json`), "utf8").catch(() => null);

async function run(dry: boolean) {
  const login = process.env.OPT_LOGIN, password = process.env.OPT_PASSWORD;
  if (!login || !password) return NextResponse.json({ ok: false, error: "no-opt-login" }, { status: 503 });
  if (dry && !(await guard(true))) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
  if (!dry && !hasBlob) return NextResponse.json({ ok: false, error: "no-blob" }, { status: 503 });

  const meta = parse<{ at?: string }>(await readCatalogText("meta"));
  if (!dry && meta?.at && Date.now() - Date.parse(meta.at) < GAP_MS) return NextResponse.json({ ok: true, skipped: true, last: meta.at });

  // the current catalog: warehouse counts and descriptions carry over, and we count what changed
  const before = new Map<number, Item>();
  for (const c of techCats) for (const x of parse<Item[]>(dry ? await disk(c.id) : await readCatalogText(c.id)) ?? []) before.set(x.c, x);
  const rows = await fetchRows(login, password);
  const { files, meta: m } = build(rows, new Map([...before].map(([c, x]) => [c, { w: x.w, d: x.d }])));

  let price = 0, stock = 0, added = 0, same = 0;
  const now = new Set<number>();
  for (const c of techCats) for (const x of (files[c.id] as Item[] | undefined) ?? []) {
    now.add(x.c);
    const b = before.get(x.c);
    if (!b) { added++; continue; }
    if (b.p !== x.p || b.sp !== x.sp) price++;
    if (b.q !== x.q) stock++;
    if (JSON.stringify(b) === JSON.stringify(x)) same++;
  }
  const removed = [...before.keys()].filter((c) => !now.has(c)).length;
  const summary = { rows: rows.length, items: now.size, price, stock, added, removed, same, counts: m.counts };
  if (dry) return NextResponse.json({ ok: true, dry: true, ...summary });

  await writeCatalog(files);
  // product pages, the Google feed and the catalog pick up the new prices on their next visit
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, ...summary, updated: m.updated });
}
