"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/components/auth";
import { DirIcon, Ico, I } from "@/components/Icons";
import { useItems, useMedia, shortName, isReal, RealPrice } from "@/components/RealCatalog";
import { openCallback } from "@/lib/leadStore";
import { companies } from "@/lib/companies";
import { fmt, type Direction } from "@/lib/data";

function View() {
  const sp = useSearchParams();
  const d = sp.get("d") as Direction | null;
  const code = Number(sp.get("c"));
  const { items } = useItems(isReal(d) ? d : null);
  const { user, addToCart } = useAuth();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [ph, setPh] = useState(0);
  const { get, url } = useMedia();
  if (!isReal(d)) return <main className="mx-auto max-w-[1280px] px-5 py-20 md:px-8">Товар не знайдено.</main>;
  const co = companies.find((c) => c.id === d)!;
  if (!items) return <main className="mx-auto max-w-[1280px] px-5 pt-10 md:px-8"><div className="h-[480px] animate-pulse rounded-[28px] bg-rule-soft" /></main>;
  const it = items.find((x) => x.c === code);
  if (!it) return <main className="mx-auto max-w-[1280px] px-5 py-20 md:px-8"><p className="font-display text-[24px]">Товар не знайдено</p><Link href={`/catalog?d=${d}`} className="mt-4 inline-block text-temper hover:underline">До каталогу</Link></main>;
  const price = user ? it.r : it.sp || it.p;
  const similar = items.filter((x) => x.s === it.s && x.c !== it.c && x.q > 0).slice(0, 4);
  const md = get(it.c);
  const off = it.sp ? Math.round((1 - it.sp / it.p) * 100) : 0;

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
      <nav className="text-[14px] text-graphite">
        <Link href="/" className="hover:text-ink">Головна</Link> / <Link href={`/catalog?d=${d}`} className="hover:text-ink">{co.label}</Link> / {it.s}
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.05fr]">
        <div className="self-start lg:sticky lg:top-36">
          <div className={`relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[28px] ${md ? "bg-white shadow-[inset_0_0_0_1px_var(--color-rule)]" : "bg-[linear-gradient(160deg,#EEF1F6,#E2E7EF)] text-temper/60"}`}>
            {md ? <img src={url(md.i[ph] ?? md.i[0])} alt={shortName(it.n)} className="h-full w-full object-contain p-6" /> : <DirIcon id={d} className="h-28 w-28" />}
            {off > 0 && <span className="absolute left-4 top-4 rounded-md bg-temper px-2.5 py-1 text-[13px] font-semibold text-white">Акція −{off}%</span>}
            {!md && <span className="absolute bottom-4 left-4 right-4 text-center text-[13px] text-mist">Фото товару підключимо з каталогу</span>}
          </div>
          {md && md.i.length > 1 && (
            <div className="mt-3 flex gap-2">
              {md.i.map((src, k) => (
                <button key={src} onClick={() => setPh(k)} aria-label={`Фото ${k + 1}`} aria-pressed={k === ph} className={`h-20 w-20 overflow-hidden rounded-xl bg-white ${k === ph ? "ring-2 ring-temper" : "shadow-[inset_0_0_0_1px_var(--color-rule)]"}`}>
                  <img src={url(src)} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px]">
            <span className="tnum text-graphite">Код товару: {it.c}</span>
            <span className={`flex items-center gap-1.5 font-medium ${it.q ? "text-ok" : "text-warn"}`}><span className={`h-2 w-2 rounded-full ${it.q ? "bg-ok" : "bg-warn"}`} />{it.q ? `Є в наявності · на ${it.w} складах` : "Під замовлення"}</span>
          </div>
          <h1 className="font-display text-[clamp(28px,3.2vw,42px)] font-semibold leading-[1.05] tracking-[-0.03em]">{shortName(it.n)}</h1>
          <p className="mt-3 text-[15px] text-graphite">{it.b}{it.co ? ` · ${it.co}` : ""} · {it.s}</p>

          <div className="mt-6 rounded-[24px] border border-rule bg-card p-6">
            <div className="text-[14px] text-graphite">{user ? "Ваша ціна зі знижкою" : "Ціна"}</div>
            <div className="mt-1"><RealPrice it={it} big /></div>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <label htmlFor="iq" className="text-[14px] text-graphite">Кількість</label>
              <div className="flex items-center rounded-xl border border-rule">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Менше" className="grid h-11 w-10 place-items-center"><Ico d={I.minus} className="h-4 w-4" /></button>
                <input id="iq" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} className="tnum h-11 w-14 border-x border-rule text-center text-[16px]" />
                <button onClick={() => setQty(qty + 1)} aria-label="Більше" className="grid h-11 w-10 place-items-center"><Ico d={I.plus} className="h-4 w-4" /></button>
              </div>
              <span className="tnum ml-auto text-[15px]">Разом: <b className="font-display text-[20px] font-semibold">{fmt(price * qty)} грн</b></span>
              <div className="grid w-full gap-2 sm:grid-cols-2">
                <button onClick={() => { addToCart(); setAdded(true); }} className={`flex h-12 items-center justify-center gap-2 rounded-xl text-[16px] font-semibold text-white ${added ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}><Ico d={added ? "M5 12l5 5 9-10" : I.cart} />{added ? "Додано в кошик" : "В кошик"}</button>
                <button onClick={() => openCallback(`Купити в 1 клік: ${shortName(it.n)} (код ${it.c}), ${qty} шт`)} className="h-12 rounded-xl border-2 border-temper text-[16px] font-semibold text-temper hover:bg-temper-soft">Купити в 1 клік</button>
              </div>
              <div className="flex w-full flex-wrap gap-x-5 gap-y-2 text-[14px]">
                <button onClick={() => openCallback(`Знайшли дешевше: ${shortName(it.n)} (код ${it.c})`)} className="font-medium text-temper hover:underline">Знайшли дешевше? Зробимо ціну</button>
                <a href="#" className="font-medium text-temper hover:underline">Запитати в Telegram</a>
              </div>
            </div>
            {!user && (
              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-leaf-soft px-4 py-3">
                <p className="min-w-[200px] flex-1 text-[14.5px] text-leaf">З реєстрацією: <b className="tnum">{fmt(it.r)} грн</b>. Лише телефон та ім'я.</p>
                <Link href="/register" className="rounded-lg bg-leaf px-4 py-2 text-[14px] font-semibold text-white hover:brightness-110">Отримати знижку</Link>
              </div>
            )}
          </div>

          <section className="mt-6 rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <h2 className="font-display text-[20px] font-semibold">Опис і характеристики</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-graphite">{it.d}</p>
            {md && (
              <dl className="mt-5 divide-y divide-rule-soft rounded-xl border border-rule text-[14px]">
                {md.ch.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-2 gap-3 px-4 py-2.5"><dt className="text-graphite">{k}</dt><dd className="font-medium">{v}</dd></div>
                ))}
              </dl>
            )}
            <dl className="mt-4 grid grid-cols-2 gap-3 text-[14px]">
              <div><dt className="text-mist">Бренд</dt><dd className="font-medium">{it.b}</dd></div>
              <div><dt className="text-mist">Країна</dt><dd className="font-medium">{it.co || "—"}</dd></div>
              <div><dt className="text-mist">Категорія</dt><dd className="font-medium">{it.s}</dd></div>
              <div><dt className="text-mist">Код</dt><dd className="tnum font-medium">{it.c}</dd></div>
            </dl>
          </section>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[[I.truck, "Доставка", "Нова Пошта, САТ, самовивіз зі складу в регіоні."], [I.wallet, "Оплата", "Безготівка з ПДВ і без, на картку, накладений платіж."], [I.shield, "Гарантія", "Офіційна гарантія виробника і сервіс."]].map(([dd, t, x]) => (
              <div key={t} className="rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]">
                <span className="flex items-center gap-2 font-semibold"><Ico d={dd} className="h-5 w-5 text-temper" />{t}</span>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-graphite">{x}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="pt-16">
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em]">Схожі товари: {it.s}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {similar.map((x) => (
              <Link key={x.c} href={`/item?d=${d}&c=${x.c}`} className="rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]">
                <span className="tnum block text-[12px] text-mist">Код {x.c}</span>
                <span className="mt-1 line-clamp-2 block min-h-[42px] text-[15px] font-semibold leading-snug">{shortName(x.n)}</span>
                <span className="mt-3 block"><RealPrice it={x} /></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function Page() {
  return (
    <>
      <Header />
      <Suspense><View /></Suspense>
      <Footer />
    </>
  );
}
