/** Site languages: Ukrainian is the default (and, by law, loads by default); Russian lives under /ru. */
export type Lang = "uk" | "ru";
export const isRuPath = (p: string | null | undefined) => !!p && (p === "/ru" || p.startsWith("/ru/"));
/** The same address in the other language: /catalog/gen ↔ /ru/catalog/gen. */
/** Pages that already have a Russian version; links to the others stay Ukrainian until they are translated. */
const RU_PAGES = [/^\/$/, /^\/catalog(\/|\?|$)/, /^\/p\//, /^\/(delivery|returns|about|contacts|service|cart|register|cabinet)$/];
export const hasRu = (bare: string) => RU_PAGES.some((r) => r.test(bare));
export const inLang = (href: string, lang: Lang) => {
  if (lang === "ru" && !hasRu(isRuPath(href) ? href.slice(3) || "/" : href)) return isRuPath(href) ? href.slice(3) || "/" : href;
  if (!href.startsWith("/") || href.startsWith("//") || /^\/(api|_next|img|data|social)\b/.test(href) || /\.[a-z0-9]{2,5}($|\?)/i.test(href)) return href;
  const bare = isRuPath(href) ? href.slice(3) || "/" : href;
  return lang === "ru" ? (bare === "/" ? "/ru" : `/ru${bare}`) : bare;
};
