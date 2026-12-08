"use client";
import Link from "next/link";
import { useState } from "react";
import { useList, useItems, useMedia, ItemRail, Card, type Item } from "./RealCatalog";
import { techCats, techHref, techCount, totalCount, priceDate, type TechId } from "@/lib/tech";
import { fmt } from "@/lib/data";
import { DirIcon, Ico, I } from "./Icons";
import { companies } from "@/lib/companies";
import { ph } from "@/lib/photos";

type Trend = { t: string; s: string; href: string; code: number; from: string; bg: string; big?: boolean };
/** Seasonal picks for the home page (December: heating, power outages, New Year). */
const trends: Trend[] = [
  { t: "Обігрівачі і теплові гармати", s: "Конвектори, тепловентилятори, інфрачервоні обігрівачі", href: "/catalog?d=climate", code: 131290, from: "Обрати обігрівач", bg: "#FFE9D6", big: true },
  { t: "Генератори", s: "Бензинові, інверторні, дизельні", href: "/catalog?d=gen", code: 44907, from: "Обрати генератор", bg: "#E4ECFF" },
  { t: "Стабілізатори напруги", s: "Захист техніки від перепадів у мережі", href: `/search?q=${encodeURIComponent("стабілізатор")}`, code: 28986, from: "Дивитись", bg: "#E3F4EA" },
  { t: "Новорічні гірлянди", s: "Світлодіодні гірлянди і декор", href: `/catalog?d=home&sub=${encodeURIComponent("Гірлянди світлодіодні")}`, code: 162235, from: "Святковий декор", bg: "#FDE7EC" },
  { t: "Шуруповерти і інструмент", s: "Подарунок, який точно знадобиться", href: "/catalog?d=tools", code: 138116, from: "До інструментів", bg: "#EDE9FE" },
];

