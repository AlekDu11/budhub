"use client";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAllItems, ItemGrid } from "@/components/RealCatalog";

export default function Page() {
  const all = useAllItems();
  const list = all ? [...all].filter((x) => x.it.q > 0).sort((a, b) => b.it.c - a.it.c).slice(0, 96) : null;
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Новинки</nav>
        <h1 className="mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Новинки</h1>
        <p className="mb-6 mt-2 text-[15px] text-graphite">Нові надходження в каталозі, які вже є в наявності.</p>
        <ItemGrid list={list} />
      </main>
      <Footer />
    </>
  );
}
