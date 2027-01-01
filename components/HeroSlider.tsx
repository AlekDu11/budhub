"use client";
import Link from "@/components/L";
import Image from "next/image";
import { useEffect, useState } from "react";

import { fmt } from "@/lib/data";
import { DirIcon, Ico, I } from "./Icons";
import { techCat, techHref, techCount, type TechId } from "@/lib/tech";
import { useMedia, useItemsFor } from "./RealCatalog";
import { T } from "@/components/T";

type Slide = { chip: string; title: string; sub: string; code: number; d: TechId; price: number; reg: number; bg: string; dark?: boolean; cta?: string };
/** Exclusive offers: real products from the price list, each banner opens the product. */
const slides: Slide[] = [
  { chip: "Хіт сезону", title: "Тепло в домі без переплат", sub: "Масляний обігрівач Grunhelm GR-0715N, 1,5 кВт, до 17 м². Тихий, безпечний, 7 секцій.", code: 131290, d: "climate", price: 2959, reg: 2663, bg: "linear-gradient(120deg,#FFE3CC 0%,#FFF4EA 60%,#FFE9D6 100%)" },
  { chip: "Ексклюзивна пропозиція", title: "Світло навіть під час відключень", sub: "Інверторний генератор Forte FG5500iE, 4 кВт, електростартер. Безпечний для техніки й котла.", code: 148251, d: "gen", price: 51071, reg: 45964, bg: "radial-gradient(120% 120% at 80% 50%,#2B4FD8 0%,#18308F 55%,#0E1A55 100%)", dark: true },
  { chip: "Новинка сезону", title: "Ендуро Forte Cross 300 MAX", sub: "21 к.с., електростарт, дискові гальма. Для бездоріжжя і щоденних поїздок.", code: 146827, d: "transport", price: 81265, reg: 73684, bg: "radial-gradient(120% 120% at 80% 50%,#3A3F47 0%,#1B1F25 60%,#0E1116 100%)", dark: true },
  { chip: "Для господарства", title: "Квадроцикл Forte AFC200", sub: "177 см³, варіатор CVT, електростартер. Возить до 100 кг вантажу.", code: 146034, d: "transport", price: 115848, reg: 106852, bg: "linear-gradient(120deg,#DDF3E6 0%,#F1FAF4 60%,#D3EEDF 100%)" },
  { chip: "Ідея подарунка", title: "Шуруповерт, який знадобиться всім", sub: "Forte CDR-21B, 21 В, акумулятор Li-ion. Для дому, дачі й ремонту.", code: 138116, d: "tools", price: 3459, reg: 3113, bg: "linear-gradient(120deg,#E9E3FF 0%,#F6F3FF 60%,#E2DAFF 100%)" },
  { chip: "Новорічний декор", title: "Гірлянди для святкового настрою", sub: "Світлодіодна гірлянда 6 м з USB, 8 режимів. Для ялинки, вікон і подарунків.", code: 162235, d: "home", price: 389, reg: 365, bg: "linear-gradient(120deg,#FFDDE6 0%,#FFF1F4 60%,#FFE2EA 100%)" },
];
const MS = 6000;

