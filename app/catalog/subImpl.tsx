import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import CatalogClient from "./CatalogClient";
import { CatalogSeo } from "@/components/CatalogSeo";
import { catalogMeta } from "@/lib/catalogMeta";
import { catItems } from "@/lib/serverData";
import { isTechId, subBySlug, subSlug, techHref, type TechId } from "@/lib/tech";
import { inLang, type Lang } from "@/lib/lang";

export type SubProps = { params: Promise<{ d: string; sub: string }>; searchParams: Promise<{ q?: string }> };

/** The subcategory behind a slug: from the menu, or from today's catalog for one that appeared after the build. */
async function resolve(d: TechId, slug: string) {
  const s = decodeURIComponent(slug);
  const known = subBySlug(d, s);
  if (known) return known;
  const items = (await catItems(d).catch(() => null)) ?? [];
  return items.find((x) => x.s && subSlug(x.s) === s)?.s;
}

export async function subMeta({ params, searchParams }: SubProps, lang: Lang = "uk"): Promise<Metadata> {
  const { d, sub } = await params;
  if (!isTechId(d)) return {};
  const name = await resolve(d, sub);
  return name ? catalogMeta(d, name, (await searchParams).q, lang) : {};
}

export async function SubPage({ params }: SubProps, lang: Lang = "uk") {
  const { d, sub } = await params;
  if (!isTechId(d)) notFound();
  const name = await resolve(d, sub);
  // an unknown or removed subcategory: its section, not a dead page
  if (!name) permanentRedirect(inLang(techHref(d), lang));
  return <CatalogClient d={d} sub={name} seo={<CatalogSeo d={d} sub={name} lang={lang} />} />;
}
