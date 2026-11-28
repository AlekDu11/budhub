"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Header";

const items = [
  { href: "/admin", label: "Огляд" },
  { href: "/admin/leads", label: "Заявки і клієнти" },
  { href: "/admin/prices", label: "Прайси постачальників" },
  { href: "/admin/integrations", label: "Месенджери та інтеграції" },
];

export function AdminShell({ title, sub, actions, children }: { title: string; sub?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="flex min-h-screen flex-wrap bg-paper">
      <aside className="w-full border-b border-rule bg-card px-4 py-4 lg:min-h-screen lg:w-[248px] lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
        <div className="flex items-center justify-between lg:block">
          <Logo />
          <div className="text-[13px] text-graphite lg:mt-1.5">Кабінет партнера</div>
        </div>
        <label htmlFor="co-switch" className="mt-6 hidden text-[13px] text-graphite lg:block">Компанія</label>
        <select id="co-switch" className="mt-1.5 hidden h-11 w-full rounded-xl border border-rule bg-paper px-3 text-[14.5px] font-medium lg:block">
          <option>Усі три компанії</option>
          <option>Компанія 1: металопрокат</option>
          <option>Компанія 2: фасади</option>
          <option>Компанія 3: будматеріали</option>
        </select>
        <nav className="mt-4 flex gap-1 overflow-x-auto lg:mt-6 lg:flex-col" aria-label="Адмінка">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className={`whitespace-nowrap rounded-xl px-3.5 py-2.5 text-[15px] ${path === i.href ? "bg-ink font-medium text-white" : "text-graphite hover:bg-paper hover:text-ink"}`}>{i.label}</Link>
          ))}
        </nav>
        <div className="mt-10 hidden rounded-2xl bg-paper p-4 text-[13.5px] leading-relaxed text-graphite lg:block">
          Ви увійшли як <b className="text-ink">власник об'єднання</b> і бачите всі три компанії. Партнер бачить тільки свою.
          <Link href="/" className="mt-3 block font-medium text-temper">Відкрити сайт</Link>
        </div>
      </aside>
      <main className="min-w-0 flex-[999_1_640px] px-5 py-8 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(28px,3vw,38px)] font-semibold tracking-[-0.03em]">{title}</h1>
            {sub && <p className="mt-1 text-[15px] text-graphite">{sub}</p>}
          </div>
          {actions}
        </div>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
