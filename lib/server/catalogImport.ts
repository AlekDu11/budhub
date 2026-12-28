import { searchTitle } from "@/lib/title";
import tax from "@/lib/taxonomy.json";

/**
 * Daily catalog import from the supplier's site (optbudtorg.org), run inside Vercel (see app/api/cron/prices).
 * A TypeScript port of scripts/fetch_opt.py + scripts/import_stock.py, producing the same files:
 * one JSON per section, search.json, promo.json, new.json, hits.json, meta.json.
 * Wholesale (OPT) prices and the supplier's manager names never leave this function.
 */

export type Item = { c: number; n: string; d: string; s: string; b: string; p: number; sp: number; r: number; q: number; w: number; co: string; z?: 1 };
type Row = { group: string; code: number; name: string; country: string; torg: boolean; sale: boolean; rrc: number | null; opt: number | null; salePrice: number | null; total: number };
type Cat = { id: string; hidden?: boolean; auto?: string[]; merge?: Record<string, string[]>; subs: { n: string; g: string[]; re?: string }[] };

const BASE = "https://optbudtorg.org/api";
const CATS = (tax as unknown as { cats: Cat[] }).cats;
// (supplier group prefix, section, subcategory) — the longest prefix wins
// a sub with «re» takes only products whose name matches it (one supplier group split into several subs)
const SUB = CATS.flatMap((c) => c.subs.flatMap((s) => s.g.map((g) => [g, c.id, s.n, s.re ? new RegExp(s.re, "i") : null] as const)))
  .map((x, i) => [x, i] as const).sort((a, b) => b[0][0].length - a[0][0].length || a[1] - b[1]).map(([x]) => x);
const AUTO = CATS.flatMap((c) => (c.auto ?? []).map((g) => [g, c.id] as const)).sort((a, b) => b[0].length - a[0].length);
const AUTOS = new Set(CATS.filter((c) => c.auto?.length).map((c) => c.id));
const HIDDEN = new Set(CATS.filter((c) => c.hidden).map((c) => c.id));
const BRAND_FIX: Record<string, string> = { "ФОРТЕ": "FORTE", "Х-TREME": "X-TREME", GH: "GRUNHELM" };
/** A price rule set in CRM → Імпорт: for a section or one subcategory, the site price = OPT or RRC + pct %. No rule → OPT as is. */
export type MarkupRule = { d: string; sub?: string; base: "opt" | "rrc"; pct: number };
export function parseRules(v: string): MarkupRule[] {
  try {
    const a = JSON.parse(v || "[]");
    return Array.isArray(a) ? a.filter((r) => r && typeof r.d === "string" && (r.base === "opt" || r.base === "rrc") && Number.isFinite(r.pct) && r.pct > -50 && r.pct <= 300)
      .map((r) => ({ d: r.d, sub: typeof r.sub === "string" && r.sub ? r.sub : undefined, base: r.base, pct: Number(r.pct) })) : [];
  } catch { return []; }
}
/** The rule for one product: a subcategory rule wins over its section's. */
const ruleFor = (rules: MarkupRule[], d: string, sub: string) => rules.find((r) => r.d === d && r.sub === sub) ?? rules.find((r) => r.d === d && !r.sub);

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
/** Python's round(): halves go to the even number, so prices match the old importer exactly. */
const pyRound = (x: number) => { const f = Math.floor(x), d = x - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : f % 2 === 0 ? f : f + 1; };
const nice = (t: string) => { t = t.replace(/\s+/g, " ").replace(/^[ .,-]+|[ .,-]+$/g, ""); return t ? t[0].toUpperCase() + t.slice(1).toLowerCase() : t; };
const isUpper = (s: string) => /\p{L}/u.test(s) && s === s.toUpperCase() && s !== s.toLowerCase();
const pyTitle = (s: string) => s.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());

