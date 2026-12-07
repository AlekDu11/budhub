"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { products, type Product } from "@/lib/data";
import { companies } from "@/lib/companies";
import { ProductCard } from "./ProductCard";
import { DirIcon, Ico, I } from "./Icons";

function Track({ items }: { items: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] md:-mx-8 md:px-8">
        {items.map((p) => (
          <div key={p.slug} className="w-[min(46vw,240px)] flex-none snap-start sm:w-[250px] xl:w-[calc((1280px-64px-36px)/5)]"><ProductCard p={p} /></div>
        ))}
      </div>
      <button onClick={() => scroll(-1)} aria-label="Прокрутити назад" className="absolute -left-4 top-[38%] hidden h-11 w-11 place-items-center rounded-full bg-card shadow-[0_6px_20px_-6px_rgba(14,17,22,.35)] hover:text-temper md:grid"><Ico d="M15 6l-6 6 6 6" /></button>
      <button onClick={() => scroll(1)} aria-label="Прокрутити вперед" className="absolute -right-4 top-[38%] hidden h-11 w-11 place-items-center rounded-full bg-card shadow-[0_6px_20px_-6px_rgba(14,17,22,.35)] hover:text-temper md:grid"><Ico d={I.chev} /></button>
    </div>
  );
}

export function ProductRail({ title, items, href, note }: { title: string; items: Product[]; href?: string; note?: string }) {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 md:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">{title}</h2>
          {note && <p className="mt-1 text-[14.5px] text-graphite">{note}</p>}
        </div>
        {href && <Link href={href} className="flex items-center gap-1 text-[15px] font-semibold text-temper hover:underline">Дивитись усі <Ico d={I.chev} className="h-4 w-4" /></Link>}
      </div>
      <Track items={items} />
    </section>
  );
}

/** One rail with a tab per direction, so all six fit without a very long page. */
const demoCos = companies.filter((c) => ["metal", "facade", "build"].includes(c.id));
export function DirectionRail() {
  const [d, setD] = useState(0);
  const c = demoCos[d];
  const items = products.filter((p) => p.direction === c.id);
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-14 md:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Будівельні напрямки</h2>
        <Link href={c.href} className="flex items-center gap-1 text-[15px] font-semibold text-temper hover:underline">Усе: {c.label} <Ico d={I.chev} className="h-4 w-4" /></Link>
      </div>
      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 md:-mx-8 md:px-8" role="tablist" aria-label="Напрямки">
        {demoCos.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={i === d} onClick={() => setD(i)} className={`flex h-11 flex-none items-center gap-2 rounded-xl px-4 text-[15px] font-semibold ${i === d ? "bg-ink text-white" : "bg-card text-graphite shadow-[inset_0_0_0_1px_var(--color-rule)] hover:text-ink"}`}>
            <DirIcon id={x.id} className="h-[18px] w-[18px]" />{x.label}
          </button>
        ))}
      </div>
      <Track key={c.id} items={items} />
    </section>
  );
}
