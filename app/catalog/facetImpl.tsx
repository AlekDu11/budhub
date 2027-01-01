import Link from "@/components/L";
import { inLang, type Lang } from "@/lib/lang";
import { langAlternates } from "@/lib/catalogMeta";
import { RU } from "@/lib/ru";
import { ruSection } from "@/lib/server/ruTr";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { isTechId, subBySlug, techCat, techHref, type TechId } from "@/lib/tech";
import { facetName } from "@/lib/facets";
import { subFacets, facetHref } from "@/lib/server/facetData";
import { itemHref } from "@/lib/seo";
import { searchTitle } from "@/lib/title";
import { liveMeta } from "@/lib/serverData";

const SITE = "https://www.diyatorg.com";
const fmt = (n: number) => n.toLocaleString("uk-UA").replace(/\s/g, "\u00a0");
const mdlRu = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "модели" : "моделей");
const models = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "моделі" : "моделей");
export type FacetProps = { params: Promise<{ d: string; sub: string; facet: string }> };

async function resolve({ params }: FacetProps) {
  const { d, sub, facet } = await params;
  if (!isTechId(d)) return null;
  const name = subBySlug(d, decodeURIComponent(sub));
  if (!name) return { d, gone: true as const };
  const data = await subFacets(d, name);
  const f = data.facets.find((x) => x.slug === decodeURIComponent(facet));
  if (!f) return { d, name, gone: true as const };
  const list = data.items.filter((x) => f.match(x, data.chOf(x.c)));
  return { d: d as TechId, name, f, list, data, gone: false as const };
}

