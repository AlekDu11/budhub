import type { Metadata } from "next";
import { reviewsOf } from "@/lib/server/reviews";
import { notFound, permanentRedirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ItemView } from "@/components/ItemView";
import { catItems, media, descs } from "@/lib/serverData";
import { techCats } from "@/lib/tech";
import { ownDesc } from "@/lib/server/ownDesc";
import { productDesc, describe, describeRu, itemSlug, itemHref as itemHrefUk, withPrices } from "@/lib/seo";
import { ruOf } from "@/lib/server/ruTr";
import { inLang, type Lang } from "@/lib/lang";
import { RU } from "@/lib/ru";
import { isTechId, techCat, techHref } from "@/lib/tech";

const SITE = "https://www.diyatorg.com";

async function find(d: string, slug: string, lang: Lang) {
  if (!isTechId(d)) return null;
  const code = Number(slug.split("-")[0]);
  const items = await catItems(d);
  const it = items?.find((x) => x.c === code);
  if (!it) return null;
  const m = await media();
  const raw = m?.[String(it.c)];
  const md = raw ? { ...raw, i: raw.i.map((p) => (p.startsWith("http") ? p : p.startsWith("/") ? SITE + p : (m?._base ?? "") + p)) } : undefined;
  const cat = techCat(d);
  if (lang === "ru") {
    // Russian: the translated name and description; until a product is translated its page is not indexed
    const tr = await ruOf(it.c, d);
    const sub = it.s && it.s !== "Інше" ? RU[it.s] ?? it.s : RU[cat.name] ?? cat.name;
    const seo = describeRu(it, cat.name, d, tr?.[0] ?? null, sub);
    if (tr?.[1]) seo.extra = tr[1];
    return { d, it, md, cat, seo, translated: !!tr };
  }
  const seo = describe(it, cat.name, d);
  seo.meta = productDesc(it, seo.name, raw?.ch);
  const own = await ownDesc(it.c, cat.id);
  const text = own ? null : (await descs())?.[String(it.c)];
  if (own) seo.extra = own;
  else if (text) seo.extra = text.replace(/^Опис\s+/, "").replace(/\s*(Особливості|Переваги|Комплектація|Характеристики|Призначення|Застосування)\s*:/g, "\n\n$1:").trim();
  return { d, it, md, cat, seo, translated: true };
}

export type ProductProps = { params: Promise<{ d: string; slug: string }> };

export async function productMeta({ params }: ProductProps, lang: Lang = "uk"): Promise<Metadata> {
  const { d, slug } = await params;
  const x = await find(d, decodeURIComponent(slug), lang);
  if (!x) return { title: lang === "ru" ? "Товар не найден" : "Товар не знайдено" };
  if (lang === "uk") x.translated = !!(await ruOf(x.it.c, d));
  const uk = `${SITE}${itemHrefUk(d, x.it)}`, ru = `${SITE}/ru${itemHrefUk(d, x.it)}`;
  const url = lang === "ru" ? ru : uk;
  return {
    title: x.seo.title,
    description: x.seo.meta,
    // a Russian page waits for its translation before Google indexes it; the Ukrainian one names it only then
    alternates: lang === "ru" && !x.translated ? { canonical: uk } : { canonical: url, languages: { uk, ...(x.translated ? { ru } : {}), "x-default": uk } },
    robots: lang === "ru" && !x.translated ? { index: false, follow: true } : undefined,
    openGraph: { title: x.seo.title, description: x.seo.meta, url, type: "website", images: x.md?.i.slice(0, 1) },
  };
}

export async function ProductPage({ params }: ProductProps, lang: Lang = "uk") {
  const itemHref = (dd: string, it: { c: number; n: string }) => inLang(itemHrefUk(dd, it), lang);
  const { d, slug } = await params;
  const x = await find(d, decodeURIComponent(slug), lang);
  if (!x) {
    // the product moved to another section (e.g. a subcategory was reassigned): keep old links and Google's index working
    const code = Number(decodeURIComponent(slug).split("-")[0]);
    for (const c of techCats) {
      if (c.id === d) continue;
      const it = (await catItems(c.id))?.find((y) => y.c === code);
      if (it) permanentRedirect(itemHref(c.id, it));
    }
    // the supplier dropped the product: send people and Google to its section instead of a dead 404 page
    if (techCats.some((c) => c.id === d)) permanentRedirect(inLang(techHref(d as Parameters<typeof techHref>[0]), lang));
    notFound();
  }
  if (decodeURIComponent(slug) !== itemSlug(x.it)) permanentRedirect(itemHref(d, x.it));
  const { it, md, seo, cat } = x;
  const rv = await reviewsOf(it.c);
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Product", name: seo.name, sku: String(it.c), brand: { "@type": "Brand", name: it.b }, category: lang === "ru" ? `${RU[cat.name] ?? cat.name} / ${RU[it.s] ?? it.s}` : `${cat.name} / ${it.s}`,
      description: seo.lead, image: md?.i,
      // real reviews from buyers only (verified by their order)
      ...(rv.count ? {
        aggregateRating: { "@type": "AggregateRating", ratingValue: rv.avg, reviewCount: rv.count, bestRating: 5, worstRating: 1 },
        review: rv.list.slice(0, 10).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.name }, datePublished: new Date(r.at).toISOString().slice(0, 10), reviewBody: r.text, reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 } })),
      } : {}),
      ...(it.p ? { offers: { "@type": "Offer", url: `${SITE}${itemHref(d, it)}`, priceCurrency: "UAH", price: it.sp || it.p, availability: it.q > 0 ? "https://schema.org/InStock" : "https://schema.org/PreOrder", itemCondition: "https://schema.org/NewCondition",
        seller: { "@type": "Organization", name: "DIYA TORG" },
        // the terms on /returns: 14 days to return an item of proper quality, by post
        hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "UA", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 14, returnMethod: "https://schema.org/ReturnByMail" } } } : {}),
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: (lang === "ru" ? [["Главная", "/ru"], [RU[cat.name] ?? cat.name, inLang(techHref(cat.id), "ru")], [RU[it.s] ?? it.s, inLang(techHref(cat.id, it.s), "ru")], [seo.name, itemHref(d, it)]] : [["Головна", "/"], [cat.name, techHref(cat.id)], [it.s, techHref(cat.id, it.s)], [seo.name, itemHref(d, it)]]).map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: seo.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: withPrices(a, it.sp || it.p, it.r, lang === "ru") } })) },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Header />
      <ItemView d={cat.id} it={it} md0={md} seo={seo} reviews={rv} />
      <Footer />
    </>
  );
}
