import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ItemView } from "@/components/ItemView";
import { catItems, media, descs } from "@/lib/serverData";
import { describe, itemSlug, itemHref, withPrices } from "@/lib/seo";
import { isTechId, techCat, techHref } from "@/lib/tech";

export const revalidate = 86400;
const SITE = "https://budhub-three.vercel.app";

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
  const text = (await descs())?.[String(it.c)];
  if (text) seo.extra = text.replace(/^Опис\s+/, "").replace(/\s*(Особливості|Переваги|Комплектація|Характеристики|Призначення|Застосування)\s*:/g, "\n\n$1:").trim();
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
  if (!x) notFound();
  if (decodeURIComponent(slug) !== itemSlug(x.it)) permanentRedirect(itemHref(d, x.it));
  const { it, md, seo, cat } = x;
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Product", name: seo.name, sku: String(it.c), brand: { "@type": "Brand", name: it.b }, category: `${cat.name} / ${it.s}`,
      description: seo.lead, image: md?.i,
      ...(it.p ? { offers: { "@type": "Offer", url: `${SITE}${itemHref(d, it)}`, priceCurrency: "UAH", price: it.sp || it.p, availability: it.q > 0 ? "https://schema.org/InStock" : "https://schema.org/PreOrder", itemCondition: "https://schema.org/NewCondition" } } : {}),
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
      <ItemView d={cat.id} it={it} md0={md} seo={seo} />
      <Footer />
    </>
  );
}
