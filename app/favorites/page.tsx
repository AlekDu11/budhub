"use client";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/components/auth";
import { useItemsFor, ItemGrid } from "@/components/RealCatalog";

export default function Page() {
  const { favs } = useAuth();
  const all = useItemsFor(favs.map((k) => k.split(":")[0]));
  const list = all ? all.filter((x) => favs.includes(`${x.d}:${x.it.c}`)) : null;
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Обране</nav>
        <h1 className="mb-6 mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Обране</h1>
        <ItemGrid list={list} empty={<div className="rounded-2xl bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]"><p className="font-display text-[20px] font-medium">Тут поки порожньо</p><p className="mt-2 text-[15px] text-graphite">Натисніть ♡ на картці товару, щоб зберегти його тут.</p><Link href="/catalog?d=transport" className="mt-5 inline-block rounded-xl bg-temper px-5 py-3 text-[15px] font-semibold text-white">До каталогу</Link></div>} />
      </main>
      <Footer />
    </>
  );
}
