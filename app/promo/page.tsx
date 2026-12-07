"use client";
import Link from "next/link";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAllItems, ItemGrid, useMedia } from "@/components/RealCatalog";
import { DirIcon } from "@/components/Icons";
import { techCats, priceDate } from "@/lib/tech";

export default function Promo() {
  const all = useAllItems();
  const { get } = useMedia();
  const [cat, setCat] = useState<string | null>(null);
  const sale = all ? all.filter((x) => x.it.sp > 0 && x.it.q > 0) : null;
  const list = sale ? sale.filter((x) => !cat || x.d === cat).sort((a, b) => Number(!!get(b.it.c)) - Number(!!get(a.it.c)) || (1 - b.it.sp / b.it.p) - (1 - a.it.sp / a.it.p)) : null;
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Акції</nav>
        <div className="mt-4 rounded-[28px] bg-temper p-7 text-white md:p-10">
          <span className="rounded-full bg-white/15 px-3 py-1 text-[13px] font-semibold">Акції · ціни на {priceDate}</span>
          <h1 className="mt-4 font-display text-[clamp(34px,4vw,54px)] font-semibold leading-none tracking-[-0.035em]">Акції та розпродаж</h1>
          <p className="mt-4 max-w-[60ch] text-[17px] text-white/85">Знижки постачальника на товари з наявності{sale ? ` — ${sale.length} позицій` : ""}. Після реєстрації ціна для вас ще нижча.</p>
        </div>
        <div className="-mx-5 mb-6 mt-6 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:-mx-8 md:px-8">
          {[{ id: null as string | null, short: "Усі акції" }, ...techCats].map((x) => {
            const n = sale ? sale.filter((y) => !x.id || y.d === x.id).length : 0;
            if (x.id && sale && !n) return null;
            return (
              <button key={x.id ?? "all"} onClick={() => setCat(x.id)} className={`flex h-11 flex-none items-center gap-2 rounded-xl px-4 text-[15px] font-semibold ${cat === x.id ? "bg-ink text-white" : "bg-card text-graphite shadow-[inset_0_0_0_1px_var(--color-rule)] hover:text-ink"}`}>
                {x.id && <DirIcon id={x.id as "agro"} className="h-[18px] w-[18px]" />}{x.short}<span className="tnum text-[12.5px] opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
        <ItemGrid list={list} />
      </main>
      <Footer />
    </>
  );
}
