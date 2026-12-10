import type { Metadata } from "next";
import CatalogClient from "./CatalogClient";
import { techCat, isTechId, techHref } from "@/lib/tech";

const SITE = "https://www.diyatorg.com";
type P = { searchParams: Promise<{ d?: string; sub?: string; q?: string }> };

/** Server-side title, description and canonical for each catalog section and subcategory, so Google indexes them separately. */
export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  const { d, sub, q } = await searchParams;
  if (!d || !isTechId(d)) return { title: "Каталог товарів — DIYA TORG", description: "Техніка, інструмент, сад, дім і будматеріали від імпортера: понад 16 000 товарів з наявності, ціни оновлюються щодня, доставка по Україні.", alternates: { canonical: `${SITE}/catalog` } };
  const c = techCat(d);
  const name = sub || c.name;
  const subs = c.subs.slice(0, 5).map((s) => s.n.toLowerCase()).join(", ");
  return {
    title: `${name} — купити в Україні, ціни${sub ? ` | ${c.name}` : ""} | DIYA TORG`,
    description: sub
      ? `${sub} в інтернет-магазині DIYA TORG: ціни від імпортера, наявність на складі, доставка Новою Поштою по Україні за 1–3 дні. Оптові ціни для підприємців.`
      : `${c.name}: ${subs} та інше. Ціни від імпортера, оновлюються щодня, доставка по Україні за 1–3 дні. Оптові ціни для підприємців.`,
    alternates: { canonical: SITE + techHref(c.id, sub || undefined) },
    robots: q ? { index: false, follow: true } : undefined,
  };
}

export default function Page() {
  return <CatalogClient />;
}
