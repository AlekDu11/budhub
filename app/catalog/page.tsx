import { permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import CatalogClient from "./CatalogClient";
import { catItems } from "@/lib/serverData";
import { techCat, isTechId, techHref } from "@/lib/tech";
import { CatalogSeo } from "@/components/CatalogSeo";

const SITE = "https://www.diyatorg.com";
const models = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "моделі" : "моделей");
type P = { searchParams: Promise<{ d?: string; sub?: string; q?: string }> };

/** Server-side title, description and canonical for each catalog section and subcategory, so Google indexes them separately. */
export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  const { d, sub, q } = await searchParams;
  if (!d || !isTechId(d)) return { title: "Каталог товарів — DIYA TORG", description: "Техніка, інструмент, сад, дім і будматеріали: понад 16 000 товарів з наявності, ціни оновлюються щодня, доставка по Україні.", alternates: { canonical: `${SITE}/catalog` } };
  const c = techCat(d);
  const name = sub || c.name;
  // «від N грн»: the cheapest item in stock with a real price (updated with the daily import)
  const items = (await catItems(d).catch(() => null)) ?? [];
  const prices = items.filter((x) => x.q > 0 && (!sub || x.s === sub)).map((x) => x.sp || x.p).filter((v) => v > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  // only for subcategories: a whole section «від 9 грн» would be an accessory, not what people look for
  const fromTxt = from && sub ? ` від ${from.toLocaleString("uk-UA").replace(/\s/g, " ")} грн` : "";
  const subs = c.subs.slice(0, 5).map((s) => s.n.toLowerCase()).join(", ");
  return {
    title: `${name} — купити${fromTxt || " в Україні"}${sub ? ` | ${c.short}` : ""} | DIYA TORG`,
    description: sub
      ? `${sub}${fromTxt ? ` — ціни${fromTxt}.` : "."}${prices.length ? ` ${prices.length} ${models(prices.length)} в наявності.` : ""} Ціни оновлюються щодня, доставка Новою Поштою по Україні. Оптові ціни для підприємців.`
      : `${c.name}${fromTxt ? `${fromTxt}` : ""}: ${subs} та інше. Ціни оновлюються щодня, доставка Новою Поштою по Україні. Оптові ціни для підприємців.`,
    alternates: { canonical: SITE + techHref(c.id, sub || undefined) },
    robots: q ? { index: false, follow: true } : undefined,
  };
}

/** Subcategories that were split or renamed: old links keep working. */
const MOVED: Record<string, string> = { "Зарядні станції і сонячні панелі": "Зарядні станції" };
/** Subcategories moved to another section: [old section, sub] → new section. */
const MOVED_SECTION: Record<string, string> = { "agro|Кормоподрібнювачі": "tools" };

export default async function Page({ searchParams }: P) {
  const { d, sub } = await searchParams;
  if (d && sub && MOVED[sub]) permanentRedirect(`/catalog?d=${d}&sub=${encodeURIComponent(MOVED[sub])}`);
  if (d && sub && MOVED_SECTION[`${d}|${sub}`]) permanentRedirect(`/catalog?d=${MOVED_SECTION[`${d}|${sub}`]}&sub=${encodeURIComponent(sub)}`);
  return <CatalogClient seo={d && isTechId(d) ? <CatalogSeo d={d} sub={sub || undefined} /> : undefined} />;
}
