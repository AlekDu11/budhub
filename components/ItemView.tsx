"use client";
import { Reviews, Stars, reviewsLabel, type ReviewData } from "./Reviews";
import { useEffect, useState } from "react";
import Link from "@/components/L";
import { BuyInfo } from "@/components/BuyInfo";
import { useAuth } from "@/components/auth";
import { DirIcon, Ico, I } from "@/components/Icons";
import { useItems, useMedia, shortName, Card, lineOf, type Item } from "@/components/RealCatalog";
import { openQuickOrder } from "@/components/QuickOrder";
import { useCompare } from "@/lib/compare";
import { openCallback } from "@/lib/leadStore";
import { fmt } from "@/lib/data";
import { COMPANY, hasPhone, phoneHref, phoneText } from "@/lib/company";
import { techCat, techHref, type TechId } from "@/lib/tech";
import { unitPrice } from "@/lib/pricing";
import { withPrices, type describe } from "@/lib/seo";
import { T, useRu } from "@/components/T";

export type Seo = ReturnType<typeof describe>;



export function ItemView({ d, it: it0, md0, seo, reviews }: { d: TechId; it: Item; md0?: { i: string[]; ch?: [string, string][] }; seo: Seo; reviews?: ReviewData }) {
  const { items } = useItems(d);
  /** Live price and stock: the category file is refreshed on every price import. */
  const it = items?.find((x) => x.c === it0.c) ?? it0;
  const { user, addToCart, favs, toggleFav } = useAuth();
  const { get, url } = useMedia();
  const cmp = useCompare();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [ph, setPh] = useState(0);
  const [pop, setPop] = useState(false);
  const [zoom, setZoom] = useState(false);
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
  const isRu = useRu();
  const key = `${d}:${it.c}`;
  const fav = favs.includes(key);

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-[14px] text-graphite">
        <Link href="/" className="hover:text-ink"><T>Головна</T></Link><span>/</span>
        <Link href={techHref(d)} className="hover:text-ink"><T>{cat.name}</T></Link><span>/</span>
        <Link href={techHref(d, it.s)} className="hover:text-ink"><T>{it.s}</T></Link>
      </nav>
      <h1 className="mt-4 font-display text-[clamp(26px,2.8vw,36px)] font-semibold leading-tight tracking-[-0.025em]"><T>{name}</T></h1>
      {!!reviews?.count && <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-[14.5px] hover:text-temper"><Stars value={reviews.avg} size={16} /><b className="tnum">{reviews.avg.toFixed(1)}</b><span className="text-graphite">{reviewsLabel(reviews.count)}</span></a>}
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] text-graphite">
        <span><T>Код товару:</T> <b className="tnum font-semibold text-ink">{it.c}</b></span>
        <span>{it.b}{it.co ? ` · ${it.co}` : ""}</span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr] xl:grid-cols-[1.2fr_1fr_320px]">
        <div className="flex gap-3 self-start lg:sticky lg:top-[184px]">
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
            {md ? (
              <button type="button" onClick={() => setZoom(true)} aria-label="Збільшити фото" className="h-full w-full cursor-zoom-in">
                <img src={url(md.i[ph] ?? md.i[0])} alt={name} className="h-full w-full object-contain p-6" />
              </button>
            ) : <DirIcon id={d} className="h-28 w-28" />}
            {md && md.i.length > 1 && (
              <span className="absolute bottom-3 left-0 right-0 flex justify-center gap-1 sm:hidden">
                {md.i.map((src, k) => <button key={src} type="button" onClick={() => setPh(k)} aria-label={`Фото ${k + 1}`} aria-pressed={k === ph} className="grid h-6 w-6 place-items-center"><span className={`block h-2 rounded-full transition-all ${k === ph ? "w-5 bg-temper" : "w-2 bg-rule"}`} /></button>)}
              </span>
            )}
            <span className="absolute left-4 top-4 flex flex-col items-start gap-1">
              {off > 0 && <span className="rounded-md bg-temper px-2.5 py-1 text-[13px] font-semibold text-white">Акція −{off}%</span>}
            </span>
            {!md && <span className="absolute bottom-4 left-4 right-4 text-center text-[13px] text-mist"><T>Фото підключимо з каталогу</T></span>}
          </div>
        </div>

        <div className="self-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`flex items-center gap-1.5 text-[14.5px] font-semibold ${it.q ? "text-ok" : "text-warn"}`}><span className={`h-2 w-2 rounded-full ${it.q ? "bg-ok" : "bg-warn"}`} /><T>{it.q ? "Є в наявності" : "Під замовлення"}</T></span>
            {it.q > 0 && it.q <= 10 && <span className="rounded-md bg-paper px-2 py-0.5 text-[12.5px] font-medium text-graphite">Залишилось {it.q} шт</span>}
          </div>
          <div className="mt-3 flex items-end justify-between gap-3">
            {!it.p ? <span className="block min-w-0"><span className="block font-display text-[28px] font-semibold leading-none tracking-[-0.02em]"><T>Ціна за запитом</T></span><span className="mt-1.5 block text-[13.5px] text-graphite"><T>Менеджер назве ціну й термін поставки</T></span></span> : <span className="block min-w-0">
              {price < it.p ? <span className="tnum block text-[13px] text-mist line-through">{fmt(it.p)} грн</span> : <span className="block h-[19px]" />}
              <span className={`tnum block font-display text-[34px] font-semibold leading-none tracking-[-0.02em] ${price < it.p ? "text-leaf" : ""}`}>{fmt(price)} <span className="text-[14px] font-normal text-graphite"><T>грн</T></span></span>
              <Link href="/register?b2b=1" className="mt-1.5 block text-[13px] text-graphite hover:text-temper"><T>Підприємцям —</T> <span className="font-semibold text-temper underline underline-offset-2"><T>індивідуальні оптові ціни</T></span></Link>
            </span>}
            <div className="flex flex-none gap-1">
              <button onClick={() => cmp.toggle(key)} aria-pressed={cmp.has(key)} title="Порівняти з іншими товарами"
                className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-medium ${cmp.has(key) ? "bg-temper-soft text-temper" : "text-graphite hover:bg-paper"}`}>
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M6 20V10M12 20V4M18 20v-7" /></svg>
                <T>{cmp.has(key) ? "У порівнянні" : "Порівняти"}</T>
              </button>
              {cmp.list.length > 1 && cmp.has(key) && <Link href="/compare" className="flex h-10 items-center rounded-xl bg-temper px-3 text-[13.5px] font-semibold text-white hover:bg-temper-deep">Порівняти {cmp.list.length} →</Link>}
              <button onClick={() => toggleFav(key)} aria-pressed={fav} className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-medium ${fav ? "bg-temper-soft text-temper" : "text-graphite hover:bg-paper"}`}><svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={I.heart} /></svg><T>В обране</T></button>
            </div>
          </div>

          {!it.p ? (
            <button onClick={() => openCallback(`Уточнити ціну: ${name} (арт. ${it.c}), ${qty} шт`)} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-temper px-5 text-[16px] font-semibold text-white hover:bg-temper-deep"><T>Уточнити ціну</T></button>
          ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            <div className="flex items-center rounded-xl border border-rule bg-card">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Менше" className="grid h-12 w-10 place-items-center"><Ico d={I.minus} className="h-4 w-4" /></button>
              <label htmlFor="iq" className="sr-only"><T>Кількість</T></label>
              <input id="iq" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} className="tnum h-12 w-12 border-x border-rule text-center text-[16px]" />
              <button onClick={() => setQty(qty + 1)} aria-label="Більше" className="grid h-12 w-10 place-items-center"><Ico d={I.plus} className="h-4 w-4" /></button>
            </div>
            <button onClick={() => { addToCart(lineOf(it, d, md ? url(md.i[0]) : undefined, qty)); setAdded(true); setPop(true); }} className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-[16px] font-semibold text-white ${added ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}><Ico d={added ? "M5 12l5 5 9-10" : I.cart} /><T>{added ? "Додано" : "В кошик"}</T></button>
            <button onClick={() => openQuickOrder(lineOf(it, d, md ? url(md.i[0]) : undefined, qty))} className="h-12 w-full rounded-xl border-2 border-temper text-[15.5px] font-semibold text-temper hover:bg-temper-soft"><T>Купити в 1 клік</T></button>
          </div>
          )}
          {qty > 1 && it.p > 0 && <p className="tnum mt-2 text-[14px] text-graphite"><T>Разом:</T> <b className="text-ink">{fmt(price * qty)} грн</b></p>}

          {/* a quick question before buying: Telegram (the bot tells managers which product), Viber, phone */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px]">
            <span className="text-graphite"><T>Є питання?</T></span>
            <a href={`https://t.me/diyatorg_bot?start=ask_${d}_${it.c}`} target="_blank" rel="noopener" className="flex h-10 items-center gap-1.5 rounded-xl bg-[#229ED9] px-3.5 font-semibold text-white hover:brightness-110">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 18.7 19.7c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.4l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.5 3.3c.9-.3 1.6.2 1.4 1.3z" /></svg>Telegram
            </a>
            {COMPANY.viber && <a href={COMPANY.viber} className="flex h-10 items-center rounded-xl bg-[#7360F2] px-3.5 font-semibold text-white hover:brightness-110">Viber</a>}
            {hasPhone() && <a href={phoneHref()} className="flex h-10 items-center gap-1.5 rounded-xl border border-rule bg-card px-3.5 font-semibold hover:bg-paper"><Ico d={I.phone} className="h-4 w-4 text-temper" />{phoneText()}</a>}
          </div>

          <ul className="mt-4 space-y-2 rounded-[18px] bg-card p-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <li className="flex items-start gap-2.5"><Ico d={I.truck} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span><T>Доставка Новою Поштою по всій Україні</T></span></li>
            <li className="flex items-start gap-2.5"><Ico d={I.shield} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span><T>Гарантія виробника · обмін і повернення згідно із законом</T></span></li>
          </ul>


          <div className="mt-4 rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <div className="flex items-center gap-2 text-[15px] font-semibold"><Ico d={I.wallet} className="h-[18px] w-[18px] text-temper" /><T>Купуєте оптом або для бізнесу?</T></div>
            <p className="mt-2 text-[14px] text-graphite"><T>Для підприємців — знижки після консультації з менеджером. Компаніям виставляємо рахунок з ПДВ.</T></p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => openCallback(`Ціна за кількість: ${name} (арт. ${it.c}), ${qty} шт`)} className="h-11 flex-1 whitespace-nowrap rounded-xl border-2 border-ink px-4 text-[14.5px] font-semibold hover:bg-paper"><T>Дізнатися ціну за кількість</T></button>
              {!user && <Link href="/register?b2b=1" className="flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-leaf px-4 text-[14.5px] font-semibold text-white hover:brightness-110"><T>Зареєструватися як підприємець</T></Link>}
            </div>
          </div>

          <div className="mt-5 rounded-[20px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <div className="text-[15px] font-semibold"><T>Короткі характеристики</T></div>
            <dl className="mt-3 space-y-2 text-[14px]">
              {chars.slice(0, 5).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-graphite"><T>{k}</T></dt><dd className="text-right font-medium"><T>{v}</T></dd></div>)}
            </dl>
            <a href="#chars" className="mt-3 inline-block text-[14px] font-semibold text-temper hover:underline"><T>Усі характеристики</T></a>
          </div>
        </div>

        <div className="self-start lg:col-span-2 xl:sticky xl:top-[184px] xl:col-span-1"><BuyInfo /></div>
      </div>

      <div id="about" className="mt-10 grid scroll-mt-36 gap-6 md:mt-12 lg:grid-cols-[1.6fr_1fr]">
        <section className="min-w-0">
          <nav className="flex gap-1 overflow-x-auto border-b border-rule [scrollbar-width:none]" aria-label="Розділи товару">
            {[["#about", "Опис"], ["#chars", "Характеристики"], ["#reviews", "Відгуки", reviews?.count ? ` (${reviews.count})` : ""], ["#faq", "Питання"]].map(([h, t, n]) => <a key={h} href={h} className="-mb-px flex-none whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-[15px] md:px-4 font-semibold text-graphite first:border-temper first:text-temper hover:text-ink"><T>{t}</T>{n}</a>)}
          </nav>
          <div className="max-w-[72ch] pt-6 text-[15.5px] leading-relaxed text-graphite">
            <h2 className="font-display text-[22px] font-semibold text-ink">{name}: опис</h2>
            {seo.extra ? <p className="mt-3 whitespace-pre-line">{seo.extra}</p> : <p className="mt-3">{seo.lead}</p>}
            <h3 className="mt-6 text-[17px] font-semibold text-ink"><T>Чому вигідно купити тут</T></h3>
            <ul className="mt-2 space-y-1.5">{seo.why.map((x) => <li key={x} className="flex gap-2.5"><Ico d="M5 12l5 5 9-10" className="mt-1 h-4 w-4 flex-none text-leaf" />{withPrices(x, it.sp || it.p, it.r, isRu)}</li>)}</ul>
          </div>
          <h2 id="chars" className="mt-10 scroll-mt-36 font-display text-[22px] font-semibold"><T>Характеристики</T></h2>
          <dl className="mt-4 divide-y divide-rule-soft rounded-2xl bg-card text-[14.5px] shadow-[inset_0_0_0_1px_var(--color-rule)]">
            {([["Код товару", String(it.c)], ...chars, ["Бренд", it.b], ["Категорія", it.s], ...(it.co ? [["Країна-виробник", it.co]] : [])] as [string, string][]).filter((x, i, a) => x[1] && a.findIndex((y) => y[0] === x[0]) === i).map(([k, v]) => (
              <div key={k} className="grid grid-cols-2 gap-4 px-5 py-3"><dt className="text-graphite"><T>{k}</T></dt><dd className="font-medium"><T>{v}</T></dd></div>
            ))}
          </dl>
          <div className="mt-10"><Reviews d={d} c={it.c} initial={reviews ?? { list: [], avg: 0, count: 0 }} /></div>
          <h2 id="faq" className="mt-10 scroll-mt-36 font-display text-[22px] font-semibold"><T>Питання і відповіді</T></h2>
          <div className="mt-4 divide-y divide-rule-soft rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
            {seo.faq.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15.5px] font-semibold">{q}<Ico d="M6 9l6 6 6-6" className="h-4 w-4 flex-none transition-transform group-open:rotate-180" /></summary>
                <p className="mt-2 text-[14.5px] leading-relaxed text-graphite">{withPrices(a, it.sp || it.p, it.r, isRu)}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {cross.length > 0 && (
        <section className="pt-14">
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em]"><T>З цим товаром купують</T></h2>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{cross.map((x) => <Card key={x.c} it={x} d={d} />)}</div>
        </section>
      )}
      {zoom && md && <PhotoZoom imgs={md.i.map(url)} at={ph} name={name} onPick={setPh} onClose={() => setZoom(false)} />}
      {pop && (
        <div className="fixed inset-0 z-[65] grid place-items-center bg-ink/50 p-4" onClick={() => setPop(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="added-t" className="max-h-[90vh] w-full max-w-[720px] overflow-y-auto rounded-[24px] bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 id="added-t" className="flex items-center gap-2 font-display text-[22px] font-semibold"><span className="grid h-8 w-8 place-items-center rounded-full bg-leaf text-white"><Ico d="M5 12l5 5 9-10" className="h-4 w-4" /></span><T>Товар додано в кошик</T></h2>
              <button onClick={() => setPop(false)} aria-label="Закрити" className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper"><Ico d={I.close} /></button>
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-paper p-3">
              {md ? <img src={url(md.i[0])} alt="" className="h-16 w-16 rounded-xl bg-white object-contain p-1" /> : <DirIcon id={d} className="h-10 w-10 text-temper/60" />}
              <span className="flex-1 text-[15px] font-semibold leading-snug"><T>{name}</T></span>
              <span className="tnum text-[16px] font-semibold">{qty} × {fmt(price)} грн</span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button onClick={() => setPop(false)} className="h-12 rounded-xl border-2 border-temper text-[15px] font-semibold text-temper hover:bg-temper-soft"><T>Продовжити покупки</T></button>
              <Link href="/cart" className="grid h-12 place-items-center rounded-xl bg-temper text-[15px] font-semibold text-white hover:bg-temper-deep"><T>Оформити замовлення</T></Link>
            </div>
            {cross.length > 0 && (
              <>
                <h3 className="mt-6 text-[16px] font-semibold"><T>Часто купують разом</T></h3>
                <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">{cross.map((x) => <Card key={x.c} it={x} d={d} />)}</div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-[62px] z-40 border-t border-rule bg-card/95 px-4 py-2.5 backdrop-blur md:bottom-0 lg:hidden">
        <div className="flex items-center gap-3">
          <span className="tnum flex-1 font-display text-[22px] font-semibold">{it.p ? `${fmt(price)} грн` : <span className="text-[17px] text-graphite"><T>Ціна за запитом</T></span>}</span>
          {it.p ? <button onClick={() => { addToCart(lineOf(it, d, md ? url(md.i[0]) : undefined, qty)); setAdded(true); setPop(true); }} className="flex h-12 items-center gap-2 rounded-xl bg-temper px-6 text-[15px] font-semibold text-white"><Ico d={I.cart} className="h-5 w-5" /><T>В кошик</T></button>
            : <button onClick={() => openCallback(`Уточнити ціну: ${name} (арт. ${it.c})`)} className="flex h-12 items-center rounded-xl bg-temper px-6 text-[15px] font-semibold text-white"><T>Уточнити ціну</T></button>}
        </div>
      </div>

      {similar.length > 0 && (
        <section className="pt-14">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em]"><T>Схожі товари</T></h2>
            <Link href={techHref(d, it.s)} className="text-[15px] font-semibold text-temper hover:underline"><T>Усе:</T> <T>{it.s}</T></Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{similar.map((x) => <Card key={x.c} it={x} d={d} />)}</div>
        </section>
      )}
    </main>
  );
}


/** Full-screen photo viewer: arrows, keyboard, swipe; closes on Esc or a tap outside the photo. */
function PhotoZoom({ imgs, at, name, onPick, onClose }: { imgs: string[]; at: number; name: string; onPick: (k: number) => void; onClose: () => void }) {
  const n = imgs.length;
  const go = (k: number) => onPick((k + n) % n);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); };
    window.addEventListener("keydown", key);
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = o; };
  });
  let x0 = 0;
  return (
    <div role="dialog" aria-modal="true" aria-label={`Фото: ${name}`} onClick={onClose} className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/90 p-3 sm:p-8"
      onTouchStart={(e) => { x0 = e.touches[0].clientX; }} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40 && n > 1) go(at + (dx < 0 ? 1 : -1)); }}>
      <img src={imgs[at]} alt={name} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-2xl bg-white object-contain p-4" />
      <button type="button" onClick={onClose} aria-label="Закрити" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><Ico d={I.close} /></button>
      {n > 1 && <>
        <button type="button" onClick={(e) => { e.stopPropagation(); go(at - 1); }} aria-label="Попереднє фото" className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-[22px] text-white hover:bg-white/25">‹</button>
        <button type="button" onClick={(e) => { e.stopPropagation(); go(at + 1); }} aria-label="Наступне фото" className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-[22px] text-white hover:bg-white/25">›</button>
        <span className="tnum absolute bottom-4 left-0 right-0 text-center text-[14px] text-white/80">{at + 1} / {n}</span>
      </>}
    </div>
  );
}
