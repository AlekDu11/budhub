"use client";
import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useItemsFor, ItemGrid } from "@/components/RealCatalog";
import { useSearchIndex, searchHits } from "@/components/Search";

function Results() {
  const q = useSearchParams().get("q") ?? "";
  const idx = useSearchIndex(true);
  const hits = useMemo(() => (idx ? searchHits(idx, q).slice(0, 240) : null), [idx, q]);
  const all = useItemsFor(hits ? hits.map((h) => h[1]) : []);
  const list = useMemo(() => {
    if (!hits || !all) return null;
    const by = new Map(all.map((x) => [x.d + x.it.c, x]));
    return hits.map((h) => by.get(h[1] + h[0])!).filter(Boolean);
  }, [hits, all]);
  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
      <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Пошук</nav>
      <h1 className="mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Результати пошуку «{q}»</h1>
      <p className="tnum mb-6 mt-2 text-[15px] text-graphite">{list ? `Знайдено ${list.length} товарів` : "Шукаємо…"}</p>
      <ItemGrid list={list} empty={<div className="rounded-2xl bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]"><p className="font-display text-[20px] font-medium">Нічого не знайшли</p><p className="mt-2 text-[15px] text-graphite">Перевірте назву або введіть код товару. Чи напишіть менеджеру — знайдемо під замовлення.</p></div>} />
    </main>
  );
}

export default function Page() {
  return (<><Header /><Suspense><Results /></Suspense><Footer /></>);
}