export async function facetMeta(p: FacetProps, lang: Lang = "uk"): Promise<Metadata> {
  const r = await resolve(p);
  if (!r || r.gone) return {};
  const ru = lang === "ru";
  const title0 = facetName(ru ? RU[r.name] ?? r.name : r.name, r.f, lang);
  const prices = r.list.filter((x) => x.q > 0).map((x) => x.sp || x.p).filter((v) => v > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  const t = ru ? `${title0} — купить${from ? ` от ${fmt(from)} грн` : ""}` : `${title0} — купити${from ? ` від ${fmt(from)} грн` : ""}`;
  return {
    title: t.length + 12 <= 70 ? `${t} | DIYA TORG` : t,
    description: (ru ? `${title0}: ${r.list.length} ${mdlRu(r.list.length)}${prices.length ? `, ${prices.length} в наличии` : ""}. Цены ежедневно, доставка Новой Почтой по Украине, оптовые цены для предпринимателей.` : `${title0}: ${r.list.length} ${models(r.list.length)}${prices.length ? `, ${prices.length} в наявності` : ""}. Ціни щодня, доставка Новою Поштою по Україні, оптові ціни для підприємців.`).slice(0, 160),
    alternates: langAlternates(facetHref(r.d, r.name, r.f), lang),
  };
}

export async function FacetPageImpl(p: FacetProps, lang: Lang = "uk") {
  const r = await resolve(p);
  if (!r) notFound();
  if (r.gone) permanentRedirect(inLang(r.name ? techHref(r.d as TechId, r.name) : techHref(r.d as TechId), lang));
  const { d, name: name0, f, list, data } = r;
  const c = techCat(d);
  const ru = lang === "ru";
  const tr = (uk: string) => (ru ? RU[uk] ?? uk : uk);
  const name = tr(name0);
  const ruN = ru ? (await ruSection(d).catch(() => null)) ?? {} : {};
  const title = (x: { c: number; n: string; b: string }) => ruN[String(x.c)]?.[0] || searchTitle(x.n, x.b);
  const meta = await liveMeta().catch(() => null);
  const h1 = facetName(name, f, lang);
  const sorted = [...list].sort((a, b) => Number(b.q > 0) - Number(a.q > 0) || (a.sp || a.p) - (b.sp || b.p));
  const stock = list.filter((x) => x.q > 0);
  const prices = stock.map((x) => x.sp || x.p).filter((v) => v > 0);
  const brands = [...new Set(list.map((x) => x.b).filter(Boolean))].slice(0, 6);
  const base = (data.md as { _base?: string })._base ?? "";
  const img = (code: number) => { const u = (data.md as Record<string, { i?: string[] }>)[String(code)]?.i?.[0]; return u ? (u.startsWith("http") || u.startsWith("/") ? u : base + u) : undefined; };
  const others = data.facets.filter((x) => x.slug !== f.slug);
  const sub = name0;
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [[tr("Головна"), "/"], [tr("Каталог"), "/catalog"], [tr(c.name), techHref(d)], [name, techHref(d, sub)], [h1, facetHref(d, sub, f)]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + (ru ? (u === "/" ? "/ru" : "/ru" + u) : u) })) },
    { "@context": "https://schema.org", "@type": "ItemList", name: h1, itemListElement: sorted.slice(0, 48).map((x, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + itemHref(d, x), name: title(x) })) },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Header />
      <main className="mx-auto max-w-[1440px] px-5 pb-14 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">{tr("Головна")}</Link> / <Link href="/catalog" className="hover:text-ink">{tr("Каталог")}</Link> / <Link href={techHref(d)} className="hover:text-ink">{tr(c.name)}</Link> / <Link href={techHref(d, sub)} className="hover:text-ink">{name}</Link> / {ru ? f.ru ?? f.label : f.label}</nav>
        <h1 className="mt-3 font-display text-[clamp(26px,3.4vw,40px)] font-semibold tracking-[-0.02em]">{h1}</h1>
        <p className="mt-3 max-w-[820px] text-[15px] leading-relaxed text-graphite">
          {ru
            ? `${list.length} ${mdlRu(list.length)}${brands.length ? ` (${brands.join(", ")})` : ""}${stock.length ? `, ${stock.length} в наличии` : ", сейчас под заказ"}${prices.length ? `, цены от ${fmt(Math.min(...prices))} до ${fmt(Math.max(...prices))} грн` : ""}${meta?.updated ? ` на ${meta.updated}` : ""}. Цены и остатки обновляются ежедневно. Доставка Новой Почтой по всей Украине, оплата при получении или по счету с НДС; для предпринимателей оптовые цены.`
            : `${list.length} ${models(list.length)}${brands.length ? ` (${brands.join(", ")})` : ""}${stock.length ? `, ${stock.length} в наявності` : ", зараз під замовлення"}${prices.length ? `, ціни від ${fmt(Math.min(...prices))} до ${fmt(Math.max(...prices))} грн` : ""}${meta?.updated ? ` станом на ${meta.updated}` : ""}. Ціни й залишки оновлюються щодня. Доставка Новою Поштою по всій Україні, оплата при отриманні або за рахунком з ПДВ; для підприємців оптові ціни.`}
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {sorted.map((x) => {
            const im = img(x.c);
            return (
              <li key={x.c}>
                <Link href={itemHref(d, x)} className="flex h-full flex-col rounded-[20px] bg-card p-3 shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-graphite)] md:p-4">
                  <span className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-white">{im ? <img src={im} alt={title(x)} loading="lazy" className="h-full w-full object-contain p-2" /> : null}</span>
                  <span className="mt-3 line-clamp-3 text-[14px] font-medium leading-snug">{title(x)}</span>
                  <span className="mt-auto pt-2">
                    <span className="tnum block text-[16px] font-semibold">{x.p ? `${fmt(x.sp || x.p)} грн` : tr("Ціна за запитом")}</span>
                    <span className={`text-[12.5px] ${x.q > 0 ? "text-ok" : "text-warn"}`}>{tr(x.q > 0 ? "є в наявності" : "під замовлення")}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-[14.5px]"><Link href={techHref(d, sub)} className="font-semibold text-temper hover:underline">{ru ? `Все ${name.toLowerCase()} с фильтрами` : `Усі ${name.toLowerCase()} з фільтрами`}</Link></p>
        {others.length > 0 && (
          <nav aria-label={`${tr("Інші підбірки")}: ${name}`} className="mt-6">
            <h2 className="text-[15px] font-semibold">{tr("Інші підбірки")}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">{others.map((o) => <li key={o.slug}><Link href={facetHref(d, sub, o)} className="inline-flex rounded-full bg-paper px-3 py-1.5 text-[13.5px] hover:text-temper">{facetName(name, o, lang)}</Link></li>)}</ul>
          </nav>
        )}
      </main>
      <Footer />
    </>
  );
}
