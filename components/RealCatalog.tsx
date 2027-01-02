"use client";
import { searchTitle } from "@/lib/title";
import { matchQuery } from "@/lib/ruua";
import { featuredRank } from "@/lib/featured";
import { itemHref } from "@/lib/seo";
import { openCallback } from "@/lib/leadStore";
import Link from "@/components/L";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { loadState, saveState, useScrollRestore } from "@/lib/backRestore";
import { fmt } from "@/lib/data";
import { techCat, techImg, isTechId, type TechId, techHref } from "@/lib/tech";
import { SPECS, FX_SECTIONS, type Fx } from "@/lib/specs";
import { useAuth } from "./auth";
import { DirIcon, Ico, I } from "./Icons";
import { T, useT, useRu } from "@/components/T";

/** One product from the supplier price list (public/data/<dir>.json, built by scripts/import_stock.py). */
export type Item = { c: number; n: string; d: string; s: string; b: string; p: number; sp: number; r: number; q: number; w: number; co: string; z?: number; k?: TechId };
export type Meta = { source: string; updated: string; counts: Record<string, number> };

const catCache = new Map<string, Promise<Item[]>>();
export const loadCat = (d: string) => {
  if (!catCache.has(d)) catCache.set(d, fetch(`/data/${d}.json`).then((r) => r.json()).catch(() => []));
  return catCache.get(d)!;
};
export function useItems(d: TechId | null) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  useEffect(() => {
    if (!d) return;
    setItems(null);
    let alive = true;
    loadCat(d).then((x) => alive && setItems(x));
    fetch("/data/meta.json").then((r) => r.json()).then((x) => alive && setMeta(x)).catch(() => {});
    return () => { alive = false; };
  }, [d]);
  return { items, meta };
}

type Media = Record<string, { i: string[]; ch: [string, string][] }> & { _base?: string };
let mediaCache: Promise<Media> | null = null;
export function useMedia() {
  const [m, setM] = useState<Media>({});
  useEffect(() => {
    mediaCache ??= fetch("/data/media.json").then((r) => r.json()).catch(() => ({}));
    mediaCache.then(setM);
  }, []);
  const get = (c: number) => (m[String(c)] as { i: string[]; ch: [string, string][] } | undefined);
  const url = (p: string) => (p.startsWith("http") || p.startsWith("/") ? p : (m._base ?? "") + p);
  return { get, url, ready: "_base" in m };
}

