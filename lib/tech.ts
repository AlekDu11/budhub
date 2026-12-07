import tax from "./taxonomy.json";
import meta from "@/public/data/meta.json";

/** Catalog tree for the supplier assortment, modelled on budpostach.ua. Built from lib/taxonomy.json. */
export type TechId = "agro" | "gen" | "garden" | "water" | "transport";
export type TechSub = { n: string; img: string };
export type TechCat = { id: TechId; name: string; short: string; subs: TechSub[] };

export const techCats = tax.cats as TechCat[];
export const isTechId = (x: string | null | undefined): x is TechId => !!x && techCats.some((c) => c.id === x);
export const techCat = (id: TechId) => techCats.find((c) => c.id === id)!;
export const techImg = (p: string) => (p ? (p.startsWith("http") ? p : tax.base + p) : "");
const m = meta as { counts: Record<string, number>; subs?: Record<string, Record<string, number>>; updated: string };
export const techCount = (id: string) => m.counts[id] ?? 0;
export const subCount = (id: string, sub: string) => m.subs?.[id]?.[sub] ?? 0;
export const techHref = (id: TechId, sub?: string) => `/catalog?d=${id}${sub ? `&sub=${encodeURIComponent(sub)}` : ""}`;
export const priceDate = m.updated;
