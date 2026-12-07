"use client";
import Link from "next/link";
import { useState } from "react";
import { useAllItems, useMedia, ItemRail, Card } from "./RealCatalog";
import { techCats, techHref, priceDate } from "@/lib/tech";
import { DirIcon, Ico, I } from "./Icons";

/** Home page rails built from the real supplier assortment: promo, popular by section, new, hits. */
export function HomeShop({ part }: { part: "top" | "bottom" }) {
  const all = useAllItems();
  const { get, ready } = useMedia();
  const [tab, setTab] = useState(0);
  if (!all) return <div className="mx-auto mt-14 h-[380px] max-w-[1280px] animate-pulse rounded-[24px] bg-rule-soft px-5 md:px-8" />;
  const photo = (x: { it: { c: number } }) => (get(x.it.c) ? 1 : 0);
  const live = all.filter((x) => x.it.q > 0);
  if (part === "top") {
    const promo = live.filter((x) => x.it.sp > 0).sort((a, b) => photo(b) - photo(a) || (1 - b.it.sp / b.it.p) - (1 - a.it.sp / a.it.p)).slice(0, 12);
    const c = techCats[tab];
    const pop = live.filter((x) => x.d === c.id).sort((a, b) => photo(b) - photo(a) || b.it.w - a.it.w).slice(0, 12);
    return (
      <>
        <ItemRail title="Акції тижня" note={`Знижки постачальника на товари з наявності · ціни на ${priceDate}`} href="/promo" list={promo} />
        <section className="mx-auto max-w-[1280px] px-5 pt-14 md:px-8" key={String(ready)}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Популярне за розділами</h2>
            <Link href={techHref(c.id)} className="flex items-center gap-1 text-[15px] font-semibold text-temper hover:underline">Увесь розділ <Ico d={I.chev} className="h-4 w-4" /></Link>
          </div>
          <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:-mx-8 md:px-8" role="tablist" aria-label="Розділи">
            {techCats.map((x, i) => (
              <button key={x.id} role="tab" aria-selected={i === tab} onClick={() => setTab(i)} className={`flex h-11 flex-none items-center gap-2 rounded-xl px-4 text-[15px] font-semibold ${i === tab ? "bg-ink text-white" : "bg-card text-graphite shadow-[inset_0_0_0_1px_var(--color-rule)] hover:text-ink"}`}>
                <DirIcon id={x.id} className="h-[18px] w-[18px]" />{x.short}
              </button>
            ))}
          </div>
          <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-8 md:px-8">
            {pop.map(({ it, d }) => <div key={d + it.c} className="w-[min(46vw,240px)] flex-none snap-start sm:w-[250px]"><Card it={it} d={d} /></div>)}
          </div>
        </section>
      </>
    );
  }
  const fresh = [...live].sort((a, b) => b.it.c - a.it.c).slice(0, 12);
  const hits = [...live].sort((a, b) => photo(b) - photo(a) || b.it.w - a.it.w).slice(12, 24);
  return (
    <>
      <ItemRail title="Новинки" note="Нові надходження, які вже є на складах" href="/new" list={fresh} />
      <ItemRail title="Хіти продажів" note="Найпопулярніші моделі, що є на більшості складів" href="/catalog?d=transport" list={hits} />
    </>
  );
}
