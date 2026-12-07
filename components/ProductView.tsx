"use client";
import Link from "next/link";
import Image from "next/image";
import { ph } from "@/lib/photos";
import { openCallback } from "@/lib/leadStore";
import { companyOf } from "@/lib/companies";
import { useState } from "react";
import { directions, fmt, products, isTech, withDiscount, codeOf, oldPriceOf, type Product } from "@/lib/data";
import { ProductCard, Badges } from "./ProductCard";
import { Ico, I } from "./Icons";
import { Profile } from "./Profile";
import { Price } from "./Price";
import { useAuth } from "./auth";

export function ProductView({ p }: { p: Product }) {
  const { user, addToCart } = useAuth();
  const [sel, setSel] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const size = p.sizes[sel];
  const dir = directions.find((d) => d.id === p.direction)!;
  const related = products.filter((x) => x.direction === p.direction && x.slug !== p.slug).slice(0, 4);
  const cross = products.filter((x) => x.direction !== p.direction).filter((_, i) => i % 4 === products.findIndex((x) => x.slug === p.slug) % 4).slice(0, 4);
  const old = oldPriceOf(p, size.price);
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
            <Badges p={p} className="absolute left-4 top-4 [&>span]:text-[13px]" />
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
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px]"><span className="tnum text-graphite">Код товару: {codeOf(p)}</span><span className={`flex items-center gap-1.5 font-medium ${size.stock ? "text-ok" : "text-warn"}`}><span className={`h-2 w-2 rounded-full ${size.stock ? "bg-ok" : "bg-warn"}`} />{size.stock ? "Є в наявності" : "Під замовлення"}</span></div>
          <h1 className="font-display text-[clamp(30px,3.4vw,44px)] font-semibold leading-[1.02] tracking-[-0.03em]">{p.name}</h1>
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

            {!user && old > 0 && <div className="tnum mt-1 text-[14px] text-mist line-through">{fmt(old)} грн/{p.unit}</div>}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <label htmlFor="qty" className="text-[14px] text-graphite">Кількість, {p.unit}</label>
              <div className="flex items-center rounded-xl border border-rule">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Менше" className="grid h-11 w-10 place-items-center"><Ico d={I.minus} className="h-4 w-4" /></button>
                <input id="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} className="tnum h-11 w-14 border-x border-rule text-center text-[16px]" />
                <button onClick={() => setQty(qty + 1)} aria-label="Більше" className="grid h-11 w-10 place-items-center"><Ico d={I.plus} className="h-4 w-4" /></button>
              </div>
              <span className="tnum ml-auto text-[15px]">Разом: <b className="font-display text-[20px] font-semibold">{fmt((user ? withDiscount(size.price) : size.price) * qty)} грн</b></span>
              <div className="grid w-full gap-2 sm:grid-cols-2">
                <button onClick={() => { addToCart(); setAdded(true); }} className={`flex h-12 items-center justify-center gap-2 rounded-xl text-[16px] font-semibold text-white ${added ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}>
                  <Ico d={added ? "M5 12l5 5 9-10" : I.cart} />{added ? "Додано в кошик" : "В кошик"}
                </button>
                <button onClick={() => openCallback(`Купити в 1 клік: ${p.name}, ${size.label}, ${qty} ${p.unit}`)} className="h-12 rounded-xl border-2 border-temper text-[16px] font-semibold text-temper hover:bg-temper-soft">Купити в 1 клік</button>
              </div>
              <div className="flex w-full flex-wrap gap-x-5 gap-y-2 text-[14px]">
                <button onClick={() => openCallback(`Знайшли дешевше: ${p.name}`)} className="font-medium text-temper hover:underline">Знайшли дешевше? Зробимо ціну</button>
                <a href="#" className="font-medium text-temper hover:underline">Запитати в Telegram</a>
              </div>
            </div>
            {!user && (
              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-leaf-soft px-4 py-3">
                <p className="min-w-[200px] flex-1 text-[14.5px] text-leaf">З реєстрацією: <b className="tnum">{fmt(withDiscount(size.price))} грн/{p.unit}</b>. Лише телефон та ім'я.</p>
                <Link href="/register" className="rounded-lg bg-leaf px-4 py-2 text-[14px] font-semibold text-white hover:brightness-110">Отримати −10%</Link>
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

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              [I.truck, "Доставка", "Нова Пошта, САТ, по Києву — власним транспортом. Самовивіз зі складу постачальника."],
              [I.wallet, "Оплата", "Безготівка з ПДВ і без, на картку, накладений платіж."],
              [I.shield, isTech(p.direction) ? "Гарантія" : "Якість", isTech(p.direction) ? "Офіційна гарантія виробника, сервіс." : "Сертифікат якості, порізка в розмір від 1 хлиста."],
            ].map(([d, t, x]) => (
              <div key={t} className="rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]">
                <span className="flex items-center gap-2 font-semibold"><Ico d={d} className="h-5 w-5 text-temper" />{t}</span>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-graphite">{x}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="pt-16">
        <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em]">З цим товаром купують</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{cross.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
      </section>

      <section className="pt-16">
        <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em]">Також у розділі «{dir.short}»</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
      </section>
    </main>
  );
}
