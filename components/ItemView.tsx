"use client";
import { Reviews, Stars, reviewsLabel, type ReviewData } from "./Reviews";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth";
import { DirIcon, Ico, I } from "@/components/Icons";
import { useItems, useMedia, shortName, Card, lineOf, type Item } from "@/components/RealCatalog";
import { openCallback } from "@/lib/leadStore";
import { fmt } from "@/lib/data";
import { techCat, techHref, type TechId } from "@/lib/tech";
import { unitPrice, OPT_QTY } from "@/lib/pricing";
import { withPrices, type describe } from "@/lib/seo";

export type Seo = ReturnType<typeof describe>;

const Side = ({ d, t, children }: { d: string; t: string; children: React.ReactNode }) => (
  <div className="border-b border-rule-soft py-4 first:pt-0 last:border-0 last:pb-0">
    <div className="flex items-center gap-2.5 text-[15px] font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-temper-soft text-temper"><Ico d={d} className="h-[18px] w-[18px]" /></span>{t}</div>
    <div className="mt-2 pl-[42px] text-[13.5px] leading-relaxed text-graphite">{children}</div>
  </div>
);


export function ItemView({ d, it: it0, md0, seo, reviews }: { d: TechId; it: Item; md0?: { i: string[]; ch?: [string, string][] }; seo: Seo; reviews?: ReviewData }) {
  const { items } = useItems(d);
  /** Live price and stock: the category file is refreshed on every price import. */
  const it = items?.find((x) => x.c === it0.c) ?? it0;
  const { user, addToCart, favs, toggleFav } = useAuth();
  const { get, url } = useMedia();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [ph, setPh] = useState(0);
  const [pop, setPop] = useState(false);
  const cat = techCat(d);
  const md = md0 ?? get(it.c);
  const chars: [string, string][] = md?.ch ?? [["Бренд", it.b], ["Країна", it.co || "—"], ["Категорія", it.s]] ;
  const base = it.sp || it.p;
  const price = unitPrice(base, it.r, qty, !!user);
  const withPhoto = (x: Item) => (get(x.c) ? 1 : 0);
  const similar = (items ?? []).filter((x) => x.s === it.s && x.c !== it.c && x.q > 0).sort((a, b) => withPhoto(b) - withPhoto(a)).slice(0, 4);
  const cross = (items ?? []).filter((x) => x.s !== it.s && x.q > 0).sort((a, b) => withPhoto(b) - withPhoto(a) || b.w - a.w).slice(0, 4);
  const off = it.sp ? Math.round((1 - it.sp / it.p) * 100) : 0;
  const name = seo.name || shortName(it.n);
  const dd = (n: number) => { const x = new Date(); x.setDate(x.getDate() + n); if (x.getDay() === 0) x.setDate(x.getDate() + 1); return x.toLocaleDateString("uk-UA", { day: "numeric", month: "long" }); };
  const delivery = it.q > 0 ? `${dd(1)} – ${dd(3)}` : "після підтвердження менеджером";
  const key = `${d}:${it.c}`;
  const fav = favs.includes(key);

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-[14px] text-graphite">
        <Link href="/" className="hover:text-ink">Головна</Link><span>/</span>
        <Link href={techHref(d)} className="hover:text-ink">{cat.name}</Link><span>/</span>
        <Link href={techHref(d, it.s)} className="hover:text-ink">{it.s}</Link>
      </nav>
      <h1 className="mt-4 font-display text-[clamp(26px,2.8vw,36px)] font-semibold leading-tight tracking-[-0.025em]">{name}</h1>
      {!!reviews?.count && <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-[14.5px] hover:text-temper"><Stars value={reviews.avg} size={16} /><b className="tnum">{reviews.avg.toFixed(1)}</b><span className="text-graphite">{reviewsLabel(reviews.count)}</span></a>}
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] text-graphite">
        <span>{it.b}{it.co ? ` · ${it.co}` : ""}</span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr] xl:grid-cols-[1.2fr_1fr_320px]">
        <div className="flex gap-3 self-start">
          {md && md.i.length > 1 && (
            <div className="hidden flex-col gap-2 sm:flex">
              {md.i.map((src, k) => (
                <button key={src} onClick={() => setPh(k)} aria-label={`Фото ${k + 1}`} aria-pressed={k === ph} className={`h-[72px] w-[72px] overflow-hidden rounded-xl bg-white ${k === ph ? "ring-2 ring-temper" : "shadow-[inset_0_0_0_1px_var(--color-rule)]"}`}>
                  <img src={url(src)} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
          <div className={`relative grid aspect-square flex-1 place-items-center overflow-hidden rounded-[24px] ${md ? "bg-white shadow-[inset_0_0_0_1px_var(--color-rule)]" : "bg-[linear-gradient(160deg,#EEF1F6,#E2E7EF)] text-temper/60"}`}>
            {md ? <img src={url(md.i[ph] ?? md.i[0])} alt={name} className="h-full w-full object-contain p-6" /> : <DirIcon id={d} className="h-28 w-28" />}
            <span className="absolute left-4 top-4 flex flex-col items-start gap-1">
              {off > 0 && <span className="rounded-md bg-temper px-2.5 py-1 text-[13px] font-semibold text-white">Акція −{off}%</span>}
              {it.w > 25 && <span className="rounded-md bg-ink px-2.5 py-1 text-[13px] font-semibold text-white">Топ продажів</span>}
            </span>
            {!md && <span className="absolute bottom-4 left-4 right-4 text-center text-[13px] text-mist">Фото підключимо з каталогу</span>}
          </div>
        </div>

        <div className="self-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`flex items-center gap-1.5 text-[14.5px] font-semibold ${it.q ? "text-ok" : "text-warn"}`}><span className={`h-2 w-2 rounded-full ${it.q ? "bg-ok" : "bg-warn"}`} />{it.q ? "Є в наявності" : "Під замовлення"}</span>
            {it.q > 0 && it.q <= 10 && <span className="flex items-center gap-1.5 rounded-md bg-[#FFF1E6] px-2 py-0.5 text-[12.5px] font-semibold text-[#B4530A]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E8590C]" />Залишилось {it.q} шт — встигніть купити</span>}
            {it.w >= 40 && <span className="rounded-md bg-ink px-2 py-0.5 text-[12.5px] font-semibold text-white">Популярний вибір</span>}
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            {!it.p ? <span className="block"><span className="block font-display text-[28px] font-semibold leading-none tracking-[-0.02em]">Ціна за запитом</span><span className="mt-1.5 block text-[13.5px] text-graphite">Менеджер назве ціну й термін поставки</span></span> : <span className="block">
              {price < it.p ? <span className="tnum block text-[13px] text-mist line-through">{fmt(it.p)} грн</span> : <span className="block h-[19px]" />}
              <span className={`tnum block font-display text-[34px] font-semibold leading-none tracking-[-0.02em] ${price < it.p ? "text-leaf" : ""}`}>{fmt(price)} <span className="text-[14px] font-normal text-graphite">грн</span></span>
              <Link href="/register?b2b=1" className="mt-1.5 block text-[13px] text-graphite hover:text-temper">Підприємцям — <span className="font-semibold text-temper underline underline-offset-2">індивідуальні оптові ціни</span></Link>
            </span>}
            <div className="flex gap-1">
              <button onClick={() => toggleFav(key)} aria-pressed={fav} className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-medium ${fav ? "bg-temper-soft text-temper" : "text-graphite hover:bg-paper"}`}><svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={I.heart} /></svg>В обране</button>
            </div>
          </div>

          {!it.p ? (
            <button onClick={() => openCallback(`Уточнити ціну: ${name} (арт. ${it.c}), ${qty} шт`)} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-temper px-5 text-[16px] font-semibold text-white hover:bg-temper-deep">Уточнити ціну</button>
          ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            <div className="flex items-center rounded-xl border border-rule bg-card">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Менше" className="grid h-12 w-10 place-items-center"><Ico d={I.minus} className="h-4 w-4" /></button>
              <label htmlFor="iq" className="sr-only">Кількість</label>
              <input id="iq" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} className="tnum h-12 w-12 border-x border-rule text-center text-[16px]" />
              <button onClick={() => setQty(qty + 1)} aria-label="Більше" className="grid h-12 w-10 place-items-center"><Ico d={I.plus} className="h-4 w-4" /></button>
            </div>
            <button onClick={() => { addToCart(lineOf(it, d, md ? url(md.i[0]) : undefined, qty)); setAdded(true); setPop(true); }} className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-[16px] font-semibold text-white ${added ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}><Ico d={added ? "M5 12l5 5 9-10" : I.cart} />{added ? "Додано" : "В кошик"}</button>
            <button onClick={() => openCallback(`Купити в 1 клік: ${name} (арт. ${it.c}), ${qty} шт`)} className="h-12 w-full rounded-xl border-2 border-temper text-[15.5px] font-semibold text-temper hover:bg-temper-soft">Купити в 1 клік</button>
          </div>
          )}
          {qty > 1 && it.p > 0 && <p className="tnum mt-2 text-[14px] text-graphite">Разом: <b className="text-ink">{fmt(price * qty)} грн</b></p>}

          <ul className="mt-4 space-y-2 rounded-[18px] bg-card p-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <li className="flex items-start gap-2.5"><Ico d={I.truck} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Доставка Новою Поштою орієнтовно <b>{delivery}</b>{it.w > 1 ? `, відправка з найближчого з ${it.w} складів` : ""}</span></li>
            {!it.p ? null : price < 3000 ? <li className="flex items-start gap-2.5"><Ico d={I.truck} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Додайте товарів ще на <b className="tnum">{fmt(3000 - price * qty > 0 ? 3000 - price * qty : 0)} грн</b> — і самовивіз буде безкоштовним</span></li> : <li className="flex items-start gap-2.5"><Ico d={I.truck} className="mt-0.5 h-[18px] w-[18px] flex-none text-ok" /><span>Безкоштовний самовивіз зі складу</span></li>}
            {price >= 1500 && <li className="flex items-start gap-2.5"><Ico d={I.wallet} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Частинами від <b className="tnum">{fmt(Math.ceil(price / 10))} грн/міс</b> на 10 платежів</span></li>}
            <li className="flex items-start gap-2.5"><Ico d={I.shield} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Офіційна гарантія · обмін і повернення 14 днів</span></li>
          </ul>

          <button onClick={() => openCallback(`Оплата частинами: ${name} (арт. ${it.c})`)} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-card text-[14px] font-semibold shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]"><Ico d={I.wallet} className="h-[18px] w-[18px] text-temper" />Оплата частинами</button>

          <div className="mt-4 rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <div className="flex items-center gap-2 text-[15px] font-semibold"><Ico d={I.wallet} className="h-[18px] w-[18px] text-temper" />Купуй більше — плати менше</div>
            <ul className="mt-3 space-y-2 text-[14px] text-graphite">
              {["Від 3 штук — знижка на кожну одиницю", `Опт від ${OPT_QTY} штук — персональна ціна`, "Повторне замовлення — індивідуальна знижка постійним клієнтам"].map((t) => (
                <li key={t} className="flex items-start gap-2.5"><Ico d="M5 12l5 5 9-10" className="mt-0.5 h-4 w-4 flex-none text-leaf" />{t}</li>
              ))}
            </ul>
            <button onClick={() => openCallback(`Знижка за кількість: ${name} (арт. ${it.c}), ${qty} шт`)} className="mt-3 h-11 w-full rounded-xl border-2 border-ink text-[14.5px] font-semibold hover:bg-paper">Дізнатися ціну за кількість</button>
            {!user && (
              <div className="mt-3 rounded-xl bg-ink p-4 text-white">
                <p className="text-[15px] font-semibold">Ви підприємець або купуєте оптом?</p>
                <p className="mt-1 text-[13.5px] text-white/80">Зареєструйтесь — менеджер запропонує індивідуальні оптові ціни на весь каталог.</p>
                <ul className="mt-2 grid gap-1 text-[13.5px] text-white/80 sm:grid-cols-2">
                  <li>✓ Індивідуальні оптові ціни</li><li>✓ Рахунки з ПДВ</li><li>✓ Особистий кабінет і статуси</li><li>✓ Знижки постійним клієнтам</li>
                </ul>
                <Link href="/register?b2b=1" className="mt-3 flex h-11 items-center justify-center rounded-xl bg-leaf text-[15px] font-semibold text-white hover:brightness-110">Отримати оптові ціни</Link>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-[20px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <div className="text-[15px] font-semibold">Короткі характеристики</div>
            <dl className="mt-3 space-y-2 text-[14px]">
              {chars.slice(0, 5).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-graphite">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
            </dl>
            <a href="#chars" className="mt-3 inline-block text-[14px] font-semibold text-temper hover:underline">Усі характеристики</a>
          </div>
        </div>

        <aside className="self-start rounded-[22px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] lg:col-span-2 xl:col-span-1">
          <Side d={I.truck} t="Самовивіз по Україні">Безкоштовно при замовленні від 3 000 грн. {it.w ? <>Товар є на <b className="text-ink">{it.w}</b> складах у різних містах.</> : null} Місце отримання узгоджує менеджер.</Side>
          <Side d={I.truck} t="Доставка по Україні">На відділення «Нова Пошта» або САТ за тарифами перевізника. По Києву — власним транспортом.</Side>
          <Side d={I.wallet} t="Оплата">Готівкою, безготівково з ПДВ, накладений платіж, термінал при самовивозі.</Side>
          <Side d={I.wallet} t="Оплата онлайн"><span className="flex flex-wrap gap-1.5">{["Visa", "Mastercard", "Apple Pay", "Google Pay"].map((x) => <span key={x} className="rounded-md bg-paper px-2 py-0.5 text-[12px] font-semibold text-ink">{x}</span>)}</span></Side>
          <Side d={I.wallet} t="Оплата частинами">Від ПриватБанку та monobank, для бізнесу — розстрочка за договором.</Side>
          <Side d={I.shield} t="Гарантія">Офіційна гарантія виробника і сервісні центри по Україні.</Side>
        </aside>
      </div>

      <div id="about" className="mt-10 grid scroll-mt-36 gap-6 md:mt-12 lg:grid-cols-[1.6fr_1fr]">
        <section className="min-w-0">
          <nav className="flex gap-1 overflow-x-auto border-b border-rule [scrollbar-width:none]" aria-label="Розділи товару">
            {[["#about", "Опис"], ["#chars", "Характеристики"], ["#reviews", `Відгуки${reviews?.count ? ` (${reviews.count})` : ""}`], ["#faq", "Питання"]].map(([h, t]) => <a key={h} href={h} className="-mb-px flex-none whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-[15px] md:px-4 font-semibold text-graphite first:border-temper first:text-temper hover:text-ink">{t}</a>)}
          </nav>
          <div className="max-w-[72ch] pt-6 text-[15.5px] leading-relaxed text-graphite">
            <h2 className="font-display text-[22px] font-semibold text-ink">{name}: опис</h2>
            {seo.extra ? <p className="mt-3 whitespace-pre-line">{seo.extra}</p> : <p className="mt-3">{seo.lead}</p>}
            <h3 className="mt-6 text-[17px] font-semibold text-ink">Чому вигідно купити тут</h3>
            <ul className="mt-2 space-y-1.5">{seo.why.map((x) => <li key={x} className="flex gap-2.5"><Ico d="M5 12l5 5 9-10" className="mt-1 h-4 w-4 flex-none text-leaf" />{withPrices(x, it.sp || it.p, it.r)}</li>)}</ul>
          </div>
          <h2 id="chars" className="mt-10 scroll-mt-36 font-display text-[22px] font-semibold">Характеристики</h2>
          <dl className="mt-4 divide-y divide-rule-soft rounded-2xl bg-card text-[14.5px] shadow-[inset_0_0_0_1px_var(--color-rule)]">
            {([...chars, ["Бренд", it.b], ["Категорія", it.s], ...(it.co ? [["Країна-виробник", it.co]] : [])] as [string, string][]).filter((x, i, a) => x[1] && a.findIndex((y) => y[0] === x[0]) === i).map(([k, v]) => (
              <div key={k} className="grid grid-cols-2 gap-4 px-5 py-3"><dt className="text-graphite">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-10"><Reviews d={d} c={it.c} initial={reviews ?? { list: [], avg: 0, count: 0 }} /></div>
          <h2 id="faq" className="mt-10 scroll-mt-36 font-display text-[22px] font-semibold">Питання і відповіді</h2>
          <div className="mt-4 divide-y divide-rule-soft rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
            {seo.faq.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15.5px] font-semibold">{q}<Ico d="M6 9l6 6 6-6" className="h-4 w-4 flex-none transition-transform group-open:rotate-180" /></summary>
                <p className="mt-2 text-[14.5px] leading-relaxed text-graphite">{withPrices(a, it.sp || it.p, it.r)}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {cross.length > 0 && (
        <section className="pt-14">
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em]">З цим товаром купують</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{cross.map((x) => <Card key={x.c} it={x} d={d} />)}</div>
        </section>
      )}
      {pop && (
        <div className="fixed inset-0 z-[65] grid place-items-center bg-ink/50 p-4" onClick={() => setPop(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="added-t" className="max-h-[90vh] w-full max-w-[720px] overflow-y-auto rounded-[24px] bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 id="added-t" className="flex items-center gap-2 font-display text-[22px] font-semibold"><span className="grid h-8 w-8 place-items-center rounded-full bg-leaf text-white"><Ico d="M5 12l5 5 9-10" className="h-4 w-4" /></span>Товар додано в кошик</h2>
              <button onClick={() => setPop(false)} aria-label="Закрити" className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper"><Ico d={I.close} /></button>
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-paper p-3">
              {md ? <img src={url(md.i[0])} alt="" className="h-16 w-16 rounded-xl bg-white object-contain p-1" /> : <DirIcon id={d} className="h-10 w-10 text-temper/60" />}
              <span className="flex-1 text-[15px] font-semibold leading-snug">{name}</span>
              <span className="tnum text-[16px] font-semibold">{qty} × {fmt(price)} грн</span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button onClick={() => setPop(false)} className="h-12 rounded-xl border-2 border-temper text-[15px] font-semibold text-temper hover:bg-temper-soft">Продовжити покупки</button>
              <Link href="/cart" className="grid h-12 place-items-center rounded-xl bg-temper text-[15px] font-semibold text-white hover:bg-temper-deep">Оформити замовлення</Link>
            </div>
            {cross.length > 0 && (
              <>
                <h3 className="mt-6 text-[16px] font-semibold">Часто купують разом</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">{cross.map((x) => <Card key={x.c} it={x} d={d} />)}</div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-[62px] z-40 border-t border-rule bg-card/95 px-4 py-2.5 backdrop-blur md:bottom-0 lg:hidden">
        <div className="flex items-center gap-3">
          <span className="tnum flex-1 font-display text-[22px] font-semibold">{it.p ? `${fmt(price)} грн` : <span className="text-[17px] text-graphite">Ціна за запитом</span>}</span>
          {it.p ? <button onClick={() => { addToCart(lineOf(it, d, md ? url(md.i[0]) : undefined, qty)); setAdded(true); setPop(true); }} className="flex h-12 items-center gap-2 rounded-xl bg-temper px-6 text-[15px] font-semibold text-white"><Ico d={I.cart} className="h-5 w-5" />В кошик</button>
            : <button onClick={() => openCallback(`Уточнити ціну: ${name} (арт. ${it.c})`)} className="flex h-12 items-center rounded-xl bg-temper px-6 text-[15px] font-semibold text-white">Уточнити ціну</button>}
        </div>
      </div>

      {similar.length > 0 && (
        <section className="pt-14">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em]">Схожі товари</h2>
            <Link href={techHref(d, it.s)} className="text-[15px] font-semibold text-temper hover:underline">Усе: {it.s}</Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{similar.map((x) => <Card key={x.c} it={x} d={d} />)}</div>
        </section>
      )}
    </main>
  );
}

