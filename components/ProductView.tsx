"use client";
import Link from "next/link";
import Image from "next/image";
import { ph } from "@/lib/photos";
import { openCallback } from "@/lib/leadStore";
import { companyOf } from "@/lib/companies";
import { useState } from "react";
import { directions, fmt, products, isTech, withDiscount, type Product } from "@/lib/data";
import { Profile } from "./Profile";
import { Price } from "./Price";
import { ProductCard } from "./ProductCard";
import { useAuth } from "./auth";

export function ProductView({ p }: { p: Product }) {
  const { user, addToCart } = useAuth();
  const [sel, setSel] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const size = p.sizes[sel];
  const dir = directions.find((d) => d.id === p.direction)!;
  const related = products.filter((x) => x.direction === p.direction && x.slug !== p.slug).slice(0, 3);
  const co = companyOf(p.direction);

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-10 md:px-8">
      <nav className="text-[14px] text-graphite">
        <Link href="/" className="hover:text-ink">Головна</Link> / <Link href={co.href} className="hover:text-ink">{dir.short}</Link> / {p.category}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.05fr]">
        <div className="self-start lg:sticky lg:top-28">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-paper">
            <Image src={ph(p.photo, 1100)} alt={p.name} fill priority sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-medium backdrop-blur">{p.category}</span>
          </div>
          <div className={`mt-4 grid items-center gap-5 rounded-[22px] border border-rule bg-card p-4 ${isTech(p.direction) ? "" : "grid-cols-[140px_1fr]"}`}>
            {!isTech(p.direction) && <Profile kind={p.profile} className="w-full text-ink" />}
            <dl className="grid gap-3 text-[14px]">
              <div><dt className="text-graphite">Марки / тип</dt><dd className="mt-0.5 font-medium">{p.grades}</dd></div>
              <div><dt className="text-graphite">{isTech(p.direction) ? "Обраний варіант" : "Обраний розмір"}</dt><dd className="mt-0.5 font-medium">{size.label}, ціна за {p.unit}</dd></div>
            </dl>
          </div>
        </div>

        <div>
          <h1 className="font-display text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.02] tracking-[-0.03em]">{p.name}</h1>
          <p className="mt-3 text-[16px] text-graphite">{p.grades}</p>

          <div className="mt-8 text-[14px] font-medium">{isTech(p.direction) ? "Варіант" : "Розмір"}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {p.sizes.map((s, i) => (
              <button key={s.label} onClick={() => { setSel(i); setAdded(false); }} disabled={s.stock === 0}
                className={`h-11 rounded-xl px-4 text-[15px] ${i === sel ? "bg-ink text-white" : "border border-rule bg-card hover:border-ink"} disabled:cursor-not-allowed disabled:opacity-40`}>
                {s.label}
              </button>
            ))}
          </div>

          <div className="mt-8 rounded-[24px] border border-rule bg-card p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[14px] text-graphite">{user ? "Ваша ціна зі знижкою 10%" : "Ціна"}</div>
                <div className="mt-1"><Price value={size.price} unit={p.unit} size="lg" hint={false} /></div>
                {p.kgm && sel === 0 && <div className="tnum mt-2 text-[14px] text-graphite">≈ {fmt(Math.round((size.price * p.kgm) / 100) / 10)} грн/м, {String(p.kgm).replace(".", ",")} кг/м</div>}
              </div>
              <div className={`text-[14px] ${size.stock ? "text-ok" : "text-graphite"}`}>
                {size.stock ? (user ? `${size.stock} ${p.unit} на складі` : "Є на складі") : "Під замовлення"}
              </div>
            </div>

            {user ? (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-rule pt-6">
                <label htmlFor="qty" className="text-[14px] text-graphite">Кількість, {p.unit}</label>
                <input id="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} className="tnum h-11 w-24 rounded-xl border border-rule px-3 text-[16px]" />
                <span className="tnum ml-auto text-[15px]">Разом: <b className="font-display text-[20px] font-semibold">{fmt(withDiscount(size.price) * qty)} грн</b></span>
                <button onClick={() => { addToCart(); setAdded(true); }} className="h-12 w-full rounded-full bg-temper text-[16px] font-medium text-white hover:bg-temper-deep">
                  {added ? "Додано в заявку" : "Додати в заявку"}
                </button>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-rule pt-6">
                <p className="min-w-[220px] flex-1 text-[15px] text-graphite">Після реєстрації ця позиція коштуватиме <b className="tnum text-leaf">{fmt(withDiscount(size.price))} грн/{p.unit}</b>. Лише телефон та ім'я.</p>
                <Link href="/register" className="flex h-12 items-center gap-2 rounded-full bg-leaf px-6 text-[16px] font-semibold text-white hover:brightness-110">Отримати −10%</Link>
              </div>
            )}
          </div>

          <Link href={co.href} className="mt-6 flex items-center gap-4 rounded-[24px] border border-rule bg-card p-5 hover:border-ink">
            <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-temper-soft font-display text-[13px] font-semibold text-temper">[Лого]</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-graphite">Напрямок</span>
              <span className="block font-display text-[17px] font-semibold leading-snug">{co.direction}</span>
              <span className="block text-[14px] text-graphite">Менеджер напрямку на зв'язку в Telegram</span>
            </span>
            <span className="hidden text-[14px] font-medium sm:block">Усі товари напрямку</span>
          </Link>

          <div className="mt-6 grid gap-3 text-[14.5px] sm:grid-cols-3">
            {(isTech(p.direction) ? ["Доставка по Україні", "Надійне упакування", "Гарантія виробника"] : ["Порізка в розмір від 1 хлиста", "Доставка по Україні", "Сертифікат якості"]).map((t) => (
              <div key={t} className="rounded-2xl bg-card px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--color-rule)]">{t}</div>
            ))}
            <button onClick={() => openCallback(`${p.name}, ${size.label}`)} className="rounded-2xl bg-ink px-4 py-3.5 text-left font-medium text-white sm:col-span-3">Потрібна консультація або інший розмір? Замовте дзвінок</button>
          </div>
        </div>
      </div>

      <section className="pt-24">
        <h2 className="font-display text-[28px] font-semibold tracking-[-0.025em]">Також у розділі «{dir.short}»</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
      </section>
    </main>
  );
}
