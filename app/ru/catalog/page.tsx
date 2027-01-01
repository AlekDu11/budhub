import { permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import CatalogClient from "@/app/catalog/CatalogClient";
import { isTechId, techHref } from "@/lib/tech";

const SITE = "https://www.diyatorg.com";
export const metadata: Metadata = {
  title: "Каталог товаров — DIYA TORG",
  description: "Техника, инструмент, сад, дом и стройматериалы: более 16 000 товаров в наличии, цены обновляются ежедневно, доставка по Украине.",
  alternates: { canonical: `${SITE}/ru/catalog`, languages: { uk: `${SITE}/catalog`, ru: `${SITE}/ru/catalog`, "x-default": `${SITE}/catalog` } },
};

/** Russian catalog root; old ?d= addresses move to the short ones, as on the Ukrainian side. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  if (sp.d && isTechId(sp.d)) permanentRedirect(`/ru${techHref(sp.d, sp.sub || undefined)}`);
  return <CatalogClient />;
}
