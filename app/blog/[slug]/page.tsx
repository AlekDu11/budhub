import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BlogCard } from "@/components/BlogCard";
import { CallButton } from "@/components/CallButton";
import { Md, mdHeadings, slugId } from "@/components/Md";
import { POSTS, postBy, readMin, postDate } from "@/lib/blog";
import { ArticleShop } from "@/components/ArticleShop";
const BRAND = "DIYA TORG";

type P = { params: Promise<{ slug: string }> };
const SITE = "https://www.diyatorg.com";

export const dynamicParams = false;
// the shelf of products under each article follows the daily price import
export const revalidate = 21600;
export function generateStaticParams() { return POSTS.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = postBy((await params).slug);
  if (!p) return {};
  return {
    title: `${p.title} | ${BRAND}`, description: p.description, alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.description, images: [p.cover], publishedTime: p.date },
  };
}

export default async function Page({ params }: P) {
  const p = postBy((await params).slug);
  if (!p) notFound();
  const toc = mdHeadings(p.body);
  const more = POSTS.filter((x) => x.slug !== p.slug).slice(0, 3);
  const ld = {
    "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description, image: SITE + p.cover,
    datePublished: p.date, dateModified: p.date, mainEntityOfPage: `${SITE}/blog/${p.slug}`,
    author: { "@type": "Organization", name: BRAND, url: SITE }, publisher: { "@type": "Organization", name: BRAND, url: SITE },
  };
  return (
    <>
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / <Link href="/blog" className="hover:text-ink">Поради</Link></nav>
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="min-w-0 max-w-[760px]">
            <Link href={p.cat.href} className="text-[14px] font-semibold text-temper hover:underline">{p.cat.label}</Link>
            <h1 className="mt-2 font-display text-[clamp(30px,3.6vw,48px)] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">{p.title}</h1>
            <p className="mt-4 text-[19px] leading-relaxed text-graphite">{p.description}</p>
            <p className="mt-4 text-[14px] text-mist">{postDate(p.date)} · {readMin(p)} хв читання</p>
            <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-[24px] bg-white shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <Image src={p.cover} alt={p.title} fill priority sizes="(min-width:1024px) 760px, 100vw" className="object-contain p-8" />
            </div>
            <div className="mt-6"><Md src={p.body} /></div>
            <ArticleShop slug={p.slug} />
          </article>
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <nav aria-label="Зміст" className="rounded-[22px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
                <p className="font-display text-[17px] font-semibold">Зміст</p>
                <ol className="mt-3 space-y-2 text-[14.5px] leading-snug">{toc.map((h) => <li key={h}><a href={`#${slugId(h)}`} className="text-graphite hover:text-temper">{h}</a></li>)}</ol>
              </nav>
              <div className="rounded-[22px] bg-ink p-5 text-white">
                <p className="font-display text-[18px] font-semibold leading-snug">Допоможемо підібрати під ваші задачі</p>
                <p className="mt-2 text-[14px] text-white/70">Менеджер передзвонить і порадить кілька варіантів.</p>
                <CallButton topic={p.title} className="mt-4 w-full rounded-xl bg-temper px-5 py-3 text-[15px] font-semibold hover:bg-temper-deep">Замовити дзвінок</CallButton>
                <Link href={p.cat.href} className="mt-2 block rounded-xl bg-white/10 px-5 py-3 text-center text-[15px] font-semibold hover:bg-white/20">{p.cat.label} в каталозі</Link>
              </div>
            </div>
          </aside>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4 rounded-[22px] bg-ink p-6 text-white md:p-8 lg:hidden">
          <p className="min-w-[220px] flex-1 font-display text-[20px] font-semibold">Допоможемо підібрати під ваші задачі</p>
          <CallButton topic={p.title} className="rounded-xl bg-temper px-6 py-3.5 text-[15px] font-semibold">Замовити дзвінок</CallButton>
        </div>
        <section className="mt-14">
          <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Ще поради</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <BlogCard key={x.slug} p={x} />)}</div>
        </section>
      </main>
      <Footer />
    </>
  );
}
