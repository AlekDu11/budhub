import type { Metadata } from "next";
import { catItems } from "@/lib/serverData";
import { techCat, techHref, type TechId } from "@/lib/tech";

const SITE = "https://www.diyatorg.com";
const models = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "моделі" : "моделей");

/** Adds the optional parts of a title only while it stays within ~70 characters (where search engines cut it). */
const fit = (base: string, ...extra: string[]) => extra.reduce((t, x) => (x && (t + x).length <= 70 ? t + x : t), base);

/** Title, description and canonical of a catalog section or subcategory, so Google indexes each one on its own. */
export async function catalogMeta(d: TechId, sub?: string, q?: string): Promise<Metadata> {
  const c = techCat(d);
  const name = sub || c.name;
  // «від N грн»: the cheapest item in stock with a real price (updated with the daily import)
  const items = (await catItems(d).catch(() => null)) ?? [];
  const prices = items.filter((x) => x.q > 0 && (!sub || x.s === sub)).map((x) => x.sp || x.p).filter((v) => v > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  // only for subcategories: a whole section «від 9 грн» would be an accessory, not what people look for
  const fromTxt = from && sub ? ` від ${from.toLocaleString("uk-UA").replace(/\s/g, " ")} грн` : "";
  // as many subcategories as fit in a ~160-character description
  let subs = "";
  for (const x of c.subs.map((s) => s.n.toLowerCase())) if ((c.name + subs + x).length < 75) subs += (subs ? ", " : "") + x;
  return {
    title: fit(`${name} — купити${fromTxt || " в Україні"}`, sub ? ` | ${c.short}` : "", " | DIYA TORG"),
    description: sub
      ? `${sub}${fromTxt ? ` — ціни${fromTxt}.` : "."}${prices.length ? ` ${prices.length} ${models(prices.length)} в наявності.` : ""} Ціни оновлюються щодня, доставка Новою Поштою по Україні. Оптові ціни для підприємців.`
      : `${c.name}${fromTxt ? `${fromTxt}` : ""}: ${subs} та інше. Ціни оновлюються щодня, доставка Новою Поштою по Україні. Оптові ціни для підприємців.`,
    alternates: { canonical: SITE + techHref(c.id, sub || undefined) },
    robots: q ? { index: false, follow: true } : undefined,
  };
}
