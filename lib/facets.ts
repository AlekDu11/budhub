/**
 * Landing pages for the way people search inside a subcategory: «мотоблоки дизельні з водяним охолодженням»,
 * «мотоцикли 250 кубів», «генератори дизельні трифазні», «квадроцикли Linhai». Each facet is read from the product
 * name or the supplier's characteristics; a page exists only when at least MIN products match it.
 */
import { translit } from "./translit";

export type FItem = { c: number; n: string; s: string; b: string; p: number; sp: number; q: number };
type Ch = [string, string][] | undefined;
export type Facet = { slug: string; label: string; ru?: string; match: (x: FItem, ch: Ch) => boolean };

export const MIN = 3;
const low = (x: FItem) => x.n.toLowerCase();
const chv = (ch: Ch, re: RegExp) => ch?.find(([k]) => re.test(k))?.[1] ?? "";
const num = (v: string) => Number(v.replace(",", "."));

/** Engine size in cm³ from the characteristics or the name, rounded to the size people search for. */
const CC = [50, 110, 125, 150, 200, 250, 300, 400, 500, 550, 650, 800, 1000];
export function ccOf(x: FItem, ch: Ch): number | null {
  const v = chv(ch, /об.?єм двигуна/i).match(/(\d{2,4}(?:[.,]\d+)?)/)?.[1] ?? x.n.match(/(\d{2,4})\s*(?:см3|см³|cc|куб)/i)?.[1];
  if (!v) return null;
  const n = num(v);
  const near = CC.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
  return Math.abs(near - n) <= near * 0.06 ? near : null;
}
const hp = (x: FItem) => { const m = x.n.match(/(\d+(?:[.,]\d+)?)\s*(?:к\.?\s?с|кс)(?![а-яіїє])/i); return m ? num(m[1]) : null; };
const kw = (x: FItem) => { const m = x.n.match(/(\d+(?:[.,]\d+)?)\s*квт/i); return m ? num(m[1]) : null; };
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : String(v).replace(".", ","));

/** Facets of one subcategory built from its items: fixed ones that fit it plus brands and values found in the data. */
export function facetsFor(d: string, sub: string, items: FItem[], chOf: (c: number) => Ch): Facet[] {
  const out: Facet[] = [];
  // a facet that matches every item of the subcategory would only repeat its page
  const add = (f: Facet) => { const n = items.filter((x) => f.match(x, chOf(x.c))).length; if (n >= MIN && n < items.length && !out.some((o) => o.slug === f.slug)) out.push(f); };
  const s = sub.toLowerCase();

  // brands, only where the subcategory has more than one
  const brands = [...new Set(items.map((x) => x.b).filter(Boolean))];
  if (brands.length > 1) for (const b of brands) add({ slug: translit(b), label: b, match: (x) => x.b === b });

  if (/мотоблок|мотокультиватор/.test(s)) {
    for (const v of [...new Set(items.map(hp).filter((v): v is number => v != null))].sort((a, b) => a - b))
      add({ slug: `${fmt(v).replace(",", "-")}-ks`, label: `${fmt(v)} к.с.`, ru: `${fmt(v)} л.с.`, match: (x) => hp(x) === v });
    add({ slug: "vodiane-okholodzhennia", label: "з водяним охолодженням", ru: "с водяным охлаждением", match: (x) => /вода/i.test(x.n) });
    add({ slug: "povitriane-okholodzhennia", label: "з повітряним охолодженням", ru: "с воздушным охлаждением", match: (x) => /повітря/i.test(x.n) });
    add({ slug: "elektrostart", label: "з електростартером", ru: "с электростартером", match: (x) => /ел\.?\s?старт/i.test(x.n) });
  }
  if (/генератор/.test(s)) {
    add({ slug: "do-3-kvt", label: "до 3 кВт", ru: "до 3 кВт", match: (x) => (kw(x) ?? 99) <= 3 });
    add({ slug: "3-5-kvt", label: "3–5 кВт", match: (x) => { const v = kw(x); return v != null && v > 3 && v <= 5; } });
    add({ slug: "5-8-kvt", label: "5–8 кВт", match: (x) => { const v = kw(x); return v != null && v > 5 && v <= 8; } });
    add({ slug: "vid-8-kvt", label: "від 8 кВт", ru: "от 8 кВт", match: (x) => (kw(x) ?? 0) > 8 });
    add({ slug: "odnofazni", label: "однофазні", ru: "однофазные", match: (x) => /\(1\s?ф\)/i.test(x.n) });
    add({ slug: "tryfazni", label: "трифазні", ru: "трехфазные", match: (x) => /\(3\s?ф\)/i.test(x.n) });
    add({ slug: "elektrostart", label: "з електростартером", ru: "с электростартером", match: (x) => /\d{3,5}i?E\d?\b/.test(x.n) });
  }
  if (/мотоцикл|квадроцикл|скутер|мопед/.test(s) && !/електро/.test(s)) {
    for (const v of CC) add({ slug: `${v}-kubiv`, label: `${v} кубів`, ru: `${v} кубов`, match: (x, ch) => ccOf(x, ch) === v });
  }
  if (/квадроцикл/.test(s)) add({ slug: "4x4", label: "4x4", match: (x, ch) => /4\s?[xх]\s?4|4wd/i.test(`${x.n} ${chv(ch, /привод/i)}`) });
  if (/мотоцикл/.test(s)) add({ slug: "enduro", label: "ендуро", ru: "эндуро", match: (x, ch) => /enduro|ендуро/i.test(`${x.n} ${chv(ch, /^тип$/i)}`) });
  if (/велосипед/.test(s)) {
    for (const v of [12, 14, 16, 18, 20, 24, 26, 27, 28, 29]) add({ slug: `${v}-dyuimiv`, label: `з колесами ${v}"`, ru: `с колесами ${v}"`, match: (x) => new RegExp(`(колеса\\s?${v}"|к${v}\\b|\\b${v}"\\s?колеса)`, "i").test(x.n) });
    add({ slug: "aliuminiieva-rama", label: "з алюмінієвою рамою", ru: "с алюминиевой рамой", match: (x) => /алюм/i.test(x.n) });
  }
  if (/бойлер/.test(s)) for (const v of [10, 15, 30, 50, 80, 100]) add({ slug: `${v}-l`, label: `на ${v} л`, ru: `на ${v} л`, match: (x) => new RegExp(`\\b${v}\\s?л\\b`, "i").test(low(x)) });
  return out;
}

/** The facet page's name: «Мотоблоки дизельні з водяним охолодженням», «Квадроцикли Linhai», «Мотоцикли 250 кубів». */
export const facetName = (sub: string, f: Facet, lang: "uk" | "ru" = "uk") => `${sub} ${lang === "ru" ? f.ru ?? f.label : f.label}`;