function Slider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const { get, url } = useMedia();
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), MS);
    return () => clearTimeout(t);
  }, [i, paused]);
  const go = (d: number) => setI((x) => (x + d + slides.length) % slides.length);
  const s = slides[i];
  const live = useItemsFor(slides.map((x) => x.d));
  const cur = live?.find((x) => x.it.c === s.code)?.it;
  const price = cur ? cur.sp || cur.p : s.price;
  // the slide photos are known ahead, so the first one is in the server HTML (fast LCP) instead of waiting for media.json
  const src = `/img/p/${s.code}-0.webp`;
  const md = get(s.code) ?? { i: [src] };
  const href = `/p/${s.d}/${s.code}`;
  return (
    <div className="relative isolate min-h-[250px] overflow-hidden rounded-[22px] md:min-h-[420px] md:rounded-[28px] transition-[background] duration-700 lg:min-h-[480px]" style={{ background: s.bg }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="карусель" aria-label="Пропозиції">
      <Link href={href} key={i} className={`grid h-full min-h-[inherit] animate-[fadein_.6s_ease] grid-cols-[1fr_38%] items-center gap-2 p-5 pb-14 md:grid-cols-[1.05fr_1fr] md:gap-4 md:p-12 md:pb-20 ${s.dark ? "text-white" : "text-ink"}`} aria-live="polite">
        <div className="relative z-10">
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold md:px-3 md:py-1 md:text-[13px] ${s.dark ? "bg-white/15" : "bg-white/80"}`}><T>{s.chip}</T></span>
          <h2 className="mt-2.5 font-display text-[clamp(21px,3.8vw,50px)] md:mt-4 font-semibold leading-[1.02] tracking-[-0.035em]"><T>{s.title}</T></h2>
          <p className={`mt-3 hidden max-w-[42ch] text-[16px] md:block leading-relaxed ${s.dark ? "text-white/80" : "text-graphite"}`}><T>{s.sub}</T></p>
          <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-1.5 md:mt-6">
            <span className="tnum font-display text-[26px] font-semibold md:text-[38px] leading-none tracking-[-0.03em]">{fmt(price)} <span className="text-[18px]"><T>грн</T></span></span>
          </div>
          <span className={`mt-3.5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[14px] md:mt-6 md:px-6 md:py-3.5 md:text-[15.5px] font-semibold ${s.dark ? "bg-white text-ink" : "bg-temper text-white"}`}><Ico d={I.cart} className="h-5 w-5" /><T>{s.cta ?? "Купити зараз"}</T></span>
        </div>
        <div className="relative grid h-[150px] place-items-center md:h-[380px]">

          {md ? (s.dark
            ? <span className="grid aspect-square h-full max-h-full place-items-center rounded-3xl bg-white p-3 shadow-[0_24px_50px_rgba(0,0,0,.35)] md:p-6"><img src={i === 0 ? src : url(md.i[0])} alt={s.title} width={800} height={800} fetchPriority={i === 0 ? "high" : "auto"} decoding="async" className="max-h-full max-w-full object-contain transition-transform duration-700 hover:scale-105" /></span>
            : <img src={i === 0 ? src : url(md.i[0])} alt={s.title} width={800} height={800} fetchPriority={i === 0 ? "high" : "auto"} decoding="async" className="h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply transition-transform duration-700 hover:scale-105" />) : <DirIcon id={s.d} className="relative h-28 w-28 opacity-40" />}
        </div>
      </Link>
      <div className="absolute bottom-3 left-5 right-3 flex items-center gap-3 md:bottom-5 md:left-12 md:right-5">
        <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Оберіть пропозицію">
          {slides.map((x, k) => (
            <button key={x.code} role="tab" aria-selected={k === i} aria-label={x.title} onClick={() => setI(k)} className="h-6 max-w-12 flex-1">
              <span className={`block h-[3px] overflow-hidden rounded-full ${s.dark ? "bg-white/30" : "bg-ink/15"}`}>
                <span key={k === i ? `on${i}` : `off${k}`} className={`block h-full ${s.dark ? "bg-white" : "bg-ink"}`} style={k === i ? (paused ? { width: "100%" } : { animation: `grow ${MS}ms linear forwards` }) : { width: k < i ? "100%" : "0%" }} />
              </span>
            </button>
          ))}
        </div>
        <button onClick={() => go(-1)} aria-label="Попередня пропозиція" className={`grid h-10 w-10 place-items-center rounded-full backdrop-blur ${s.dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white/70 hover:bg-white"}`}><Ico d="M15 6l-6 6 6 6" /></button>
        <button onClick={() => go(1)} aria-label="Наступна пропозиція" className={`grid h-10 w-10 place-items-center rounded-full backdrop-blur ${s.dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white/70 hover:bg-white"}`}><Ico d={I.chev} /></button>
      </div>
    </div>
  );
}

function SideBanner({ href, code, bg, chip, title, sub, dark }: { href: string; code: number; bg: string; chip: string; title: string; sub: string; dark?: boolean }) {
  const { get, url } = useMedia();
  const md = get(code);
  return (
    <Link href={href} className={`group relative isolate flex min-h-[150px] flex-col overflow-hidden rounded-[20px] p-3.5 md:min-h-[200px] md:rounded-[28px] md:p-6 ${dark ? "text-white" : "text-ink"}`} style={{ background: bg }}>
      <span className="relative z-10 flex max-w-full flex-col md:max-w-[58%]">
        <span className={`w-fit rounded-full px-2 py-0.5 text-[11px] md:px-3 md:py-1 md:text-[12.5px] font-semibold ${dark ? "bg-white/15" : "bg-white/80"}`}><T>{chip}</T></span>
        <span className="mt-2 font-display text-[14.5px] font-semibold leading-[1.15] md:mt-3 md:text-[22px] md:leading-tight"><T>{title}</T></span>
        <span className={`mt-1.5 hidden text-[13.5px] md:block ${dark ? "text-white/75" : "text-graphite"}`}><T>{sub}</T></span>
      </span>
      {/* phone: the picture sits under the text, never on top of it; desktop: to the right */}
      <span className={`mt-auto grid h-[64px] w-[64px] flex-none place-items-center self-end overflow-hidden rounded-2xl md:absolute md:right-3 md:top-1/2 md:mt-0 md:h-[130px] md:w-[130px] md:-translate-y-1/2 ${dark ? "bg-white p-1.5 shadow-[0_12px_30px_rgba(0,0,0,.25)] md:p-2" : ""}`}>
        {md && <img src={url(md.i[0])} alt="" className={`h-full w-full object-contain transition-transform duration-500 group-hover:scale-105 ${dark ? "" : "mix-blend-multiply"}`} />}
      </span>
    </Link>
  );
}

const tileCats: [TechId, number, string][] = [["climate", 131290, "#FFF1E6"], ["gen", 44907, "#EAF0FF"], ["transport", 146827, "#F1F3F5"], ["agro", 142227, "#EEF7F1"], ["appliances", 127161, "#F2F6F9"], ["tools", 138116, "#F3EEFF"]];
/** Phone: a 3×2 grid with nothing cut off (short name, picture under it). Desktop: one row of six. */
function CatTiles() {
  const { get, url } = useMedia();
  return (
    <div className="mt-3 grid grid-cols-3 gap-2 md:mt-4 md:gap-3 lg:grid-cols-6">
      {tileCats.map(([id, code, bg]) => {
        const c = techCat(id);
        const md = get(code);
        return (
          <Link key={id} href={techHref(id)} className="group flex aspect-[4/5] flex-col overflow-hidden rounded-[16px] p-2.5 md:aspect-[5/4] md:rounded-[22px] lg:aspect-square md:p-4" style={{ background: bg }}>
            <span className="font-display text-[13px] font-semibold leading-tight text-ink md:text-[17px]"><T>{c.short}</T></span>
            <span className="tnum mt-0.5 text-[11.5px] text-graphite md:text-[12.5px]">{techCount(id)} <T>товарів</T></span>
            <span className="mt-1.5 grid min-h-0 flex-1 place-items-center md:place-items-end">
              {md ? <img src={url(md.i[0])} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110" /> : <DirIcon id={id} className="h-12 w-12 text-temper/50" />}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Banner bento: big slider + two side banners, then one banner per direction. */
export function HeroSlider() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-3 md:px-8 md:pt-5">
      <div className="grid gap-3 md:gap-4 lg:grid-cols-[1fr_340px]">
        <Slider />
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-1">
          <SideBanner href="/promo" code={142777} bg="radial-gradient(120% 120% at 80% 40%,#2B4FD8,#18308F)" dark chip="Розпродаж" title="Знижки на техніку з наявності" sub="Тримери, обприскувачі, інструмент" />
          <SideBanner href="/register?b2b=1" code={70202} bg="linear-gradient(120deg,#DDF3E6,#F1FAF4)" chip="Для підприємців" title="Індивідуальні оптові ціни" sub="Реєстрація за 30 секунд" />
        </div>
      </div>

      <CatTiles />

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-[20px] bg-card p-3 shadow-[inset_0_0_0_1px_var(--color-rule)] md:mt-4 md:gap-3 md:p-4 lg:grid-cols-4">
        {[
          [I.wallet, "Оптові ціни", "персональна ціна від менеджера"],
          [I.truck, "Доставка", "по Києву, області та Україні"],
          [I.shield, "Робота з ПДВ", "повний пакет документів"],
          [I.shield, "Гарантія і повернення", "гарантія виробника, 14 днів на обмін"],
        ].map(([d, t, s]) => (
          <div key={t} className="flex items-center gap-2.5 px-1 py-1 md:gap-3 md:px-2">
            <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-temper-soft text-temper md:h-11 md:w-11"><Ico d={d} /></span>
            <span><span className="block text-[13px] font-semibold leading-tight md:text-[15px]"><T>{t}</T></span><span className="hidden text-[13px] text-graphite md:block"><T>{s}</T></span></span>
          </div>
        ))}
      </div>
    </section>
  );
}
