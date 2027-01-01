import type { MetadataRoute } from "next";
import { subFacets, facetHref } from "@/lib/server/facetData";
import { techCats, techHref } from "@/lib/tech";
import { catItems } from "@/lib/serverData";
import { ruSection } from "@/lib/server/ruTr";
import { itemHref } from "@/lib/seo";
import { legalReady } from "@/lib/company";
import { POSTS } from "@/lib/blog";

const SITE = "https://www.diyatorg.com";
export const revalidate = 86400;

/**
 * Order and priority follow what sells: home and catalog first, then categories, products and buying guides;
 * delivery, returns, about and legal pages stay (Google Merchant checks them) but last and with low priority.
 * Info pages change rarely, so they don't claim "changed today".
 */
const INFO_DATE = new Date("2026-12-16");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const u = (path: string, priority: number, lastModified = now) => ({ url: SITE + path, lastModified, priority });
  const main = [u("/", 1), u("/catalog", 0.9), u("/pidbir-generatora", 0.8), u("/new", 0.7), u("/promo", 0.7)];
  const cats = techCats.flatMap((c) => [u(techHref(c.id), 0.9), ...c.subs.map((s) => u(techHref(c.id, s.n).replace(/&/g, "&amp;"), 0.8))]);
  const items = (await Promise.all(techCats.map(async (c) => ((await catItems(c.id)) ?? []).map((it) => u(itemHref(c.id, it), it.q > 0 ? 0.7 : 0.4))))).flat();
  // landing pages for the ways people search inside a subcategory (brand, power, engine size…)
  const facets = (await Promise.all(techCats.flatMap((c) => c.subs.map(async (s) => ((await subFacets(c.id, s.n).catch(() => null))?.facets ?? []).map((f) => u(facetHref(c.id, s.n, f), 0.7)))))).flat();
  const blog = [u("/blog", 0.6), ...POSTS.map((p) => u(`/blog/${p.slug}`, 0.6, new Date(p.date)))];
  const info = ["/delivery", "/returns", "/service", "/contacts", "/about", ...(legalReady() ? ["/offer", "/privacy"] : [])].map((p) => u(p, 0.3, INFO_DATE));
  // the Russian version: catalog, sections, subcategories and landing pages (products stay Ukrainian for now)
  const ruItems = (await Promise.all(techCats.map(async (c) => { const tr = (await ruSection(c.id).catch(() => null)) ?? {}; return ((await catItems(c.id)) ?? []).filter((it) => tr[String(it.c)]).map((it) => u("/ru" + itemHref(c.id, it), 0.5)); }))).flat();
  const ru = [u("/ru", 0.7), u("/ru/catalog", 0.6), ...["/delivery", "/returns", "/service", "/contacts", "/about"].map((p) => u("/ru" + p, 0.3, INFO_DATE)), ...[...cats, ...facets].map((x) => ({ ...x, url: x.url.replace(SITE, SITE + "/ru"), priority: Math.max(0.4, (x.priority ?? 0.5) - 0.2) })), ...ruItems];
  return [...main, ...cats, ...facets, ...items, ...blog, ...info, ...ru];
}