function autoSub(group: string, cid: string) {
  const top = group.split(/ \(| - /)[0].trim();
  const m = group.match(/\(([^()]+)\)/);
  if (cid === "hand" && top.startsWith("РІ.")) return nice(top.slice(3));
  if (top === "ВМ" && !m) return "Витратні матеріали";
  if (m) return nice(m[1].split(",")[0]);
  return nice(top.split(".").at(-1)!);
}
// «merge» in a section joins several supplier subcategories into one (all vacuum cleaners together)
const MERGE = new Map(CATS.flatMap((c) => Object.entries(c.merge ?? {}).flatMap(([to, from]) => from.map((f) => [`${c.id}|${f}`, to] as const))));
const merged = (r: [string, string]): [string, string] => [r[0], MERGE.get(`${r[0]}|${r[1]}`) ?? r[1]];
function classify(group: string, name = ""): [string, string] | null {
  const s = SUB.find((x) => group.startsWith(x[0]) && (!x[3] || x[3].test(name)));
  if (s) return merged([s[1], s[2]]);
  const a = AUTO.find((x) => group.startsWith(x[0]));
  return a ? merged([a[1], autoSub(group, a[1])]) : null;
}

/**
 * Stock we sell from: only the «Центральні» and «Київ» warehouses (optbudtorg cols 2 and 3; col 1 is all hubs).
 * Goods that sit only in regional hubs show as «Під замовлення». Partners' decision 28.12.
 */
function ownStock(x: Record<string, unknown>) {
  const c = x.cols as Record<string, unknown> | undefined;
  if (!c || typeof c !== "object") return num(x.total) ?? 0;
  return Math.max(0, num(c["2"]) ?? 0) + Math.max(0, num(c["3"]) ?? 0);
}

/** Reads the whole live catalog (about 26 thousand rows, ~520 pages) from optbudtorg. */
export async function fetchRows(login: string, password: string) {
  const r = await fetch(`${BASE}/login`, { method: "POST", headers: { "content-type": "application/json", "user-agent": "budhub-price-sync/1.0" }, body: JSON.stringify({ login, password }) });
  if (!r.ok) throw new Error(`Вхід на optbudtorg не вдався: ${r.status}`);
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
  const auth = await r.json().catch(() => ({})) as { token?: string };
  const headers: Record<string, string> = { "user-agent": "budhub-price-sync/1.0", ...(cookie ? { cookie } : {}), ...(auth.token ? { authorization: `Bearer ${auth.token}` } : {}) };
  const page = async (n: number) => {
    for (let a = 0; a < 4; a++) {
      const x = await fetch(`${BASE}/products?page=${n}&sort=code&q=&instock=0&grp=__all`, { headers, cache: "no-store" }).catch(() => null);
      if (x?.ok) return (await x.json()) as { pages: number; total?: number; items: Record<string, unknown>[] };
      await new Promise((res) => setTimeout(res, 2000 + a * 3000));
    }
    throw new Error(`Сторінка ${n} не завантажилась`);
  };
  const first = await page(1);
  const items = [...first.items];
  // 4 pages at a time — gentle on the supplier's server, done in about a minute
  for (let n = 2; n <= first.pages; n += 4) {
    const batch = await Promise.all(Array.from({ length: Math.min(4, first.pages - n + 1) }, (_, i) => page(n + i)));
    for (const b of batch) items.push(...b.items);
  }
  const rows: Row[] = items.map((x) => {
    const grp = String(x.grp ?? "").trim(), sub = String(x.sub ?? "").trim(), brand = String(x.brand ?? "").trim();
    return {
      group: grp + (sub ? ` (${sub})` : "") + (brand ? ` - ${brand}` : ""), code: Number(x.code), name: String(x.name ?? ""), country: String(x.country ?? ""),
      torg: !!x.torg, sale: !!x.sale, rrc: num(x.rrc), opt: num(x.opt), salePrice: num(x.sale_price), total: ownStock(x),
    };
  });
  if (rows.length < 0.8 * (first.total ?? rows.length)) throw new Error(`Отримано лише ${rows.length} з ${first.total} товарів — оновлення скасовано`);
  return rows;
}

/** Builds the site catalog from the rows. `prev` keeps warehouse counts and descriptions from the last import. */
export function build(rows: Row[], prev: Map<number, { w: number; d: string }>, now = new Date(), hasPhoto: (code: number) => boolean = () => true, rules: MarkupRule[] = []) {
  const groups = new Map<string, { rows: Row[]; d: string; sub: string }>();
  for (const r of rows) {
    if (!Number.isFinite(r.code) || !r.group) continue;
    let k = classify(r.group.replace("НЕ ПРОДАЖА", "").replace(/^[ -]+|[ -]+$/g, ""), r.name) ?? classify(r.group, r.name);
    if (!k && r.group.includes("НЕ ПРОДАЖА")) {
      const top = r.group.split(" (")[0].trim();
      k = top === "АГРО" ? ["agro", ""] : top === "МОТОТЕХНІКА" ? ["transport", ""] : null;
    }
    if (!k || HIDDEN.has(k[0])) continue;
    const key = `${k[0]}\u0000${r.name.trim()}`;
    if (!groups.has(key)) groups.set(key, { rows: [], d: k[0], sub: k[1] });
    groups.get(key)!.rows.push(r);
  }
  const out = new Map<string, Item[]>();
  for (const [key, g] of groups) {
    const name = key.split("\u0000")[1];
    const main = g.rows.find((x) => !x.torg) ?? g.rows[0];
    const sub = g.sub || "Запчастини та комплектуючі";
    const ask = (!main.rrc && !main.opt) || g.rows.some((x) => x.group.includes("НЕ ПРОДАЖА"));
    const qty = g.rows.reduce((s, x) => s + (x.total || 0), 0);
    const old = prev.get(main.code);
    const wh = old ? old.w : qty > 0 ? 1 : 0;
    const rule = ruleFor(rules, g.d, merged([g.d, sub])[1]);
    const from = rule?.base === "rrc" ? main.rrc || main.opt : main.opt || main.rrc;
    const base = ask || !from ? 0 : rule ? Math.ceil(from * (1 + rule.pct / 100)) : main.opt ? Math.ceil(main.opt) : pyRound(main.rrc!);
    const saleP = main.salePrice && base && main.salePrice < base ? pyRound(main.salePrice) : 0;
    let brand = g.rows[0].group.includes(" - ") ? g.rows[0].group.slice(g.rows[0].group.lastIndexOf(" - ") + 3).trim() : "";
    brand = BRAND_FIX[brand] ?? brand;
    const it: Item = {
      c: main.code, n: name, d: old?.d || main.name.trim(), s: sub, b: isUpper(brand) && brand.length > 3 ? pyTitle(brand) : brand,
      p: base, sp: saleP, r: saleP || base, q: Math.trunc(qty), w: wh, co: main.country.trim(),
      ...(g.rows.some((x) => x.sale) && base ? { z: 1 as const } : {}),
    };
    if (!out.has(g.d)) out.set(g.d, []);
    out.get(g.d)!.push(it);
  }
  // small subcategories (under 3 items) in auto-built sections go to «Інше»
  for (const [d, items] of out) {
    if (!AUTOS.has(d)) continue;
    const cnt = new Map<string, number>();
    for (const x of items) cnt.set(x.s, (cnt.get(x.s) ?? 0) + 1);
    for (const x of items) if ((cnt.get(x.s) ?? 0) < 3) x.s = "Інше";
  }
  const kyiv = new Date(now.getTime() + 2 * 3600 * 1000);
  const stamp = `${String(kyiv.getUTCDate()).padStart(2, "0")}_${String(kyiv.getUTCMonth() + 1).padStart(2, "0")}_${kyiv.getUTCFullYear()}`;
  const meta = { source: `Остатки ${stamp}`, updated: stamp.replace(/_/g, "."), at: now.toISOString(), counts: {} as Record<string, number>, subs: {} as Record<string, Record<string, number>> };
  const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  const files: Record<string, unknown> = {};
  for (const [d, items] of out) {
    const subs: Record<string, number> = {};
    for (const x of items) subs[x.s] = (subs[x.s] ?? 0) + 1;
    meta.subs[d] = subs;
    items.sort((a, b) => cmp(a.s, b.s) || b.q - a.q || cmp(a.n, b.n));
    files[d] = items;
    meta.counts[d] = items.length;
  }
  // compact search index: [code, section, name as buyers search it, subcategory, price, old price, in stock, supplier name]
  files.search = [...out].flatMap(([d, items]) => items.map((x) => [x.c, d, searchTitle(x.n, x.b), x.s, x.sp || x.p, x.sp ? x.p : 0, x.q > 0 ? 1 : 0, x.n]));
  // ready-made picks for the home page, promotions and new arrivals
  const flat = [...out].flatMap(([d, items]) => items.filter((x) => x.q > 0 && x.p > 0).map((x) => ({ ...x, k: d })));
  const byPop = (a: Item, b: Item) => b.w - a.w || b.q - a.q;
  files.promo = flat.filter((x) => x.z || x.sp).sort(byPop).slice(0, 400);
  files.new = newArrivals(flat, hasPhoto);
  files.hits = [...flat].sort(byPop).slice(0, 300);
  files.meta = meta;
  return { files, meta };
}

/** «Новинки»: the newest items that have a real photo and cost 3000 ₴ or more,
 *  one per model (colour variants collapsed), sections mixed so one section does not fill the page. */
export function newArrivals<T extends Item & { k: string }>(flat: T[], hasPhoto: (code: number) => boolean, size = 200, minPrice = 3000) {
  const model = (n: string) => n.toLowerCase().replace(/\s*\([^()]*\)\s*$/, "").split(",")[0].replace(/\s+(чорн|сір|син|червон|біл|зелен|жовт|помаранч|корич|беж|фіолет|рож|графіт|хакі)\S*$/u, "").trim();
  const seen = new Set<string>();
  const bySec = new Map<string, T[]>();
  for (const x of [...flat].sort((a, b) => b.c - a.c)) {
    if ((x.sp || x.p) < minPrice || !hasPhoto(x.c)) continue;
    const m = model(x.n);
    if (seen.has(m)) continue;
    seen.add(m);
    if (!bySec.has(x.k)) bySec.set(x.k, []);
    bySec.get(x.k)!.push(x);
  }
  // round-robin over sections, newest section first
  const queues = [...bySec.values()].sort((a, b) => b[0].c - a[0].c);
  const out: T[] = [];
  while (out.length < size && queues.some((q) => q.length)) for (const q of queues) { const x = q.shift(); if (x) out.push(x); if (out.length >= size) break; }
  return out;
}
