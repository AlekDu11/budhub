"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="BUDHUB, на головну">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect width="30" height="30" rx="7" fill="var(--color-temper)" />
        <path d="M8 8h14v3.2h-5.4v7.6H22V22H8v-3.2h5.4v-7.6H8z" fill="white" />
      </svg>
      <span className={`font-display text-[19px] font-semibold tracking-[-0.02em] ${light ? "text-white" : "text-ink"}`}>budhub</span>
    </Link>
  );
}

const nav = [
  { href: "/catalog", label: "Каталог" },
  { href: "/catalog?d=metal", label: "Металопрокат" },
  { href: "/catalog?d=facade", label: "Фасад і утеплення" },
  { href: "/catalog?d=build", label: "Покрівля" },
  { href: "/#services", label: "Послуги" },
];

export function Header() {
  const { user, cart } = useAuth();
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3.5 md:px-8">
        <Logo />
        <nav className="order-3 flex w-full gap-6 overflow-x-auto text-[15px] font-medium text-graphite md:order-none md:w-auto">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`whitespace-nowrap py-1 hover:text-ink ${path === n.href ? "text-ink" : ""}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2.5">
          {user ? (
            <>
              <Link href="/cabinet" className="hidden h-10 items-center rounded-full px-4 text-[15px] font-medium text-graphite hover:text-ink sm:flex">
                Кошик <span className="tnum ml-1.5 rounded-full bg-ink px-2 text-[12px] leading-5 text-white">{cart}</span>
              </Link>
              <Link href="/cabinet" className="flex h-10 items-center gap-2 rounded-full border border-rule bg-card pl-1.5 pr-4 text-[15px] font-medium">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-temper-soft text-[12px] font-semibold text-temper">{user.name.slice(0, 1).toUpperCase()}</span>
                Кабінет
              </Link>
            </>
          ) : (
            <>
              <Link href="/register?login=1" className="flex h-10 items-center rounded-full px-4 text-[15px] font-medium text-graphite hover:text-ink">Увійти</Link>
              <Link href="/register" className="flex h-10 items-center rounded-full bg-ink px-5 text-[15px] font-medium text-white hover:bg-temper">Відкрити ціни</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
