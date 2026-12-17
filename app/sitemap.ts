import type { MetadataRoute } from "next";
import { techCats, techHref } from "@/lib/tech";
import { catItems } from "@/lib/serverData";
import { itemHref } from "@/lib/seo";
import { legalReady } from "@/lib/company";
import { POSTS } from "@/lib/blog";

const SITE = "https://www.diyatorg.com";
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = ["/", "/catalog", "/promo", "/new", "/blog", "/pidbir-generatora", ...POSTS.map((p) => `/blog/${p.slug}`), "/delivery", "/returns", "/service", "/contacts", "/about", ...(legalReady() ? ["/offer", "/privacy"] : [])].map((u) => ({ url: SITE + u, lastModified: now }));
  const cats = techCats.flatMap((c) => [techHref(c.id), ...c.subs.map((s) => techHref(c.id, s.n))]).map((u) => ({ url: SITE + u.replace(/&/g, "&amp;"), lastModified: now }));
  const items = (await Promise.all(techCats.map(async (c) => ((await catItems(c.id)) ?? []).map((it) => ({ url: SITE + itemHref(c.id, it), lastModified: now }))))).flat();
  return [...pages, ...cats, ...items];
}
