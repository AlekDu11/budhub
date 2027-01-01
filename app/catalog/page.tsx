import { permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import CatalogClient from "./CatalogClient";
import { isTechId, techHref } from "@/lib/tech";

const SITE = "https://www.diyatorg.com";
type SP = Record<string, string | undefined>;
type P = { searchParams: Promise<SP> };

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Каталог товарів — DIYA TORG", description: "Техніка, інструмент, сад, дім і будматеріали: понад 16 000 товарів з наявності, ціни оновлюються щодня, доставка по Україні.", alternates: { canonical: `${SITE}/catalog`, languages: { uk: `${SITE}/catalog`, ru: `${SITE}/ru/catalog`, "x-default": `${SITE}/catalog` } } };
}

/** Subcategories that were split or renamed: old links keep working. */
const MOVED: Record<string, string> = { "Зарядні станції і сонячні панелі": "Зарядні станції" };
/** Subcategories moved to another section: [old section, sub] → new section. */
const MOVED_SECTION: Record<string, string> = { "agro|Кормоподрібнювачі": "tools" };

/** Old addresses (/catalog?d=gen&sub=…) move for good to the short ones (/catalog/gen/…), keeping search and filters. */
export default async function Page({ searchParams }: P) {
  const sp = await searchParams;
  let { d, sub } = sp;
  if (d && isTechId(d)) {
    if (sub && MOVED[sub]) sub = MOVED[sub];
    if (sub && MOVED_SECTION[`${d}|${sub}`]) d = MOVED_SECTION[`${d}|${sub}`];
    const rest = new URLSearchParams(Object.entries(sp).filter(([k, v]) => k !== "d" && k !== "sub" && v != null) as [string, string][]).toString();
    permanentRedirect(techHref(d as Parameters<typeof techHref>[0], sub || undefined) + (rest ? `?${rest}` : ""));
  }
  return <CatalogClient />;
}
