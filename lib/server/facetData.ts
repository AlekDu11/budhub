import { catItems, media } from "@/lib/serverData";
import { facetsFor, type Facet, type FItem } from "@/lib/facets";
import { subSlug, type TechId } from "@/lib/tech";

/** Items of a subcategory with their facets (landing pages) and characteristics, from today's catalog. */
export async function subFacets(d: TechId, sub: string) {
  const all = ((await catItems(d).catch(() => null)) ?? []) as FItem[];
  const items = all.filter((x) => x.s === sub);
  const md = (await media().catch(() => null)) ?? {};
  const chOf = (c: number) => (md as Record<string, { ch?: [string, string][] }>)[String(c)]?.ch;
  return { items, facets: facetsFor(d, sub, items, chOf), chOf, md };
}

export const facetHref = (d: TechId, sub: string, f: Facet) => `/catalog/${d}/${subSlug(sub)}/${f.slug}`;
