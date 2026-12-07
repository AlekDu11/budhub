"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ph, P } from "@/lib/photos";
import { companies } from "@/lib/companies";
import { products, minPrice, fmt, type Direction } from "@/lib/data";
import { DirIcon, Ico, I } from "./Icons";
import meta from "@/public/data/meta.json";

type Slide = { chip: string; title: string; sub: string; img: string; href: string; cta: string; green?: boolean };
const slides: Slide[] = [
  { chip: "Для нових клієнтів", title: "−10% на все після реєстрації", sub: "Лише телефон та ім'я. Знижка діє на всі 6 напрямків і навіть на акційні товари.", img: P.warehouse, href: "/register", cta: "Отримати знижку", green: true },
  { chip: "Металопрокат", title: "Метал з порізкою в розмір від 1 хлиста", sub: "Труба, арматура, балка, швелер, лист. Ціни щодня з 10+ прайсів постачальників.", img: P.coils, href: "/metal", cta: "До металопрокату" },
  { chip: "Фасади та утеплення", title: "Повний комплект для фасаду", sub: "Мінвата, пінопласт, клеї, сітка, дюбелі. Порахуємо матеріали за площею.", img: P.scaffold, href: "/facade", cta: "До фасадів" },
  { chip: "Будматеріали", title: "Покрівля і сендвіч-панелі на об'єкт", sub: "Профнастил, металочерепиця, метизи. Комплектуємо під кошторис одним рахунком.", img: P.roofGrey, href: "/build", cta: "До будматеріалів" },
  { chip: "Агротехніка", title: "Готуйтесь до сезону заздалегідь", sub: "Мотоблоки, культиватори, мінітрактори, обприскувачі. Найкращі ціни до весни.", img: P.tractor, href: "/catalog?d=agro", cta: "До агротехніки" },
  { chip: "Мототехніка", title: "Мотоцикли і квадроцикли з наявності", sub: "Дорожні, міські, ендуро та квадроцикли. Доставка по всій Україні.", img: P.atv, href: "/catalog?d=transport", cta: "До мототехніки" },
  { chip: "Велотехніка", title: "Електровелосипеди та велосипеди", sub: "Гірські, міські, fat bike. Для магазинів — оптові ціни.", img: P.ebike, href: "/catalog?d=transport", cta: "До велотехніки" },
  { chip: "Послуги", title: "Плазма, гідроріз, гнуття і токарка", sub: "Обробка металу за вашим кресленням. Надішліть файл — порахуємо вартість.", img: P.welding2, href: "/#services", cta: "Усі послуги" },
];
const MS = 6000;

