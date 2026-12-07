import type { MetadataRoute } from "next";
import { techCats, techHref } from "@/lib/tech";
import { catItems } from "@/lib/serverData";
import { itemHref } from "@/lib/seo";

const SITE = "https://budhub-three.vercel.app";
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = ["/", "/catalog", "/promo", "/new", "/delivery", "/returns", "/service", "/contacts"].map((u) => ({ url: SITE + u, lastModified: now }));
  const cats = techCats.flatMap((c) => [techHref(c.id), ...c.subs.map((s) => techHref(c.id, s.n))]).map((u) => ({ url: SITE + u.replace(/&/g, "&amp;"), lastModified: now }));
  const items = (await Promise.all(techCats.map(async (c) => ((await catItems(c.id)) ?? []).map((it) => ({ url: SITE + itemHref(c.id, it), lastModified: now }))))).flat();
  return [...pages, ...cats, ...items];
}
