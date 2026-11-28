"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth";
import { openCallback } from "@/lib/leadStore";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="budhub, на головну">
      <svg width="32" height="32" viewBox="0 0 30 30" aria-hidden="true">
        <rect width="30" height="30" rx="7" fill="var(--color-temper)" />
        <path d="M8 8h14v3.2h-5.4v7.6H22V22H8v-3.2h5.4v-7.6H8z" fill="white" />
      </svg>
      <span className={`font-display text-[20px] font-semibold tracking-[-0.02em] ${light ? "text-white" : "text-ink"}`}>budhub</span>
    </Link>
  );
}

const nav = [
  { href: "/catalog?d=metal", label: "Металопрокат" },
  { href: "/catalog?d=facade", label: "Фасад і утеплення" },
  { href: "/catalog?d=build", label: "Покрівля" },
  { href: "/#calc", label: "Калькулятор" },
  { href: "/#about", label: "Про нас" },
  { href: "/#delivery", label: "Доставка й оплата" },
];

export function Header() {
  const { user, cart } = useAuth();
  const path = usePathname();
  return (
    <>
      <div className="bg-ink text-[13.5px] text-white/75">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-1 px-5 py-2 md:px-8">
          <span>Доставка по всій Україні</span>
          <span className="hidden sm:inline">Працюємо з ПДВ і без</span>
          <span className="hidden md:inline">Різка в розмір від 1 хлиста</span>
          <span className="ml-auto">Пн–Пт 8:00–18:00</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3 md:px-8">
          <Logo />
          <nav className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto text-[15px] font-medium text-graphite lg:order-none lg:mx-0 lg:w-auto">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-full px-3 py-2 hover:bg-card hover:text-ink ${path + "?" === n.href.split("?")[0] ? "text-ink" : ""}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="mr-2 hidden text-right xl:block">
              <a href="tel:+380000000000" className="tnum block font-display text-[17px] font-semibold tracking-[-0.01em]">+38 (0__) ___-__-__</a>
              <button onClick={() => openCallback()} className="text-[13px] text-temper hover:underline">Передзвоніть мені</button>
            </div>
            {user ? (
              <>
                <Link href="/cabinet" className="hidden h-11 items-center rounded-full px-4 text-[15px] font-medium sm:flex">
                  Заявка <span className="tnum ml-1.5 rounded-full bg-temper px-2 text-[12px] leading-5 text-white">{cart}</span>
                </Link>
                <Link href="/cabinet" className="flex h-11 items-center gap-2 rounded-full border border-rule bg-card pl-1.5 pr-4 text-[15px] font-medium">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-temper-soft text-[13px] font-semibold text-temper">{user.name.slice(0, 1).toUpperCase()}</span>
                  Кабінет
                </Link>
              </>
            ) : (
              <>
                <Link href="/register?login=1" className="hidden h-11 items-center rounded-full px-4 text-[15px] font-medium text-graphite hover:text-ink sm:flex">Увійти</Link>
                <Link href="/register" className="flex h-11 items-center gap-2 rounded-full bg-temper px-5 text-[15px] font-semibold text-white hover:bg-temper-deep">
                  Ціни зі знижкою −3%
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
