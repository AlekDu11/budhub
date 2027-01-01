import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CatalogClient from "../CatalogClient";
import { CatalogSeo } from "@/components/CatalogSeo";
import { catalogMeta } from "@/lib/catalogMeta";
import { isTechId } from "@/lib/tech";

type P = { params: Promise<{ d: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { d } = await params;
  if (!isTechId(d)) return {};
  return catalogMeta(d, undefined, (await searchParams).q);
}

export default async function Section({ params }: P) {
  const { d } = await params;
  if (!isTechId(d)) notFound();
  return <CatalogClient d={d} seo={<CatalogSeo d={d} />} />;
}
