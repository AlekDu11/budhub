import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CatalogClient from "./CatalogClient";
import { CatalogSeo } from "@/components/CatalogSeo";
import { catalogMeta } from "@/lib/catalogMeta";
import { isTechId } from "@/lib/tech";
import type { Lang } from "@/lib/lang";

export type SectionProps = { params: Promise<{ d: string }>; searchParams: Promise<{ q?: string }> };

export async function sectionMeta({ params, searchParams }: SectionProps, lang: Lang): Promise<Metadata> {
  const { d } = await params;
  if (!isTechId(d)) return {};
  return catalogMeta(d, undefined, (await searchParams).q, lang);
}
export async function SectionPage({ params }: SectionProps, lang: Lang) {
  const { d } = await params;
  if (!isTechId(d)) notFound();
  return <CatalogClient d={d} seo={<CatalogSeo d={d} lang={lang} />} />;
}
