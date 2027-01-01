import { translit } from "./translit";
import tax from "./taxonomy.json";
import meta from "@/public/data/meta.json";

/** Catalog tree for the supplier assortment, modelled on budpostach.ua. Built from lib/taxonomy.json + meta.json. */
export type TechId = "agro" | "gen" | "garden" | "water" | "climate" | "appliances" | "home" | "household" | "tools" | "transport" | "plumbing" | "auto" | "bmat" | "sport" | "dishes" | "hand";
export type TechSub = { n: string; img: string };
export type TechCat = { id: TechId; name: string; short: string; subs: TechSub[]; auto?: boolean };

const m = meta as { counts: Record<string, number>; subs?: Record<string, Record<string, number>>; updated: string };
type Raw = { id: string; name: string; short: string; subs: { n: string; img: string; fallback?: boolean }[]; auto?: string[]; hidden?: boolean };
export const techCats: TechCat[] = (tax.cats as Raw[]).filter((c) => !c.hidden).map((c) => {
  if (!c.auto) return { id: c.id as TechId, name: c.name, short: c.short, subs: c.subs.filter((s) => !s.fallback).map((s) => ({ n: s.n, img: s.img })) };
  const subs = Object.entries(m.subs?.[c.id] ?? {}).sort((a, b) => (a[0] === "Інше" ? 1 : b[0] === "Інше" ? -1 : b[1] - a[1])).map(([n]) => ({ n, img: "" }));
  return { id: c.id as TechId, name: c.name, short: c.short, subs, auto: true };
});
export const isTechId = (x: string | null | undefined): x is TechId => !!x && techCats.some((c) => c.id === x);
export const techCat = (id: TechId) => techCats.find((c) => c.id === id)!;
export const techImg = (p: string) => (p ? (p.startsWith("http") || p.startsWith("/") ? p : tax.base + p) : "");
export const techCount = (id: string) => m.counts[id] ?? 0;
export const totalCount = Object.values(m.counts).reduce((a, b) => a + b, 0);
export const subCount = (id: string, sub: string) => m.subs?.[id]?.[sub] ?? 0;
/** Short, readable address of a section or a subcategory: /catalog/gen/invertorni-heneratory. */
export const subSlug = (sub: string) => translit(sub);
export const techHref = (id: TechId, sub?: string) => `/catalog/${id}${sub ? `/${subSlug(sub)}` : ""}`;
/** The subcategory of a section whose slug this is (or undefined). */
export const subBySlug = (id: TechId, slug: string) => techCat(id).subs.find((s) => subSlug(s.n) === slug)?.n;
export const priceDate = m.updated;