function TrendTile({ x }: { x: Trend }) {
  const { get, url } = useMedia();
  const md = get(x.code);
  return (
    <Link href={x.href} className={`group relative isolate flex w-[78%] flex-none snap-start overflow-hidden rounded-[20px] p-5 md:w-auto md:rounded-[24px] md:p-6 ${x.big ? "min-h-[180px] flex-col justify-between md:min-h-[320px] md:row-span-2" : "min-h-[180px] items-center md:min-h-[150px]"}`} style={{ background: x.bg }}>
      <div className={`relative z-10 ${x.big ? "max-w-[60%]" : "max-w-[58%]"}`}>
        {x.big && <span className="hidden rounded-full bg-white/80 md:inline px-3 py-1 text-[12.5px] font-semibold text-ink">Зараз у тренді</span>}
        <h3 className={`font-display font-semibold leading-[1.05] tracking-[-0.02em] text-ink ${x.big ? "text-[20px] md:mt-4 md:text-[clamp(26px,2.6vw,36px)]" : "text-[20px]"}`}>{x.t}</h3>
        <p className="mt-1.5 text-[14px] text-graphite">{x.s}</p>
        <span className="mt-3 inline-flex items-center gap-1 rounded-xl bg-ink px-3.5 py-2 text-[13.5px] font-semibold text-white group-hover:bg-temper">{x.from}<Ico d={I.chev} className="h-4 w-4" /></span>
      </div>
      <span className={`absolute ${x.big ? "bottom-2 right-2 h-[70%] w-[55%]" : "bottom-1 right-1 top-1 w-[42%]"} grid place-items-center`}>
        {md ? <img src={url(md.i[0])} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" /> : <Ico d={I.sparkle} className="h-16 w-16 text-ink/20" />}
      </span>
    </Link>
  );
}

export function HomeShop({ part }: { part: "top" | "bottom" }) {
  const promo = useList("promo");
  const fresh = useList("new");
  const hits = useList("hits");
  const { get, ready } = useMedia();
  const tabs = techCats.filter((c) => ["transport", "climate", "gen", "garden", "tools", "appliances"].includes(c.id));
  const [tab, setTab] = useState(0);
  const { items } = useItems(tabs[tab].id);
  const photo = (it: Item) => (get(it.c) ? 1 : 0);
  const byPhoto = (xs: { it: Item; d: TechId }[] | null, n: number, min = 0) => (xs ?? []).filter((x) => x.it.p >= min).sort((a, b) => photo(b.it) - photo(a.it)).slice(0, n);

  if (part === "top") {
    const pop = (items ?? []).filter((x) => x.q > 0).sort((a, b) => photo(b) - photo(a) || b.w - a.w).slice(0, 12).map((it) => ({ it, d: tabs[tab].id }));
    return (
      <>
        <section className="mx-auto max-w-[1280px] px-4 pt-10 md:px-8 md:pt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Зимовий сезон: що зараз шукають</h2>
              <p className="mt-1 text-[14.5px] text-graphite">Тепло, світло і свято — з наявності на складах</p>
            </div>
          </div>
          <div className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:grid-rows-2 md:gap-3 md:overflow-visible md:px-0" key={String(ready)}>
            {trends.map((x) => <TrendTile key={x.t} x={x} />)}
          </div>
        </section>

        <ItemRail title="Розпродаж" note={`Товари з розпродажу в наявності · ціни на ${priceDate}`} href="/promo" list={byPhoto(promo, 12, 500)} />

        <section id="directions" className="mx-auto max-w-[1280px] scroll-mt-36 px-4 pt-10 md:px-8 md:pt-14">
          <div className="mb-5">
            <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Наші напрямки</h2>
            <p className="mt-1 text-[14.5px] text-graphite">Скоро на сайті: металопрокат, фасадні системи і будматеріали з доставкою на об'єкт</p>
          </div>
          <div className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:px-0">
            {companies.filter((c) => ["metal", "facade", "build"].includes(c.id)).map((c) => (
              <Link key={c.id} href={c.href} className="group relative isolate flex min-h-[190px] w-[78%] flex-none snap-start flex-col justify-end overflow-hidden rounded-[20px] p-5 text-white md:min-h-[220px] md:w-auto md:rounded-[24px] md:p-6">
                <img src={ph(c.hero, 800)} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(14,17,22,.05),rgba(14,17,22,.8))]" />
                <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[12.5px] font-semibold text-ink">Скоро</span>
                <h3 className="font-display text-[24px] font-semibold leading-tight">{c.name}</h3>
                <p className="mt-1 line-clamp-2 text-[14px] text-white/80">{c.tagline}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold">Залишити заявку<Ico d={I.chev} className="h-4 w-4" /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-4 pt-10 md:px-8 md:pt-14" key={`pop${ready}`}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Популярне за розділами</h2>
            <Link href={techHref(tabs[tab].id)} className="flex items-center gap-1 text-[15px] font-semibold text-temper hover:underline">Увесь розділ <Ico d={I.chev} className="h-4 w-4" /></Link>
          </div>
          <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:-mx-8 md:px-8" role="tablist" aria-label="Розділи">
            {tabs.map((x, i) => (
              <button key={x.id} role="tab" aria-selected={i === tab} onClick={() => setTab(i)} className={`flex h-11 flex-none items-center gap-2 rounded-xl px-4 text-[15px] font-semibold ${i === tab ? "bg-ink text-white" : "bg-card text-graphite shadow-[inset_0_0_0_1px_var(--color-rule)] hover:text-ink"}`}>
                <DirIcon id={x.id} className="h-[18px] w-[18px]" />{x.short}
              </button>
            ))}
          </div>
          {!items ? <div className="h-[380px] animate-pulse rounded-2xl bg-rule-soft" /> : (
            <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-8 md:px-8">
              {pop.map(({ it, d }) => <div key={d + it.c} className="w-[min(46vw,240px)] flex-none snap-start sm:w-[250px]"><Card it={it} d={d} /></div>)}
            </div>
          )}
        </section>
      </>
    );
  }
  return (
    <>
      <section className="mx-auto max-w-[1280px] px-4 pt-10 md:px-8 md:pt-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Каталог товарів</h2>
            <p className="tnum mt-1 text-[14.5px] text-graphite">{fmt(totalCount)} товарів у {techCats.length} розділах</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {techCats.map((c) => (
            <Link key={c.id} href={techHref(c.id)} className="group flex items-center gap-3 rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-temper)]">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-temper-soft text-temper group-hover:bg-temper group-hover:text-white"><DirIcon id={c.id} /></span>
              <span className="min-w-0"><span className="block text-[15px] font-semibold leading-tight">{c.name}</span><span className="tnum text-[12.5px] text-mist">{fmt(techCount(c.id))} товарів</span></span>
            </Link>
          ))}
        </div>
      </section>
      <ItemRail title="Новинки" note="Нові надходження, які вже є на складах" href="/new" list={byPhoto(fresh, 12)} />
      <ItemRail title="Хіти продажів" note="Моделі, що є на більшості складів" href="/catalog?d=transport" list={byPhoto(hits, 12, 300)} />
    </>
  );
}