function Slider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), MS);
    return () => clearTimeout(t);
  }, [i, paused]);
  const go = (d: number) => setI((x) => (x + d + slides.length) % slides.length);
  return (
    <div className="relative isolate min-h-[420px] overflow-hidden rounded-[28px] bg-ink text-white lg:min-h-[480px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="карусель" aria-label="Банери">
      {slides.map((s, k) => (
        <Image key={s.title} src={ph(s.img, 1400)} alt="" fill priority={k === 0} sizes="(min-width:1024px) 860px, 100vw" className={`-z-10 object-cover transition-[opacity,transform] duration-[1200ms] ${k === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} />
      ))}
      <div className={`absolute inset-0 -z-10 transition-colors duration-700 ${slides[i].green ? "bg-[linear-gradient(90deg,rgba(15,95,57,.95)_0%,rgba(15,95,57,.7)_55%,rgba(15,95,57,.15))]" : "bg-[linear-gradient(90deg,rgba(14,17,22,.92)_0%,rgba(14,17,22,.6)_55%,rgba(14,17,22,.05))]"}`} />
      <div key={i} className="flex h-full min-h-[inherit] max-w-[560px] animate-[fadein_.6s_ease] flex-col justify-center p-7 md:p-12" aria-live="polite">
        <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-[13px] font-semibold backdrop-blur">{slides[i].chip}</span>
        <h1 className="mt-4 font-display text-[clamp(32px,4.2vw,54px)] font-semibold leading-[1] tracking-[-0.035em]">{slides[i].title}</h1>
        <p className="mt-4 max-w-[44ch] text-[16.5px] leading-relaxed text-white/85">{slides[i].sub}</p>
        <Link href={slides[i].href} className={`mt-7 w-fit rounded-xl px-6 py-3.5 text-[15.5px] font-semibold ${slides[i].green ? "bg-white text-leaf hover:bg-paper" : "bg-temper text-white hover:bg-temper-deep"}`}>{slides[i].cta}</Link>
      </div>
      <div className="absolute bottom-5 left-7 right-5 flex items-center gap-3 md:left-12">
        <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Оберіть банер">
          {slides.map((s, k) => (
            <button key={s.title} role="tab" aria-selected={k === i} aria-label={s.chip} onClick={() => setI(k)} className="h-6 flex-1 max-w-12">
              <span className="block h-[3px] overflow-hidden rounded-full bg-white/30">
                <span key={k === i ? `on${i}` : `off${k}`} className="block h-full bg-white" style={k === i ? (paused ? { width: "100%" } : { animation: `grow ${MS}ms linear forwards` }) : { width: k < i ? "100%" : "0%" }} />
              </span>
            </button>
          ))}
        </div>
        <button onClick={() => go(-1)} aria-label="Попередній банер" className="grid h-10 w-10 place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25"><Ico d="M15 6l-6 6 6 6" /></button>
        <button onClick={() => go(1)} aria-label="Наступний банер" className="grid h-10 w-10 place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25"><Ico d={I.chev} /></button>
      </div>
    </div>
  );
}

const real = meta.counts as Record<string, number>;
const realKey: Record<string, string> = { agro: "agro", moto: "transport", velo: "transport" };
const count = (d: Direction) => real[realKey[d] ?? ""] ?? products.filter((p) => p.direction === d).length;
const from = (d: Direction) => Math.min(...products.filter((p) => p.direction === d).map(minPrice));

/** Banner bento: big slider + two side banners, then one banner per direction. */
export function HeroSlider() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-5 md:px-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Slider />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Link href="/promo" className="group relative isolate flex min-h-[200px] flex-col justify-end overflow-hidden rounded-[28px] bg-temper p-6 text-white">
            <Image src={ph(P.motoblock, 700)} alt="" fill sizes="340px" className="-z-10 object-cover opacity-35 mix-blend-luminosity transition-transform duration-700 group-hover:scale-105" />
            <span className="font-display text-[54px] font-semibold leading-none tracking-[-0.05em]">−24%</span>
            <span className="mt-2 font-display text-[20px] font-semibold leading-tight">Акції тижня</span>
            <span className="mt-1 text-[14px] text-white/80">Обприскувачі, мотоблоки, арматура</span>
          </Link>
          <Link href="/catalog?view=table" className="group relative isolate flex min-h-[200px] flex-col justify-end overflow-hidden rounded-[28px] bg-[#161B22] p-6 text-white">
            <Image src={ph(P.truck, 700)} alt="" fill sizes="340px" className="-z-10 object-cover opacity-40 transition-transform duration-700 group-hover:scale-105" />
            <span className="w-fit rounded-full bg-white px-3 py-1 text-[12.5px] font-semibold text-ink">Для магазинів і прорабів</span>
            <span className="mt-3 font-display text-[22px] font-semibold leading-tight">Оптовий прайс-таблицею: замовлення за хвилину</span>
          </Link>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {companies.map((c) => (
          <Link key={c.id} href={c.href} className="group relative isolate flex aspect-[4/5] flex-col overflow-hidden rounded-[22px] p-4 text-white sm:aspect-[5/6]">
            <Image src={ph(c.hero, 500)} alt="" fill sizes="(min-width:1024px) 200px, 50vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-110" />
            <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(14,17,22,.15)_0%,rgba(14,17,22,.85)_100%)]" />
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 backdrop-blur"><DirIcon id={c.id} /></span>
            <span className="mt-auto font-display text-[18px] font-semibold leading-tight">{c.label}</span>
            <span className="tnum mt-1 text-[12.5px] text-white/75">{count(c.id)} товарів{real[realKey[c.id] ?? ""] ? "" : ` · від ${fmt(from(c.id))} грн`}</span>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-3 rounded-[22px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)] sm:grid-cols-2 lg:grid-cols-4">
        {[
          [I.wallet, "Ціни щодня", "з 10+ прайсів постачальників"],
          [I.truck, "Доставка", "по Києву, області та Україні"],
          [I.shield, "Робота з ПДВ", "повний пакет документів"],
          [I.tg, "Telegram-бот", "рахунки й статуси замовлень"],
        ].map(([d, t, s]) => (
          <div key={t} className="flex items-center gap-3 px-2 py-1">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-temper-soft text-temper"><Ico d={d} /></span>
            <span><span className="block text-[15px] font-semibold">{t}</span><span className="block text-[13px] text-graphite">{s}</span></span>
          </div>
        ))}
      </div>
    </section>
  );
}