let fxCache: Promise<Record<string, Fx>> | null = null;
/** Supplier characteristics for filters (engine size, power, type...), only in sections that have the file. */
function useFx(d: TechId) {
  const on = FX_SECTIONS.has(d);
  const [m, setM] = useState<Record<string, Fx> | null>(null);
  useEffect(() => {
    if (!on) return;
    fxCache ??= fetch("/data/filters.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    fxCache.then(setM);
  }, [on]);
  // undefined: the section has no file (filters read the name); null: no data for this product
  return useCallback((it: Item): Fx | null | undefined => (on ? m?.[String(it.c)] ?? null : undefined), [on, m]);
}

let coversCache: Promise<Record<string, Record<string, string>>> | null = null;
/** Cover photo of every section and subcategory: its most popular product that has a photo. */
// bump when covers.json changes: browsers otherwise keep the old file for up to a day
const COVERS_V = "2026-12-29";
export function useCovers() {
  const [c, setC] = useState<Record<string, Record<string, string>>>({});
  useEffect(() => {
    coversCache ??= fetch(`/data/covers.json?v=${COVERS_V}`).then((r) => r.json()).catch(() => ({}));
    coversCache.then(setC);
  }, []);
  return (d: string, sub = "_") => c[d]?.[sub] ?? "";
}

/** A catalog section as a card with the photo of its most popular product. */
export function CatCard({ id, name, count, href }: { id: TechId; name: string; count: number; href: string }) {
  const cover = useCovers();
  const img = cover(id);
  return (
    <Link href={href} className="group flex flex-col rounded-2xl bg-card p-2.5 shadow-[inset_0_0_0_1px_var(--color-rule)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_var(--color-temper)] md:p-3">
      <span className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-white">
        {img ? <img src={img} alt="" loading="lazy" className="h-[78%] w-[78%] object-contain transition-transform duration-300 group-hover:scale-105" /> : <DirIcon id={id} className="h-10 w-10 text-temper/60" />}
      </span>
      <span className="mt-2.5 px-1 text-[14.5px] font-semibold leading-tight md:text-[15.5px]"><T>{name}</T></span>
      <span className="tnum px-1 pb-1 pt-0.5 text-[12.5px] text-mist">{count.toLocaleString("uk-UA")} <T>товарів</T></span>
    </Link>
  );
}

/** Cart line for a supplier item. */
export const lineOf = (it: Item, d: TechId, img?: string, qty = 1) => ({ c: `${d}:${it.c}`, d, name: searchTitle(it.n, it.b), price: it.sp || it.p, reg: it.r, img, qty });

export const shortName = (n: string) => n.replace(/\s*\([^()]*\)\s*$/, "").trim();
export const isReal = isTechId;

export function RealPrice({ it, big = false }: { it: Item; big?: boolean }) {
  const now = it.sp || it.p;
  const cls = big ? "text-[34px]" : "text-[21px]";
  if (!it.p) return <span className="block"><span className="block h-[18px]" /><span className="block font-display text-[17px] font-semibold leading-tight text-graphite"><T>Ціна за запитом</T></span></span>;
  return (
    <span className="block">
      {it.sp ? <span className="tnum block text-[12.5px] text-mist line-through">{fmt(it.p)} грн</span> : <span className="block h-[18px]" />}
      <span className={`tnum block font-display font-semibold leading-none tracking-[-0.02em] ${it.sp ? "text-temper" : ""} ${cls}`}>{fmt(now)} <span className="text-[13px] font-normal text-graphite"><T>грн</T></span></span>
    </span>
  );
}

function Stock({ it }: { it: Item }) {
  return it.q > 0
    ? <span className="flex items-center gap-1 font-medium text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok" /><T>Є в наявності</T></span>
    : <span className="flex items-center gap-1 font-medium text-warn"><span className="h-1.5 w-1.5 rounded-full bg-warn" /><T>Під замовлення</T></span>;
}

/** Russian product names of a section (from the translation files), loaded once per section on /ru pages. */
const ruNameCache = new Map<string, Promise<Record<string, [string, string]>>>();
export function useRuName(d: TechId) {
  const ru = useRu();
  const [m, setM] = useState<Record<string, [string, string]> | null>(null);
  useEffect(() => {
    if (!ru) return;
    if (!ruNameCache.has(d)) ruNameCache.set(d, fetch(`/api/catalog/ru-${d}`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
    let live = true;
    ruNameCache.get(d)!.then((v) => live && setM(v));
    return () => { live = false; };
  }, [d, ru]);
  return (it: Item) => (ru && m?.[String(it.c)]?.[0]) || searchTitle(it.n, it.b);
}

export function Card({ it, d }: { it: Item; d: TechId }) {
  const nameOf = useRuName(d);
  const { user, addToCart, favs, toggleFav } = useAuth();
  const { get, url } = useMedia();
  const md = get(it.c);
  const key = `${d}:${it.c}`;
  const fav = favs.includes(key);
  const [added, setAdded] = useState(false);
  const href = itemHref(d, it);
  const off = it.sp ? Math.round((1 - it.sp / it.p) * 100) : 0;
  return (
    <article className="group relative flex flex-col rounded-2xl bg-card p-3 shadow-[inset_0_0_0_1px_var(--color-rule)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-rule),0_18px_40px_-22px_rgba(14,17,22,.45)]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className={`relative grid aspect-square place-items-center overflow-hidden rounded-xl ${md ? "bg-white" : "bg-paper text-mist"}`}>
        {md ? <img src={url(md.i[0])} alt="" loading="lazy" className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.05]" /> : <span className="flex flex-col items-center gap-1.5"><DirIcon id={d} className="h-9 w-9 opacity-60" /><span className="text-[12px]"><T>Фото незабаром</T></span></span>}
        <span className="absolute bottom-2 right-2 rounded-md bg-white/80 px-1.5 py-0.5 text-[11px] font-semibold text-graphite">{it.b}</span>
      </Link>
      <span className="pointer-events-none absolute left-5 top-5 flex flex-col items-start gap-1">
        {off > 0 && <span className="rounded-md bg-temper px-2 py-0.5 text-[12px] font-semibold text-white"><T>Акція</T> −{off}%</span>}
        {it.z ? <span className="rounded-md bg-temper px-2 py-0.5 text-[12px] font-semibold text-white"><T>Розпродаж</T></span> : null}
        {it.q > 0 && it.q <= 5 && <span className="rounded-md bg-[#FFF1E6] px-2 py-0.5 text-[12px] font-semibold text-[#B4530A]"><T>Залишилось</T> {it.q} шт</span>}
      </span>
      <button onClick={() => toggleFav(key)} aria-pressed={fav} aria-label="В обране" className={`absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-[0_1px_4px_rgba(0,0,0,.08)] ${fav ? "text-temper" : "text-graphite hover:text-ink"}`}>
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={I.heart} /></svg>
      </button>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <div className="flex items-center gap-2 text-[12px] text-mist"><Stock it={it} /></div>
        <h3 className="mt-1.5 line-clamp-2 min-h-[42px] text-[15px] font-semibold leading-snug [hyphens:manual] max-sm:text-[14px]"><Link href={href} className="hover:text-temper">{hyph(nameOf(it))}</Link></h3>
        <p className="mt-1 text-[12.5px] text-graphite"><T>{it.s}</T></p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            <RealPrice it={it} />
            {it.p > 0 && <Link href="/register?b2b=1" className="mt-1.5 block text-[11.5px] leading-tight text-graphite hover:text-temper"><T>Підприємцям —</T> <span className="font-semibold text-temper underline-offset-2 hover:underline"><T>оптові ціни</T></span></Link>}
          </div>
          {!it.p ? <button onClick={() => openCallback(`Уточнити ціну: ${shortName(it.n)} (арт. ${it.c})`)} className="h-11 flex-none rounded-xl border-2 border-temper px-3 text-[13.5px] font-semibold text-temper hover:bg-temper-soft"><T>Уточнити ціну</T></button> : <button onClick={() => { addToCart(lineOf(it, d, md ? url(md.i[0]) : undefined)); setAdded(true); }} aria-label={added ? "Додано в кошик" : `Додати в кошик: ${shortName(it.n)}`} className={`grid h-11 w-11 flex-none place-items-center rounded-xl text-white ${added ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}>
            <Ico d={added ? "M5 12l5 5 9-10" : I.cart} />
          </button>}
        </div>
      </div>
    </article>
  );
}

function Table({ list, d }: { list: Item[]; d: TechId }) {
  const { user, addToCart } = useAuth();
  const [done, setDone] = useState<Record<number, boolean>>({});
  return (
    <div className="overflow-x-auto rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
      <table className="w-full min-w-[760px] text-[14px]">
        <thead>
          <tr className="border-b border-rule text-left text-[12.5px] text-graphite">
            <th className="px-2 py-3 font-medium"><T>Найменування</T></th><th className="px-2 py-3 font-medium"><T>Бренд</T></th>
            <th className="px-2 py-3 text-right font-medium">{user ? "Ваша ціна" : "Ціна"}</th><th className="px-2 py-3 text-right font-medium"><T>Залишок</T></th><th className="px-4 py-3 text-right font-medium"><T>Замовити</T></th>
          </tr>
        </thead>
        <tbody>
          {list.map((it) => (
            <tr key={it.c} className="border-b border-rule-soft last:border-0 hover:bg-paper">
              <td className="px-4 py-2.5"><Link href={itemHref(d, it)} className="font-medium hover:text-temper">{searchTitle(it.n, it.b)}</Link>{it.sp > 0 && <span className="ml-2 rounded bg-temper px-1.5 text-[11.5px] font-semibold text-white"><T>Акція</T></span>}</td>
              <td className="px-2 py-2.5 text-graphite">{it.b}</td>
              <td className="tnum px-2 py-2.5 text-right font-semibold">{it.p ? <>{fmt(it.sp || it.p)} <span className="font-normal text-graphite"><T>грн</T></span></> : <span className="font-normal text-graphite"><T>за запитом</T></span>}</td>
              <td className={`tnum px-2 py-2.5 text-right ${it.q ? "text-ok" : "text-warn"}`}>{it.q ? (it.q > 50 ? "50+" : it.q) : "—"}</td>
              <td className="px-4 py-2">
                <div className="flex items-center justify-end gap-1.5">
                  <label htmlFor={`q${it.c}`} className="sr-only"><T>Кількість</T></label>
                  <input id={`q${it.c}`} type="number" min={1} placeholder="к-сть" className="tnum h-9 w-20 rounded-lg border border-rule px-2 text-[14px]" />
                  {!it.p ? <button onClick={() => openCallback(`Уточнити ціну: ${shortName(it.n)} (арт. ${it.c})`)} className="h-9 rounded-lg border-2 border-temper px-2.5 text-[13px] font-semibold text-temper"><T>Уточнити</T></button> : <button onClick={() => { const el = document.getElementById(`q${it.c}`) as HTMLInputElement | null; addToCart(lineOf(it, d, undefined, Math.max(1, Number(el?.value) || 1))); setDone({ ...done, [it.c]: true }); }} aria-label={`Додати: ${shortName(it.n)}`} className={`grid h-9 w-9 place-items-center rounded-lg text-white ${done[it.c] ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}><Ico d={done[it.c] ? "M5 12l5 5 9-10" : I.plus} className="h-4 w-4" /></button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const PAGE = 48;
type Sort = "pop" | "cheap" | "dear" | "sale" | "new" | "power";

export function RealCatalog({ d, q: q0 = "", sub: sub0 = "" }: { d: TechId; q?: string; sub?: string }) {
  const t = useT();
  const tr = t;
  const { user } = useAuth();
  const { items, meta } = useItems(d);
  const { get, ready } = useMedia();
  // after «Back» from a product page: the same filters, depth and scroll as before
  const KEY = `cat:${d}:${sub0}:${q0}`;
  type Saved = { q: string; subs: string[]; brands: string[]; onlyStock: boolean; onlySale: boolean; onlyPhoto: boolean; sort: Sort; view: "grid" | "table"; page: number; allSubs: boolean; spec?: Record<string, string[]>; lo?: string; hi?: string };
  const [sv] = useState(() => loadState<Saved>(KEY));
  const [q, setQ] = useState(sv?.q ?? q0);
  const [subs, setSubs] = useState<string[]>(sv?.subs ?? (sub0 ? [sub0] : []));
  const [brands, setBrands] = useState<string[]>(sv?.brands ?? []);
  const [onlyStock, setOnlyStock] = useState(sv?.onlyStock ?? true);
  const [onlySale, setOnlySale] = useState(sv?.onlySale ?? false);
  const [onlyPhoto, setOnlyPhoto] = useState(sv?.onlyPhoto ?? false);
  const [sort, setSort] = useState<Sort>(sv?.sort ?? "pop");
  const [view, setView] = useState<"grid" | "table">(sv?.view ?? "grid");
  const [page, setPage] = useState(sv?.page ?? 1);
  const [allSubs, setAllSubs] = useState(sv?.allSubs ?? false);
  const [spec, setSpec] = useState<Record<string, string[]>>(sv?.spec ?? {});
  const [lo, setLo] = useState(sv?.lo ?? "");
  const [hi, setHi] = useState(sv?.hi ?? "");
  const [showF, setShowF] = useState(false);
  const cover = useCovers();
  const fxOf = useFx(d);
  // reset to page 1 only when the section or a filter really changes (not on the first render, so «Back» keeps the depth)
  const dKey = `${d}|${sub0}`;
  const prevD = useRef(dKey);
  useEffect(() => { if (prevD.current === dKey) return; prevD.current = dKey; setSubs(sub0 ? [sub0] : []); setBrands([]); setSpec({}); setLo(""); setHi(""); setPage(1); }, [dKey, sub0]);
  const fKey = JSON.stringify([q, subs, brands, onlyStock, onlySale, onlyPhoto, sort, spec, lo, hi]);
  const prevF = useRef(fKey);
  useEffect(() => { if (prevF.current === fKey) return; prevF.current = fKey; setPage(1); }, [fKey]);
  useEffect(() => saveState(KEY, { q, subs, brands, onlyStock, onlySale, onlyPhoto, sort, view, page, allSubs, spec, lo, hi }), [KEY, q, subs, brands, onlyStock, onlySale, onlyPhoto, sort, view, page, allSubs, spec, lo, hi]);
  useScrollRestore(KEY, !!items && ready);

  // price range and characteristics (from the name): an item passes when it fits every chosen group
  const pLo = Number(lo) || 0, pHi = Number(hi) || 0;
  const extra = (it: Item, skip?: string) => {
    const p = it.sp || it.p;
    if ((pLo && (!p || p < pLo)) || (pHi && (!p || p > pHi))) return false;
    for (const f of SPECS) { const want = spec[f.k]; if (f.k !== skip && want?.length && !want.includes(f.get(it, fxOf(it)) ?? "")) return false; }
    return true;
  };
  const list = useMemo(() => {
    if (!items) return [];
    const s = q.trim().toLowerCase();
    const r = items.filter((it) => extra(it) && (!subs.length || subs.includes(it.s)) && (!brands.length || brands.includes(it.b)) && (!onlyStock || it.q > 0) && (!onlySale || it.sp > 0) && (!onlyPhoto || !!get(it.c)) && (!s || matchQuery(it.n + " " + searchTitle(it.n, it.b) + " " + it.d + " " + it.c, s)));
    if (sort === "pop") r.sort((a, b) => featuredRank(a.c) - featuredRank(b.c) || Number(!!get(b.c)) - Number(!!get(a.c)) || b.w - a.w || b.q - a.q);
    const pr = (x: Item) => x.sp || x.p || 1e12;
    if (sort === "cheap") r.sort((a, b) => pr(a) - pr(b));
    if (sort === "dear") r.sort((a, b) => (b.sp || b.p) - (a.sp || a.p));
    if (sort === "new") r.sort((a, b) => b.c - a.c);
    // more powerful first; products without a known power go after the rest
    if (sort === "power") { const hp = (it: Item) => Number(fxOf(it)?._hp ?? -1); r.sort((a, b) => hp(b) - hp(a)); }
    if (sort === "sale") r.sort((a, b) => (b.z ?? 0) - (a.z ?? 0));
    return r;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, q, subs, brands, onlyStock, onlySale, onlyPhoto, sort, ready, spec, lo, hi, fxOf]);
  // facet counts: brands are counted inside the chosen categories (and categories inside the chosen brands),
  // with the other filters applied, so the list shows only what can actually be found
  const count = (key: "s" | "b") => {
    const m = new Map<string, number>();
    const sq = q.trim();
    for (const it of items ?? []) {
      if (key === "b" && subs.length && !subs.includes(it.s)) continue;
      if (key === "s" && brands.length && !brands.includes(it.b)) continue;
      if ((onlyStock && it.q <= 0) || (onlySale && !(it.sp > 0)) || (onlyPhoto && !get(it.c)) || !extra(it)) continue;
      if (sq && !matchQuery(it.n + " " + searchTitle(it.n, it.b) + " " + it.d + " " + it.c, sq)) continue;
      m.set(it[key], (m.get(it[key]) ?? 0) + 1);
    }
    const chosen = key === "b" ? brands : subs;
    for (const v of chosen) if (!m.has(v)) m.set(v, 0);
    return [...m.entries()].sort((a, b) => Number(chosen.includes(b[0])) - Number(chosen.includes(a[0])) || b[1] - a[1]);
  };
  // a characteristic is offered when, among the products in view, at least 2 values cover 40% of them
  const specFacets = SPECS.map((f) => {
    const sq = q.trim();
    const pool = (items ?? []).filter((it) => (!subs.length || subs.includes(it.s)) && (!brands.length || brands.includes(it.b)) && (!onlyStock || it.q > 0) && (!onlySale || it.sp > 0) && (!onlyPhoto || !!get(it.c)) && extra(it, f.k) && (!sq || matchQuery(it.n + " " + searchTitle(it.n, it.b) + " " + it.d + " " + it.c, sq)));
    const m = new Map<string, number>();
    for (const it of pool) { const v = f.get(it, fxOf(it)); if (v) m.set(v, (m.get(v) ?? 0) + 1); }
    for (const v of spec[f.k] ?? []) if (!m.has(v)) m.set(v, 0);
    const covered = [...m.values()].reduce((a, b) => a + b, 0);
    const vals = [...m.entries()].sort((a, b) => (f.order ? f.order(a[0], b[0]) : b[1] - a[1]));
    return { k: f.k, vals, show: (m.size >= 2 && covered >= pool.length * (f.file ? 0.25 : 0.4)) || !!spec[f.k]?.length };
  }).filter((x) => x.show);
  // «more powerful first» only where at least a quarter of the products in view has a known power
  const hasPower = list.length > 0 && list.filter((it) => fxOf(it)?._hp != null).length >= list.length * 0.25;
  const prices = (items ?? []).filter((it) => !subs.length || subs.includes(it.s)).map((it) => it.sp || it.p).filter(Boolean);
  const pMin = prices.length ? Math.min(...prices) : 0, pMax = prices.length ? Math.max(...prices) : 0;
  const [allF, setAllF] = useState<Record<string, boolean>>({});
  const tog = (arr: string[], set: (x: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const shown = list.slice(0, page * PAGE);

  const cat = techCat(d);
  const subCounts = new Map(count("s"));
  // Before the items load, show every subcategory tile so the row is already there and nothing below it jumps.
  // tiles with a photo first: a subcategory whose goods have no photos yet goes to the end of the row
  const hasImg = (sb: { n: string; img?: string }) => Number(!!(sb.img || cover(d, sb.n)));
  const subList = (items ? cat.subs.filter((sb) => subCounts.get(sb.n)) : cat.subs).slice().sort((a, b) => hasImg(b) - hasImg(a));
  const LIM = 6;
  const pick = (n: string, on: boolean) => { setSubs(on ? [] : [n]); setAllSubs(false); setTimeout(() => document.getElementById("rc-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); };
  return (
    <>
    <TileRow>
      {subList.map((sb) => {
        const img = sb.img ? techImg(sb.img) : cover(d, sb.n);
        const on = subs.length === 1 && subs[0] === sb.n;
        return (
          <button key={sb.n} onClick={() => pick(sb.n, on)} aria-pressed={on} className={`flex h-[140px] w-[116px] flex-none snap-start flex-col items-center rounded-2xl bg-card px-2 pb-2.5 pt-2 text-center transition-shadow md:w-[128px] ${on ? "shadow-[inset_0_0_0_2px_var(--color-temper)]" : "shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-graphite)]"}`}>
            <span className="grid h-[66px] w-[84px] flex-none place-items-center overflow-hidden">
              {img ? <img src={img} alt="" loading="lazy" width={84} height={66} className="h-[66px] w-[84px] object-contain" /> : <DirIcon id={d} className="h-9 w-9 text-temper/70" />}
            </span>
            <span className="mt-2.5 flex h-[29px] w-full items-start justify-center"><span className={`line-clamp-2 text-[12px] font-semibold leading-[1.2] [hyphens:manual] ${on ? "text-temper" : "text-ink"}`}>{hyph(t(sb.n))}</span></span>
            <span className="tnum mt-auto text-[11.5px] leading-none text-mist">{items ? subCounts.get(sb.n) : "\u00a0"}</span>
          </button>
        );
      })}
    </TileRow>
    <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className={`${showF ? "fixed inset-0 z-[60] h-[100dvh] max-h-[100dvh] overflow-y-auto pb-0" : "hidden"} self-start bg-card p-5 lg:block lg:rounded-2xl lg:shadow-[inset_0_0_0_1px_var(--color-rule)] lg:sticky lg:top-36 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto`}>
        <div className="flex items-center justify-between">
          <span className="font-display text-[18px] font-semibold"><T>Фільтр</T></span>
          <button onClick={() => { setSubs([]); setBrands([]); setQ(""); setOnlySale(false); setOnlyPhoto(false); setSpec({}); setLo(""); setHi(""); }} className="ml-auto text-[13.5px] text-temper hover:underline lg:ml-0"><T>Скинути</T></button>
          <button onClick={() => setShowF(false)} aria-label="Закрити фільтр" className="ml-3 grid h-10 w-10 place-items-center rounded-full bg-paper lg:hidden"><Ico d={I.close} /></button>
        </div>
        <label htmlFor="rq" className="mt-4 block text-[13px] font-semibold uppercase tracking-[.04em] text-graphite"><T>Пошук</T></label>
        <input id="rq" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("Назва або модель")} className="mt-2 h-11 w-full rounded-xl border border-rule px-3.5 text-[15px] outline-none focus:border-temper" />
        {[["Категорія", "s", subs, setSubs], ["Бренд", "b", brands, setBrands]].map(([t, key, arr, set]) => (
          <fieldset key={t as string} className="mt-5">
            <legend className="text-[13px] font-semibold uppercase tracking-[.04em] text-graphite"><T>{t as string}</T></legend>
            <div className="mt-2 space-y-0.5">
              {(() => { const all = count(key as "s" | "b"); const open = allF[key as string]; return (<>
              {(open ? all : all.slice(0, 12)).map(([v, n]) => (
                <label key={v} className="flex cursor-pointer items-center gap-2.5 py-1 text-[14.5px]">
                  <input type="checkbox" checked={(arr as string[]).includes(v)} onChange={() => tog(arr as string[], set as (x: string[]) => void, v)} className="h-4 w-4 accent-[var(--color-temper)]" />
                  <span className="flex-1"><T>{v || "Інше"}</T></span><span className="tnum text-[13px] text-mist"><T>{n}</T></span>
                </label>
              ))}
              {all.length > 12 && <button type="button" onClick={() => setAllF((x) => ({ ...x, [key as string]: !open }))} className="mt-1 text-[14px] font-semibold text-temper hover:underline">{open ? <T>Згорнути</T> : <><T>Показати всі</T> ({all.length})</>}</button>}
              </>); })()}
            </div>
          </fieldset>
        ))}
        <fieldset className="mt-5">
          <legend className="text-[13px] font-semibold uppercase tracking-[.04em] text-graphite"><T>Ціна, грн</T></legend>
          <div className="mt-2 flex items-center gap-2">
            <input value={lo} onChange={(e) => setLo(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder={`${tr("від")}${pMin ? " " + fmt(pMin) : ""}`} aria-label="Ціна від, грн" className="tnum h-10 w-full min-w-0 rounded-xl border border-rule px-3 text-[14.5px] outline-none focus:border-temper" />
            <span className="text-mist">—</span>
            <input value={hi} onChange={(e) => setHi(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder={`${tr("до")}${pMax ? " " + fmt(pMax) : ""}`} aria-label="Ціна до, грн" className="tnum h-10 w-full min-w-0 rounded-xl border border-rule px-3 text-[14.5px] outline-none focus:border-temper" />
          </div>
        </fieldset>
        {specFacets.map((f) => (
          <fieldset key={f.k} className="mt-5">
            <legend className="text-[13px] font-semibold uppercase tracking-[.04em] text-graphite"><T>{f.k}</T></legend>
            <div className="mt-2 space-y-0.5">
              {(allF[f.k] ? f.vals : f.vals.slice(0, 8)).map(([v, n]) => (
                <label key={v} className="flex cursor-pointer items-center gap-2.5 py-1 text-[14.5px]">
                  <input type="checkbox" checked={!!spec[f.k]?.includes(v)} onChange={() => setSpec((x) => { const cur = x[f.k] ?? []; return { ...x, [f.k]: cur.includes(v) ? cur.filter((y) => y !== v) : [...cur, v] }; })} className="h-4 w-4 accent-[var(--color-temper)]" />
                  <span className="flex-1"><T>{v}</T></span><span className="tnum text-[13px] text-mist"><T>{n}</T></span>
                </label>
              ))}
              {f.vals.length > 8 && <button type="button" onClick={() => setAllF((x) => ({ ...x, [f.k]: !x[f.k] }))} className="mt-1 text-[14px] font-semibold text-temper hover:underline">{allF[f.k] ? <T>Згорнути</T> : <><T>Показати всі</T> ({f.vals.length})</>}</button>}
            </div>
          </fieldset>
        ))}
        <fieldset className="mt-5 space-y-1">
          <legend className="text-[13px] font-semibold uppercase tracking-[.04em] text-graphite"><T>Показати</T></legend>
          <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[14.5px]"><input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} className="h-4 w-4 accent-[var(--color-temper)]" /> <T>Тільки в наявності</T></label>
          <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[14.5px]"><input type="checkbox" checked={onlySale} onChange={(e) => setOnlySale(e.target.checked)} className="h-4 w-4 accent-[var(--color-temper)]" /> <T>Тільки зі знижками</T></label>
          <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[14.5px]"><input type="checkbox" checked={onlyPhoto} onChange={(e) => setOnlyPhoto(e.target.checked)} className="h-4 w-4 accent-[var(--color-temper)]" /> <T>Тільки з фото</T></label>
        </fieldset>
        {/* mobile: the button sits in its own white bar at the bottom of the panel, so it never covers the last brands */}
        {showF && (
          <div className="sticky bottom-0 z-[61] -mx-5 mt-6 border-t border-rule bg-card px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
            <button onClick={() => setShowF(false)} className="h-12 w-full rounded-xl bg-temper text-[15px] font-semibold text-white"><T>Показати</T> {list.length} <T>товарів</T></button>
          </div>
        )}
      </aside>

      <section id="rc-results" className="scroll-mt-32">
        <div className="mb-4 hidden flex-wrap items-center gap-2 rounded-2xl bg-temper-soft px-4 py-3 text-[14px] text-temper-deep md:flex">
          <Ico d={I.truck} className="h-5 w-5" />
          {meta?.updated ? `${t("Ціни і наявність актуальні на")} ${meta.updated}.` : t("Ціни і наявність оновлюються щодня.")} <T>Доставка Новою Поштою по всій Україні.</T>
        </div>
        {!user && (
          <div className="mb-4 flex items-center gap-3 rounded-2xl bg-leaf-soft px-4 py-2.5 md:flex-wrap md:px-5 md:py-3.5">
            <p className="flex-1 text-[13.5px] text-leaf md:min-w-[240px] md:text-[14.5px]"><T>Ви підприємець або купуєте оптом? Зареєструйтесь — менеджер дасть індивідуальні ціни.</T></p>
            <Link href="/register?b2b=1" className="whitespace-nowrap rounded-xl bg-leaf px-4 py-2 text-[14px] font-semibold text-white hover:brightness-110"><T>Оптові ціни</T></Link>
          </div>
        )}
        <div className="mb-4 flex flex-wrap items-center gap-2 md:gap-3">
          <button onClick={() => setShowF(true)} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-card text-[15px] font-semibold shadow-[inset_0_0_0_1px_var(--color-rule)] lg:hidden"><Ico d="M4 6h16M7 12h10M10 18h4" /><T>Фільтри</T>{subs.length + brands.length + (onlySale ? 1 : 0) + (onlyPhoto ? 1 : 0) > 0 && <span className="rounded-full bg-temper px-2 text-[12px] text-white">{subs.length + brands.length + (onlySale ? 1 : 0) + (onlyPhoto ? 1 : 0)}</span>}</button>
          <span className="tnum hidden text-[14px] text-graphite lg:inline">{items ? <>{list.length} <T>товарів</T></> : <T>Завантажуємо каталог…</T>}</span>
          <label htmlFor="rsort" className="ml-auto hidden text-[14px] text-graphite lg:inline"><T>Сортування</T></label>
          <select id="rsort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 flex-1 rounded-xl border border-rule bg-card px-3 text-[14px] lg:flex-none">
            <option value="pop"><T>Популярні</T></option><option value="cheap"><T>Спочатку дешевші</T></option><option value="dear"><T>Спочатку дорожчі</T></option>{(hasPower || sort === "power") && <option value="power">{t("Спочатку потужніші")}</option>}<option value="new"><T>Новинки</T></option><option value="sale"><T>Спочатку розпродаж</T></option>
          </select>
          <div className="hidden rounded-xl bg-card p-1 shadow-[inset_0_0_0_1px_var(--color-rule)] md:flex" role="group" aria-label="Вигляд каталогу">
            <button onClick={() => setView("grid")} aria-pressed={view === "grid"} className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-medium ${view === "grid" ? "bg-ink text-white" : "text-graphite"}`}><Ico d={I.grid} className="h-4 w-4" /><T>Картки</T></button>
            <button onClick={() => setView("table")} aria-pressed={view === "table"} className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-medium ${view === "table" ? "bg-ink text-white" : "text-graphite"}`}><Ico d={I.rows} className="h-4 w-4" /><T>Таблиця (опт)</T></button>
          </div>
        </div>
        {!items ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-rule-soft" />)}</div>
        ) : !list.length ? (
          <div className="rounded-2xl bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <p className="font-display text-[20px] font-medium"><T>Нічого не знайшли</T></p>
            <p className="mt-2 text-[15px] text-graphite"><T>Змініть фільтри або напишіть менеджеру: знайдемо під замовлення.</T></p>
          </div>
        ) : view === "table" ? <Table list={shown} d={d} /> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{shown.map((it) => <Card key={it.c} it={it} d={d} />)}</div>
        )}
        {items && shown.length < list.length && (
          <button onClick={() => setPage(page + 1)} className="mx-auto mt-6 block rounded-xl bg-ink px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-temper">Показати ще {Math.min(PAGE, list.length - shown.length)} з {list.length - shown.length}</button>
        )}
      </section>
    </div>
    </>
  );
}

/** Home rail: real in-stock items that already have photos. */
export function RealRail() {
  const a = useItems("garden"), m = useItems("transport"), v = useItems("gen");
  const { get } = useMedia();
  const pick = (x: Item[] | null, d: TechId) => (x ?? []).filter((it) => get(it.c) && it.q > 0).slice(0, 5).map((it) => ({ it, d }));
  const list = [...pick(m.items, "transport"), ...pick(a.items, "garden"), ...pick(v.items, "gen")];
  if (!list.length) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 md:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]"><T>Техніка з наявності</T></h2>
          <p className="mt-1 text-[14.5px] text-graphite">Реальні товари і ціни з прайсу {a.meta ? `на ${a.meta.updated}` : ""}</p>
        </div>
        <Link href="/catalog/transport" className="flex items-center gap-1 text-[15px] font-semibold text-temper hover:underline"><T>Увесь каталог техніки</T> <Ico d={I.chev} className="h-4 w-4" /></Link>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-8 md:px-8">
        {list.map(({ it, d }) => <div key={it.c} className="w-[min(46vw,240px)] flex-none snap-start sm:w-[250px]"><Card it={it} d={d} /></div>)}
      </div>
    </section>
  );
}

const listCache = new Map<string, Promise<{ it: Item; d: TechId }[]>>();
/** Ready-made selections built by the importer: promo, new, hits. */
export function useList(name: "promo" | "new" | "hits") {
  const [list, setList] = useState<{ it: Item; d: TechId }[] | null>(null);
  useEffect(() => {
    if (!listCache.has(name)) listCache.set(name, fetch(`/data/${name}.json`).then((r) => r.json()).then((xs: Item[]) => xs.map((it) => ({ it, d: it.k as TechId }))).catch(() => []));
    listCache.get(name)!.then(setList);
  }, [name]);
  return list;
}
/** Items of several sections, loaded on demand. */
export function useItemsFor(cats: string[]) {
  const [all, setAll] = useState<{ it: Item; d: TechId }[] | null>(null);
  const key = [...new Set(cats)].sort().join(",");
  useEffect(() => {
    let alive = true;
    const ids = key ? key.split(",") : [];
    Promise.all(ids.map((d) => loadCat(d).then((xs) => xs.map((it) => ({ it, d: d as TechId }))))).then((x) => alive && setAll(x.flat()));
    return () => { alive = false; };
  }, [key]);
  return all;
}

/** Grid of supplier items with "show more". */
export function ItemGrid({ list, empty }: { list: { it: Item; d: TechId }[] | null; empty?: React.ReactNode }) {
  const [key] = useState(() => (typeof window === "undefined" ? "" : `grid:${location.pathname}${location.search}`));
  const [n, setN] = useState(() => loadState<number>(key) ?? 24);
  useEffect(() => saveState(key, n), [key, n]);
  useScrollRestore(key, !!list);
  if (!list) return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-rule-soft" />)}</div>;
  if (!list.length) return <>{empty}</>;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{list.slice(0, n).map(({ it, d }) => <Card key={d + it.c} it={it} d={d} />)}</div>
      {n < list.length && <button onClick={() => setN(n + 24)} className="mx-auto mt-6 block rounded-xl bg-ink px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-temper">Показати ще ({list.length - n})</button>}
    </>
  );
}

/** Home/landing rail built from any list of supplier items. */
export function ItemRail({ title, note, href, list }: { title: string; note?: string; href?: string; list: { it: Item; d: TechId }[] }) {
  if (!list.length) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 md:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]"><T>{title}</T></h2>
          {note && <p className="mt-1 text-[14.5px] text-graphite"><T>{note}</T></p>}
        </div>
        {href && <Link href={href} className="flex items-center gap-1 text-[15px] font-semibold text-temper hover:underline"><T>Дивитись усі</T> <Ico d={I.chev} className="h-4 w-4" /></Link>}
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-8 md:px-8">
        {list.map(({ it, d }) => <div key={d + it.c} className="w-[min(46vw,240px)] flex-none snap-start sm:w-[250px]"><Card it={it} d={d} /></div>)}
      </div>
    </section>
  );
}

/** Horizontal row of tiles with arrow buttons and edge fades when it overflows. */
function TileRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const upd = () => { const el = ref.current; if (el) setEdge({ l: el.scrollLeft > 24, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }); };
  useEffect(() => { upd(); const el = ref.current; if (!el) return; const ro = new ResizeObserver(upd); ro.observe(el); return () => ro.disconnect(); }, [children]);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const btn = "absolute top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-card text-ink shadow-[0_2px_10px_rgba(14,17,22,.18)] hover:text-temper";
  return (
    <div className="relative -mx-4 mt-4 md:mx-0 md:mt-5">
      <div ref={ref} onScroll={upd} className="flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] md:scroll-px-0 md:px-0 [&::-webkit-scrollbar]:hidden">{children}</div>
      {edge.l && <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-paper to-transparent" />}
      {edge.r && <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-paper to-transparent" />}
      {edge.l && <button onClick={() => go(-1)} aria-label="Прокрутити ліворуч" className={`${btn} left-1 md:-left-3`}><Ico d="M15 6l-6 6 6 6" className="h-5 w-5" /></button>}
      {edge.r && <button onClick={() => go(1)} aria-label="Прокрутити праворуч" className={`${btn} right-1 md:-right-3`}><Ico d="M9 6l6 6-6 6" className="h-5 w-5" /></button>}
    </div>
  );
}

/** Soft hyphens between syllables of long words, so names like «Електроквадроцикли» wrap neatly in narrow tiles. */
function hyph(s: string) {
  const V = "аеєиіїоуюяАЕЄИІЇОУЮЯ";
  return s.split(" ").map((w) => {
    if (w.length < 11) return w;
    let out = "";
    for (let i = 0; i < w.length; i++) {
      out += w[i];
      if (i >= 2 && i < w.length - 3 && V.includes(w[i]) && !V.includes(w[i + 1]) && V.includes(w[i + 2])) out += "\u00AD";
    }
    return out;
  }).join(" ");
}
