"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth";
import { openCallback } from "@/lib/leadStore";
import { companies } from "@/lib/companies";
import { ph } from "@/lib/photos";

export const BRAND = "3Д БудТорг";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${BRAND}, на головну`}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="8" fill="var(--color-temper)" />
        <path d="M17 7l9 5v10l-9 5-9-5V12z" fill="none" stroke="white" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M8 12l9 5 9-5M17 17v10" fill="none" stroke="var(--color-leaf-soft)" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
      <span className={`font-display text-[19px] font-semibold leading-none tracking-[-0.02em] ${light ? "text-white" : "text-ink"}`}>
        {BRAND}
        <span className={`block text-[11px] font-normal tracking-normal ${light ? "text-white/60" : "text-graphite"}`}>оптово-роздрібний постачальник</span>
      </span>
    </Link>
  );
}

function CatalogMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, []);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-white hover:bg-temper">
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" /></svg>
        Каталог
      </button>
      {open && (
        <div className="absolute left-0 top-[calc(100%+10px)] z-50 grid w-[min(640px,calc(100vw-40px))] grid-cols-2 gap-2 rounded-2xl border border-rule bg-card p-3 shadow-[0_24px_48px_-12px_rgba(21,24,28,.25)] sm:grid-cols-3">
          {companies.map((c) => (
            <Link key={c.id} href={c.href} className="group overflow-hidden rounded-xl hover:bg-paper">
              <span className="relative block aspect-[16/10] overflow-hidden rounded-xl">
                <Image src={ph(c.hero, 400)} alt="" fill sizes="200px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </span>
              <span className="block px-2 py-2 text-[14.5px] font-semibold">{c.name}</span>
            </Link>
          ))}
          <Link href="/catalog" className="col-span-full rounded-xl bg-paper px-3 py-3 text-center text-[14.5px] font-semibold text-temper hover:bg-rule-soft">Весь каталог</Link>
        </div>
      )}
    </div>
  );
}

const nav = [
  { href: "/promo", label: "Акції" },
  { href: "/#clients", label: "Для кого" },
  { href: "/#services", label: "Послуги" },
  { href: "/#how", label: "Доставка й оплата" },
  { href: "/#contact", label: "Контакти" },
];

export function Header() {
  const { user, cart } = useAuth();
  return (
    <>
      <div className="bg-ink text-[13.5px] text-white/75">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-1 px-5 py-2 md:px-8">
          <span>Київ, область і вся Україна</span>
          <span className="hidden sm:inline">Працюємо з ПДВ і без</span>
          <span className="hidden md:inline">Порізка, гнуття, плазма, гідроріз</span>
          <span className="ml-auto">Пн–Пт 8:00–18:00</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-5 gap-y-3 px-5 py-3 md:px-8">
          <Logo />
          <CatalogMenu />
          <nav className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto text-[15px] font-medium text-graphite lg:order-none lg:mx-0 lg:w-auto">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-full px-3 py-2 hover:bg-card hover:text-ink ${n.href === "/promo" ? "text-straw" : ""}`}>{n.label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="mr-2 hidden text-right 2xl:block">
              <a href="tel:+380000000000" className="tnum block font-display text-[17px] font-semibold tracking-[-0.01em]">+38 (0__) ___-__-__</a>
              <button onClick={() => openCallback()} className="text-[13px] text-temper hover:underline">Передзвоніть мені</button>
            </div>
            {user ? (
              <>
                <Link href="/cabinet" className="hidden h-11 items-center rounded-full px-4 text-[15px] font-medium sm:flex">
                  Заявка <span className="tnum ml-1.5 rounded-full bg-temper px-2 text-[12px] leading-5 text-white">{cart}</span>
                </Link>
                <Link href="/cabinet" className="flex h-11 items-center gap-2 rounded-full border border-rule bg-card pl-1.5 pr-4 text-[15px] font-medium">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf-soft text-[13px] font-semibold text-leaf">{user.name.slice(0, 1).toUpperCase()}</span>
                  Кабінет
                </Link>
              </>
            ) : (
              <>
                <Link href="/register?login=1" className="hidden h-11 items-center rounded-full px-4 text-[15px] font-medium text-graphite hover:text-ink sm:flex">Увійти</Link>
                <Link href="/register" className="flex h-11 items-center gap-2 rounded-full bg-leaf px-5 text-[15px] font-semibold text-white hover:brightness-110">−10% за реєстрацію</Link>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
