"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

import { fmt } from "@/lib/data";
import { DirIcon, Ico, I } from "./Icons";
import { techCat, techHref, techCount, type TechId } from "@/lib/tech";
import { useMedia } from "./RealCatalog";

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
  const md = get(s.code);
  const href = `/p/${s.d}/${s.code}`;
  return (
    <div className="relative isolate min-h-[420px] overflow-hidden rounded-[28px] transition-[background] duration-700 lg:min-h-[480px]" style={{ background: s.bg }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="карусель" aria-label="Пропозиції">
      <Link href={href} key={i} className={`grid h-full min-h-[inherit] animate-[fadein_.6s_ease] grid-cols-1 items-center gap-4 p-7 pb-20 md:grid-cols-[1.05fr_1fr] md:p-12 md:pb-20 ${s.dark ? "text-white" : "text-ink"}`} aria-live="polite">
        <div className="relative z-10">
          <span className={`inline-block rounded-full px-3 py-1 text-[13px] font-semibold ${s.dark ? "bg-white/15" : "bg-white/80"}`}>{s.chip}</span>
          <h2 className="mt-4 font-display text-[clamp(30px,3.8vw,50px)] font-semibold leading-[1.02] tracking-[-0.035em]">{s.title}</h2>
          <p className={`mt-3 max-w-[42ch] text-[16px] leading-relaxed ${s.dark ? "text-white/80" : "text-graphite"}`}>{s.sub}</p>
          <div className="mt-6 flex flex-wrap items-end gap-x-5 gap-y-2">
            <span className="tnum font-display text-[38px] font-semibold leading-none tracking-[-0.03em]">{fmt(s.price)} <span className="text-[18px]">грн</span></span>
            <span className={`tnum rounded-lg px-2.5 py-1 text-[13.5px] font-semibold ${s.dark ? "bg-[#4ADE80]/20 text-[#86EFAC]" : "bg-leaf-soft text-leaf"}`}>{fmt(s.reg)} грн з реєстрацією</span>
          </div>
          <span className={`mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-[15.5px] font-semibold ${s.dark ? "bg-white text-ink" : "bg-temper text-white"}`}><Ico d={I.cart} className="h-5 w-5" />{s.cta ?? "Купити зараз"}</span>
        </div>
        <div className="relative grid h-[220px] place-items-center md:h-[380px]">
          <span className={`absolute h-[78%] w-[78%] rounded-full blur-2xl ${s.dark ? "bg-white/10" : "bg-white/70"}`} aria-hidden="true" />
          {md ? <img src={url(md.i[0])} alt={s.title} className={`relative max-h-full max-w-full object-contain transition-transform duration-700 hover:scale-105 ${s.dark ? "drop-shadow-[0_30px_40px_rgba(0,0,0,.45)]" : "mix-blend-multiply"}`} /> : <DirIcon id={s.d} className="relative h-28 w-28 opacity-40" />}
        </div>
      </Link>
      <div className="absolute bottom-5 left-7 right-5 flex items-center gap-3 md:left-12">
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
    <Link href={href} className={`group relative isolate flex min-h-[200px] overflow-hidden rounded-[28px] p-6 ${dark ? "text-white" : "text-ink"}`} style={{ background: bg }}>
      <span className="relative z-10 flex max-w-[58%] flex-col">
        <span className={`w-fit rounded-full px-3 py-1 text-[12.5px] font-semibold ${dark ? "bg-white/15" : "bg-white/80"}`}>{chip}</span>
        <span className="mt-3 font-display text-[22px] font-semibold leading-tight">{title}</span>
        <span className={`mt-1.5 text-[13.5px] ${dark ? "text-white/75" : "text-graphite"}`}>{sub}</span>
      </span>
      <span className="absolute bottom-3 right-3 top-3 grid w-[45%] place-items-center">
        {md && <img src={url(md.i[0])} alt="" className={`max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-110 ${dark ? "drop-shadow-[0_20px_30px_rgba(0,0,0,.4)]" : "mix-blend-multiply"}`} />}
      </span>
    </Link>
  );
}

const tileCats: [TechId, number, string][] = [["climate", 131290, "#FFF1E6"], ["gen", 44907, "#EAF0FF"], ["transport", 146827, "#F1F3F5"], ["appliances", 127161, "#EEF7F1"], ["tools", 138116, "#F3EEFF"]];
function CatTiles() {
  const { get, url } = useMedia();
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {tileCats.map(([id, code, bg]) => {
        const c = techCat(id);
        const md = get(code);
        return (
          <Link key={id} href={techHref(id)} className="group relative flex aspect-[5/4] flex-col overflow-hidden rounded-[22px] p-4" style={{ background: bg }}>
            <span className="relative z-10 font-display text-[17px] font-semibold leading-tight text-ink">{c.name}</span>
            <span className="tnum relative z-10 mt-0.5 text-[12.5px] text-graphite">{techCount(id)} товарів</span>
            <span className="absolute bottom-2 right-2 grid h-[62%] w-[70%] place-items-center">
              {md ? <img src={url(md.i[0])} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110" /> : <DirIcon id={id} className="h-14 w-14 text-temper/50" />}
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
    <section className="mx-auto max-w-[1280px] px-5 pt-5 md:px-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Slider />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <SideBanner href="/promo" code={142777} bg="radial-gradient(120% 120% at 80% 40%,#2B4FD8,#18308F)" dark chip="Розпродаж" title="Знижки на техніку з наявності" sub="Тримери, обприскувачі, інструмент" />
          <SideBanner href="/register" code={70202} bg="linear-gradient(120deg,#DDF3E6,#F1FAF4)" chip="−10% для своїх" title="Ціни нижчі після реєстрації" sub="Телефон та ім'я — 30 секунд" />
        </div>
      </div>

      <CatTiles />

      <div className="mt-4 grid gap-3 rounded-[22px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)] sm:grid-cols-2 lg:grid-cols-4">
        {[
          [I.wallet, "Купуй більше — плати менше", "знижка від кількості і для опту"],
          [I.truck, "Доставка", "по Києву, області та Україні"],
          [I.shield, "Робота з ПДВ", "повний пакет документів"],
          [I.shield, "Гарантія і повернення", "офіційна гарантія, 14 днів на обмін"],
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
