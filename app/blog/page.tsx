import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BlogCard } from "@/components/BlogCard";
import { POSTS } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Поради і статті: як обрати техніку | DIYA TORG",
  description: "Практичні поради, як обрати генератор, зарядну станцію, обігрівач, насос, мотокосу та акумуляторний інструмент. Розрахунки, таблиці, поради з безпеки.",
  alternates: { canonical: "/blog" },
};

export default function Page() {
  const [first, ...rest] = POSTS;
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Поради</nav>
        <h1 className="mt-4 font-display text-[clamp(30px,3.4vw,46px)] font-semibold tracking-[-0.03em]">Поради, як обрати техніку</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] leading-relaxed text-graphite">Пояснюємо простими словами, на які характеристики дивитися, як порахувати потужність і як користуватися технікою безпечно.</p>
        <div className="mt-8"><BlogCard p={first} big /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rest.map((p) => <BlogCard key={p.slug} p={p} />)}</div>
      </main>
      <Footer />
    </>
  );
}
