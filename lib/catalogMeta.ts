import type { Metadata } from "next";
import { catItems } from "@/lib/serverData";
import { techCat, techHref, type TechId } from "@/lib/tech";
import type { Lang } from "@/lib/lang";
import { RU } from "@/lib/ru";

const SITE = "https://www.diyatorg.com";
const models = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "моделі" : "моделей");

/** Adds the optional parts of a title only while it stays within ~70 characters (where search engines cut it). */
const fit = (base: string, ...extra: string[]) => extra.reduce((t, x) => (x && (t + x).length <= 70 ? t + x : t), base);

/** Both language versions of a page for Google (hreflang): Ukrainian is the default. */
export const langAlternates = (path: string, lang: Lang) => ({
  canonical: SITE + (lang === "ru" ? `/ru${path}` : path),
  languages: { uk: SITE + path, ru: SITE + `/ru${path}`, "x-default": SITE + path },
});

/** Title, description and canonical of a catalog section or subcategory, so Google indexes each one on its own. */
export async function catalogMeta(d: TechId, sub?: string, q?: string, lang: Lang = "uk"): Promise<Metadata> {
  const c = techCat(d);
  const r = lang === "ru";
  const tr = (uk: string) => (r ? RU[uk] ?? uk : uk);
  const name = tr(sub || c.name);
  const items = (await catItems(d).catch(() => null)) ?? [];
  const prices = items.filter((x) => x.q > 0 && (!sub || x.s === sub)).map((x) => x.sp || x.p).filter((v) => v > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  // only for subcategories: a whole section «від 9 грн» would be an accessory, not what people look for
  const fromN = from.toLocaleString("uk-UA").replace(/\s/g, " ");
  const fromTxt = from && sub ? (r ? ` от ${fromN} грн` : ` від ${fromN} грн`) : "";
  // as many subcategories as fit in a ~160-character description
  let subs = "";
  for (const x of c.subs.map((s) => tr(s.n).toLowerCase())) if ((c.name + subs + x).length < 75) subs += (subs ? ", " : "") + x;
  const n = prices.length;
  const mdl = r ? (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "модели" : "моделей") : models(n);
  const alt = langAlternates(techHref(c.id, sub || undefined), lang);
  return r ? {
    title: fit(`${name} — купить${fromTxt || " в Украине"}`, sub ? ` | ${tr(c.short)}` : "", " | DIYA TORG"),
    description: sub
      ? `${name}${fromTxt ? ` — цены${fromTxt}.` : "."}${n ? ` ${n} ${mdl} в наличии.` : ""} Цены обновляются ежедневно, доставка Новой Почтой по Украине. Оптовые цены для предпринимателей.`
      : `${tr(c.name)}: ${subs} и другое. Цены обновляются ежедневно, доставка Новой Почтой по Украине. Оптовые цены для предпринимателей.`,
    alternates: alt,
    robots: q ? { index: false, follow: true } : undefined,
  } : {
    title: fit(`${name} — купити${fromTxt || " в Україні"}`, sub ? ` | ${c.short}` : "", " | DIYA TORG"),
    description: sub
      ? `${sub}${fromTxt ? ` — ціни${fromTxt}.` : "."}${n ? ` ${n} ${models(n)} в наявності.` : ""} Ціни оновлюються щодня, доставка Новою Поштою по Україні. Оптові ціни для підприємців.`
      : `${c.name}${fromTxt ? `${fromTxt}` : ""}: ${subs} та інше. Ціни оновлюються щодня, доставка Новою Поштою по Україні. Оптові ціни для підприємців.`,
    alternates: alt,
    robots: q ? { index: false, follow: true } : undefined,
  };
}
