import type { Metadata } from "next";
import { reviewsOf } from "@/lib/server/reviews";
import { notFound, permanentRedirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ItemView } from "@/components/ItemView";
import { catItems, media, descs } from "@/lib/serverData";
import { techCats } from "@/lib/tech";
import { ownDesc } from "@/lib/server/ownDesc";
import { describe, itemSlug, itemHref, withPrices } from "@/lib/seo";
import { isTechId, techCat, techHref } from "@/lib/tech";

export const revalidate = 86400;
const SITE = "https://www.diyatorg.com";

async function find(d: string, slug: string) {
  if (!isTechId(d)) return null;
  const code = Number(slug.split("-")[0]);
  const items = await catItems(d);
  const it = items?.find((x) => x.c === code);
  if (!it) return null;
  const m = await media();
  const raw = m?.[String(it.c)];
  const md = raw ? { ...raw, i: raw.i.map((p) => (p.startsWith("http") ? p : p.startsWith("/") ? SITE + p : (m?._base ?? "") + p)) } : undefined;
  const cat = techCat(d);
  const seo = describe(it, cat.name, d);
  const own = await ownDesc(it.c, cat.id);
  const text = own ? null : (await descs())?.[String(it.c)];
  if (own) seo.extra = own;
  else if (text) seo.extra = text.replace(/^Опис\s+/, "").replace(/\s*(Особливості|Переваги|Комплектація|Характеристики|Призначення|Застосування)\s*:/g, "\n\n$1:").trim();
  return { d, it, md, cat, seo };
}

type P = { params: Promise<{ d: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { d, slug } = await params;
  const x = await find(d, decodeURIComponent(slug));
  if (!x) return { title: "Товар не знайдено" };
  const url = `${SITE}${itemHref(d, x.it)}`;
  return {
    title: x.seo.title,
    description: x.seo.meta,
    alternates: { canonical: url },
    openGraph: { title: x.seo.title, description: x.seo.meta, url, type: "website", images: x.md?.i.slice(0, 1) },
  };
}

export default async function Page({ params }: P) {
  const { d, slug } = await params;
  const x = await find(d, decodeURIComponent(slug));
  if (!x) {
    // the product moved to another section (e.g. a subcategory was reassigned): keep old links and Google's index working
    const code = Number(decodeURIComponent(slug).split("-")[0]);
    for (const c of techCats) {
      if (c.id === d) continue;
      const it = (await catItems(c.id))?.find((y) => y.c === code);
      if (it) permanentRedirect(itemHref(c.id, it));
    }
    // the supplier dropped the product: send people and Google to its section instead of a dead 404 page
    if (techCats.some((c) => c.id === d)) permanentRedirect(techHref(d as Parameters<typeof techHref>[0]));
    notFound();
  }
  if (decodeURIComponent(slug) !== itemSlug(x.it)) permanentRedirect(itemHref(d, x.it));
  const { it, md, seo, cat } = x;
  const rv = await reviewsOf(it.c);
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Product", name: seo.name, sku: String(it.c), brand: { "@type": "Brand", name: it.b }, category: `${cat.name} / ${it.s}`,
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
      itemListElement: [["Головна", "/"], [cat.name, techHref(cat.id)], [it.s, techHref(cat.id, it.s)], [seo.name, itemHref(d, it)]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: seo.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: withPrices(a, it.sp || it.p, it.r) } })) },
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
