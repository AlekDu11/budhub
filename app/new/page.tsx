"use client";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useList, ItemGrid } from "@/components/RealCatalog";

export default function Page() {
  const list = useList("new");
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Новинки</nav>
        <h1 className="mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Новинки</h1>
        <p className="mb-6 mt-2 text-[15px] text-graphite">Нові надходження техніки та інструменту, які вже є в наявності.</p>
        <ItemGrid list={list} />
      </main>
      <Footer />
    </>
  );
}
