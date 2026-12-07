"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./auth";
import { openCallback } from "@/lib/leadStore";
import { companies } from "@/lib/companies";
import { subcats } from "@/lib/data";
import { ph } from "@/lib/photos";
import { DirIcon, Ico, I } from "./Icons";

export const BRAND = "3Д БудТорг";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex flex-none items-center gap-2.5" aria-label={`${BRAND}, на головну`}>
      <svg width="36" height="36" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="9" fill="var(--color-temper)" />
        <path d="M17 7l9 5v10l-9 5-9-5V12z" fill="none" stroke="white" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M8 12l9 5 9-5M17 17v10" fill="none" stroke="var(--color-leaf-soft)" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
      <span className={`font-display text-[19px] font-semibold leading-none tracking-[-0.02em] ${light ? "text-white" : "text-ink"}`}>
        {BRAND}
        <span className={`mt-0.5 hidden text-[11px] font-normal tracking-normal sm:block ${light ? "text-white/55" : "text-graphite"}`}>оптово-роздрібний постачальник</span>
      </span>
    </Link>
  );
}

/** Full-screen catalog: directions with icons, "+" expands subcategories (like budpostach). */
function MegaMenu({ onClose }: { onClose: () => void }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const c = companies[active];
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-card" role="dialog" aria-modal="true" aria-label="Каталог товарів">
      <div className="flex items-center justify-between border-b border-rule px-5 py-4 md:px-8">
        <span className="flex items-center gap-3 font-display text-[22px] font-semibold tracking-[-0.02em] text-temper"><Ico d={I.grid} className="h-6 w-6" /> Каталог товарів</span>
        <button onClick={onClose} aria-label="Закрити каталог" className="grid h-11 w-11 place-items-center rounded-full bg-paper hover:bg-rule-soft"><Ico d={I.close} /></button>
      </div>
      <div className="mx-auto grid w-full max-w-[1280px] flex-1 overflow-y-auto lg:grid-cols-[340px_1fr] lg:overflow-hidden">
        <nav className="border-rule bg-paper py-3 lg:overflow-y-auto lg:border-r">
          {companies.map((x, i) => (
            <div key={x.id}>
              <div className={`flex items-center ${i === active ? "lg:bg-card" : ""}`}>
                <Link href={x.href} onClick={onClose} onMouseEnter={() => setActive(i)} className={`flex flex-1 items-center gap-4 px-5 py-3.5 text-[16px] font-semibold md:px-8 ${i === active ? "lg:text-temper" : ""}`}>
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${i === active ? "bg-temper text-white" : "bg-card text-ink"}`}><DirIcon id={x.id} /></span>
                  {x.name}
                </Link>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-label={`Підкатегорії: ${x.name}`} className="mr-3 grid h-10 w-10 place-items-center rounded-full hover:bg-rule-soft lg:hidden">
                  <Ico d={open === i ? I.minus : I.plus} />
                </button>
                <span className="mr-6 hidden text-mist lg:block"><Ico d={I.chev} className="h-4 w-4" /></span>
              </div>
              {open === i && (
                <ul className="grid grid-cols-2 gap-x-4 px-5 pb-4 pl-[76px] text-[15px] lg:hidden">
                  {subcats[x.id].map((s) => <li key={s}><Link href={`/catalog?d=${x.id}`} onClick={onClose} className="block py-1.5 text-graphite hover:text-temper">{s}</Link></li>)}
                </ul>
              )}
            </div>
          ))}
          <div className="mt-3 flex flex-wrap gap-2 border-t border-rule px-5 pt-4 md:px-8">
            {[["/promo", "Акції", "promo"], ["/catalog?f=new", "Новинки", "new"], ["/#services", "Послуги", "service"]].map(([h, t, ic]) => (
              <Link key={t} href={h} onClick={onClose} className="flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-[15px] font-semibold shadow-[inset_0_0_0_1px_var(--color-rule)] hover:text-temper">
                <DirIcon id={ic as "promo"} className="h-4 w-4" /> {t}
              </Link>
            ))}
          </div>
        </nav>
        <div className="hidden gap-8 p-8 lg:grid lg:grid-cols-[1fr_320px] lg:overflow-y-auto">
          <div>
            <Link href={c.href} onClick={onClose} className="font-display text-[28px] font-semibold tracking-[-0.025em] hover:text-temper">{c.name}</Link>
            <ul className="mt-6 grid grid-cols-2 gap-x-8 gap-y-1 text-[16px] xl:grid-cols-3">
              {subcats[c.id].map((s) => <li key={s}><Link href={`/catalog?d=${c.id}`} onClick={onClose} className="block rounded-lg py-2 text-graphite hover:text-temper">{s}</Link></li>)}
            </ul>
          </div>
          <Link href={c.href} onClick={onClose} className="group relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[24px] p-6 text-white">
            <Image src={ph(c.hero, 700)} alt="" fill sizes="320px" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_30%,rgba(14,17,22,.9))]" />
            <span className="w-fit rounded-full bg-leaf px-3 py-1 text-[13px] font-semibold">−10% після реєстрації</span>
            <span className="mt-3 font-display text-[22px] font-semibold leading-tight">{c.tagline.split(".")[0]}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

const quick = [
  { href: "/promo", label: "Акції", tone: "text-[#7CE0A5]" },
  { href: "/catalog?f=new", label: "Новинки", tone: "" },
  { href: "/#services", label: "Послуги", tone: "" },
  { href: "/#delivery", label: "Доставка й оплата", tone: "xl:hidden" },
  { href: "/#contact", label: "Контакти", tone: "xl:hidden" },
];

export function Header() {
  const { user, cart } = useAuth();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const path = usePathname();
  useEffect(() => setMenu(false), [path]);
  return (
    <>
      {/* promo strip */}
      <div className="bg-leaf text-white">
        <div className="mx-auto flex max-w-[1280px] items-center gap-6 overflow-x-auto whitespace-nowrap px-5 py-2 text-[13.5px] [scrollbar-width:none] font-medium md:px-8">
          <Link href="/register" className="flex items-center gap-2 hover:underline"><span className="rounded bg-white px-1.5 font-semibold text-leaf">−10%</span> на все після реєстрації</Link>
          <Link href="/promo" className="hover:underline">Акції тижня до −24%</Link>
          <span className="hidden md:inline">Ціни оновлюються щодня</span>
          <span className="hidden lg:inline">Доставка по Києву й Україні</span>
          <span className="ml-auto hidden sm:inline">Пн–Пт 8:00–18:00</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-ink text-white shadow-[0_1px_0_rgba(255,255,255,.06)]">
        <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-5 py-3 md:gap-6 md:px-8">
          <Logo light />
          <form onSubmit={(e) => { e.preventDefault(); router.push(`/catalog?q=${encodeURIComponent(q)}`); }} className="hidden flex-1 md:flex" role="search">
            <label htmlFor="hq" className="sr-only">Пошук товарів</label>
            <div className="flex h-12 flex-1 items-center rounded-l-2xl bg-white pl-4 text-ink">
              <Ico d={I.search} className="h-5 w-5 text-mist" />
              <input id="hq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Труба профільна 40×40, мотоблок, профнастил…" className="h-full flex-1 bg-transparent px-3 text-[15px] outline-none placeholder:text-mist" />
            </div>
            <button className="h-12 rounded-r-2xl bg-temper px-6 text-[15px] font-semibold hover:bg-temper-deep">Знайти</button>
          </form>
          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            <div className="mr-2 hidden text-right xl:block">
              <a href="tel:+380000000000" className="tnum block font-display text-[17px] font-semibold">+38 (0__) ___-__-__</a>
              <button onClick={() => openCallback()} className="text-[13px] text-[#9DB4FF] hover:underline">Зворотний дзвінок</button>
            </div>
            <a href="#" aria-label="Написати в Telegram" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10"><Ico d={I.tg} /></a>
            <Link href={user ? "/cabinet" : "/register?login=1"} aria-label={user ? "Кабінет" : "Увійти"} className="flex h-11 items-center gap-2 rounded-full px-2.5 hover:bg-white/10">
              <Ico d={I.user} /><span className="hidden text-[14px] font-medium lg:inline">{user ? user.name.split(" ")[0] : "Увійти"}</span>
            </Link>
            <Link href="/cabinet" aria-label={`Кошик, товарів: ${cart}`} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-white/10">
              <Ico d={I.cart} />
              <span className="tnum absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-leaf px-1 text-[11px] font-semibold">{cart}</span>
            </Link>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); router.push(`/catalog?q=${encodeURIComponent(q)}`); }} className="flex px-5 pb-3 md:hidden" role="search">
          <label htmlFor="hqm" className="sr-only">Пошук товарів</label>
          <input id="hqm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук товарів" className="h-11 min-w-0 flex-1 rounded-l-xl bg-white px-4 text-[15px] text-ink outline-none placeholder:text-mist" />
          <button aria-label="Знайти" className="grid h-11 w-12 place-items-center rounded-r-xl bg-temper"><Ico d={I.search} /></button>
        </form>
        <div className="border-t border-white/[.07] bg-[#161B22]">
          <div className="mx-auto flex max-w-[1280px] items-center gap-2 px-5 py-2 md:px-8">
            <button onClick={() => setMenu(true)} className="flex h-10 flex-none items-center gap-2 rounded-xl bg-temper px-4 text-[15px] font-semibold hover:bg-temper-deep">
              <Ico d={I.menu} /> Каталог товарів
            </button>
            <nav className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto text-[14.5px] text-white/80 [scrollbar-width:none]">
              {companies.map((c) => (
                <Link key={c.id} href={c.href} className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 hover:bg-white/10 hover:text-white xl:flex">
                  <DirIcon id={c.id} className="h-[18px] w-[18px]" />{c.label}
                </Link>
              ))}
              <span className="mx-1 hidden h-5 w-px bg-white/15 xl:block" />
              {quick.map((n) => (
                <Link key={n.label} href={n.href} className={`whitespace-nowrap rounded-lg px-3 py-2 font-medium hover:bg-white/10 hover:text-white ${n.tone}`}>{n.label}</Link>
              ))}
            </nav>
            {!user && <Link href="/register" className="hidden flex-none rounded-xl bg-leaf px-4 py-2.5 text-[14px] font-semibold hover:brightness-110 sm:block">−10% за реєстрацію</Link>}
          </div>
        </div>
      </header>
      {menu && <MegaMenu onClose={() => setMenu(false)} />}
    </>
  );
}
