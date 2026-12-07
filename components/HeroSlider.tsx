"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ph, P } from "@/lib/photos";

const slides = [
  { n: "01", title: "Металопрокат", sub: "Чорний, нержавіючий і кольоровий метал. Порізка, гнуття, плазма і гідроріз, доставка на об'єкт.", img: P.coils, href: "/metal", tags: ["Труба", "Арматура", "Балка", "Лист"] },
  { n: "02", title: "Фасади і будматеріали", sub: "Утеплювачі, фасадні системи, покрівля, сендвіч-панелі та метизи. Усе для об'єкта одним рахунком.", img: P.scaffold, href: "/facade", tags: ["Утеплення", "Фасадні системи", "Покрівля", "Метизи"] },
  { n: "03", title: "Агро, мото і вело техніка", sub: "Мотоблоки, культиватори, мінітрактори, мотоцикли, квадроцикли, велосипеди й електровелосипеди.", img: P.tractor, href: "/agro", tags: ["Мотоблоки", "Мотоцикли", "Квадроцикли", "Велосипеди"] },
];
const MS = 6500;

export function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduce) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), MS);
    return () => clearTimeout(t);
  }, [i, paused]);
  const s = slides[i];

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="карусель" aria-label="Наші напрямки">
      {slides.map((x, k) => (
        <Image key={x.n} src={ph(x.img, 2000)} alt="" fill priority={k === 0} sizes="100vw" className={`-z-10 object-cover transition-opacity duration-1000 ${k === i ? "opacity-70" : "opacity-0"}`} />
      ))}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(21,24,28,.92)_0%,rgba(21,24,28,.6)_50%,rgba(21,24,28,.2)_100%)]" />

      <div className="mx-auto flex min-h-[min(720px,calc(100vh-110px))] max-w-[1280px] flex-col px-5 pt-16 md:px-8 md:pt-24">
        <div key={s.n} className="max-w-[720px] animate-[fadein_.6s_ease]" aria-live="polite">
          <div className="flex flex-wrap gap-2">
            {s.tags.map((t) => <span key={t} className="rounded-full bg-white/12 px-3.5 py-1.5 text-[14px] backdrop-blur" style={{ background: "rgba(255,255,255,.12)" }}>{t}</span>)}
          </div>
          <h1 className="mt-6 font-display text-[clamp(44px,7vw,96px)] font-semibold leading-[0.95] tracking-[-0.04em]">{s.title}</h1>
          <p className="mt-6 max-w-[48ch] text-[19px] leading-relaxed text-white/85">{s.sub}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={s.href} className="rounded-full bg-temper px-7 py-4 text-[16px] font-semibold text-white hover:bg-temper-deep">Дивитись асортимент</Link>
            <Link href="/register" className="rounded-full bg-leaf px-7 py-4 text-[16px] font-semibold text-white hover:brightness-110">Отримати −10% за реєстрацію</Link>
          </div>
        </div>

        <div className="mt-auto grid grid-cols-3 gap-2 pb-6 pt-14 md:gap-4 md:pb-8" role="tablist" aria-label="Оберіть напрямок">
          {slides.map((x, k) => (
            <button key={x.n} role="tab" aria-selected={k === i} onClick={() => setI(k)} className="group text-left">
              <span className="block h-[3px] overflow-hidden rounded-full bg-white/25">
                <span key={k === i ? `${i}-on` : `${k}-off`} className="block h-full bg-white" style={k === i ? { animation: paused ? "none" : `grow ${MS}ms linear forwards`, width: paused ? "100%" : undefined } : { width: k < i ? "100%" : "0%" }} />
              </span>
              <span className="mt-3 flex items-baseline gap-2 md:gap-3">
                <span className="tnum font-display text-[15px] text-white/60 md:text-[17px]">{x.n}</span>
                <span className={`font-display text-[14px] font-medium leading-tight md:text-[19px] ${k === i ? "text-white" : "hidden text-white/65 group-hover:text-white sm:inline"}`}>{x.title}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
