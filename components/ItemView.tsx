"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth";
import { DirIcon, Ico, I } from "@/components/Icons";
import { useItems, useMedia, shortName, Card, lineOf, type Item } from "@/components/RealCatalog";
import { openCallback } from "@/lib/leadStore";
import { fmt } from "@/lib/data";
import { techCat, techHref, type TechId } from "@/lib/tech";
import { unitPrice, tierPrice, TIER_QTY, OPT_QTY } from "@/lib/pricing";
import { withPrices, type describe } from "@/lib/seo";

export type Seo = ReturnType<typeof describe>;

const Side = ({ d, t, children }: { d: string; t: string; children: React.ReactNode }) => (
  <div className="border-b border-rule-soft py-4 first:pt-0 last:border-0 last:pb-0">
    <div className="flex items-center gap-2.5 text-[15px] font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-temper-soft text-temper"><Ico d={d} className="h-[18px] w-[18px]" /></span>{t}</div>
    <div className="mt-2 pl-[42px] text-[13.5px] leading-relaxed text-graphite">{children}</div>
  </div>
);

function Reviews({ name }: { name: string }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="rounded-[22px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-[20px] font-semibold">Відгуки покупців</h2>
        <span className="text-[13px] text-mist">0 відгуків</span>
      </div>
      <p className="mt-2 text-[14px] text-graphite">Відгуків про цей товар ще не було. Будьте першим!</p>
      {sent ? (
        <p className="mt-5 rounded-xl bg-leaf-soft px-4 py-3 text-[14.5px] text-leaf">Дякуємо! Відгук з'явиться після перевірки модератором.</p>
      ) : (
        <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <label className="sr-only" htmlFor="rn">Ім'я</label>
          <input id="rn" required placeholder="Ваше ім'я" className="h-11 w-full rounded-xl border border-rule px-3.5 text-[15px] outline-none focus:border-temper" />
          <label className="sr-only" htmlFor="rp">Переваги</label>
          <input id="rp" placeholder="Переваги" className="h-11 w-full rounded-xl border border-rule px-3.5 text-[15px] outline-none focus:border-temper" />
          <label className="sr-only" htmlFor="rm">Недоліки</label>
          <input id="rm" placeholder="Недоліки" className="h-11 w-full rounded-xl border border-rule px-3.5 text-[15px] outline-none focus:border-temper" />
          <label className="sr-only" htmlFor="rt">Відгук</label>
          <textarea id="rt" required rows={3} placeholder="Ваш відгук" className="w-full rounded-xl border border-rule px-3.5 py-2.5 text-[15px] outline-none focus:border-temper" />
          <button className="h-11 w-full rounded-xl border-2 border-temper text-[15px] font-semibold text-temper hover:bg-temper-soft">Додати відгук до товару</button>
        </form>
      )}
    </div>
  );
}

export function ItemView({ d, it: it0, md0, seo }: { d: TechId; it: Item; md0?: { i: string[]; ch?: [string, string][] }; seo: Seo }) {
  const { items } = useItems(d);
  /** Live price and stock: the category file is refreshed on every price import. */
  const it = items?.find((x) => x.c === it0.c) ?? it0;
  const { user, addToCart, favs, toggleFav, cmp: cmps, toggleCmp } = useAuth();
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
  const cmp = cmps.includes(key);

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-[14px] text-graphite">
        <Link href="/" className="hover:text-ink">Головна</Link><span>/</span>
        <Link href={techHref(d)} className="hover:text-ink">{cat.name}</Link><span>/</span>
        <Link href={techHref(d, it.s)} className="hover:text-ink">{it.s}</Link>
      </nav>
      <h1 className="mt-4 font-display text-[clamp(26px,2.8vw,36px)] font-semibold leading-tight tracking-[-0.025em]">{name}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] text-graphite">
        <span className="flex items-center gap-1 text-rule">★★★★★<a href="#reviews" className="ml-1.5 text-graphite hover:text-temper">0 відгуків</a></span>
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
            <span className="block">
              {price < it.p ? <span className="tnum block text-[13px] text-mist line-through">{fmt(it.p)} грн</span> : <span className="block h-[19px]" />}
              <span className={`tnum block font-display text-[34px] font-semibold leading-none tracking-[-0.02em] ${price < it.p ? "text-leaf" : ""}`}>{fmt(price)} <span className="text-[14px] font-normal text-graphite">грн{qty >= TIER_QTY || user ? "/шт" : ""}</span></span>
            </span>
            <div className="flex gap-1">
              <button onClick={() => toggleCmp(key)} aria-pressed={cmp} className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-medium ${cmp ? "bg-temper-soft text-temper" : "text-graphite hover:bg-paper"}`}><Ico d="M12 4v16M5 20h14M7 8l-3 6h6zM17 8l-3 6h6zM5 8h14" className="h-[18px] w-[18px]" />Порівняти</button>
              <button onClick={() => toggleFav(key)} aria-pressed={fav} className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-medium ${fav ? "bg-temper-soft text-temper" : "text-graphite hover:bg-paper"}`}><svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={I.heart} /></svg>В обране</button>
            </div>
          </div>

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
          {qty > 1 && <p className="tnum mt-2 text-[14px] text-graphite">Разом: <b className="text-ink">{fmt(price * qty)} грн</b></p>}

          <ul className="mt-4 space-y-2 rounded-[18px] bg-card p-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <li className="flex items-start gap-2.5"><Ico d={I.truck} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Доставка Новою Поштою орієнтовно <b>{delivery}</b>{it.w > 1 ? `, відправка з найближчого з ${it.w} складів` : ""}</span></li>
            {price < 3000 ? <li className="flex items-start gap-2.5"><Ico d={I.truck} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Додайте товарів ще на <b className="tnum">{fmt(3000 - price * qty > 0 ? 3000 - price * qty : 0)} грн</b> — і самовивіз буде безкоштовним</span></li> : <li className="flex items-start gap-2.5"><Ico d={I.truck} className="mt-0.5 h-[18px] w-[18px] flex-none text-ok" /><span>Безкоштовний самовивіз зі складу</span></li>}
            {price >= 1500 && <li className="flex items-start gap-2.5"><Ico d={I.wallet} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Частинами від <b className="tnum">{fmt(Math.ceil(price / 10))} грн/міс</b> на 10 платежів</span></li>}
            <li className="flex items-start gap-2.5"><Ico d={I.shield} className="mt-0.5 h-[18px] w-[18px] flex-none text-temper" /><span>Офіційна гарантія · обмін і повернення 14 днів</span></li>
          </ul>

          <button onClick={() => openCallback(`Оплата частинами: ${name} (арт. ${it.c})`)} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-card text-[14px] font-semibold shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]"><Ico d={I.wallet} className="h-[18px] w-[18px] text-temper" />Оплата частинами</button>

          <div className="mt-4 rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <div className="flex items-center gap-2 text-[15px] font-semibold"><Ico d={I.wallet} className="h-[18px] w-[18px] text-temper" />Купуй більше — плати менше</div>
            <ul className="mt-3 space-y-1.5 text-[14px]">
              {([
                ["1–2 шт", fmt(base), !user && qty < TIER_QTY],
                [`від ${TIER_QTY} шт`, fmt(tierPrice(base, it.r)), !user && qty >= TIER_QTY],
                ["з реєстрацією, будь-яка кількість", fmt(it.r), !!user],
                [`опт від ${OPT_QTY} шт`, "персональна ціна", false],
                ["повторне замовлення", "індивідуальна знижка", false],
              ] as [string, string, boolean][]).filter((x, i) => i !== 1 || tierPrice(base, it.r) < base).map(([t, v, on]) => (
                <li key={t} className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 ${on ? "bg-leaf-soft font-semibold text-leaf" : ""}`}><span>{t}</span><span className="tnum font-semibold">{v}{v.match(/^\d/) ? " грн/шт" : ""}</span></li>
              ))}
            </ul>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-temper-soft px-3 py-2.5 text-[13.5px] leading-snug text-temper-deep"><Ico d={I.shield} className="mt-0.5 h-4 w-4 flex-none" />Ми цінуємо постійних клієнтів: на кожне повторне замовлення даємо індивідуальну знижку.</p>
            {!user ? (
              <div className="mt-3 rounded-xl bg-ink p-4 text-white">
                <p className="text-[15px] font-semibold">Зареєструйтесь за 30 секунд{it.p - it.r > 0 && <> — і заощадите <span className="tnum text-[#7CE0A5]">{fmt((base - it.r) * qty)} грн</span></>}</p>
                <ul className="mt-2 grid gap-1 text-[13.5px] text-white/80 sm:grid-cols-2">
                  <li>✓ Ваші ціни на весь каталог</li><li>✓ Особистий кабінет і статуси</li><li>✓ Рахунки з ПДВ для бізнесу</li><li>✓ Знижки на повторні замовлення</li>
                </ul>
                <Link href="/register" className="mt-3 flex h-11 items-center justify-center rounded-xl bg-leaf text-[15px] font-semibold text-white hover:brightness-110">Отримати свою ціну</Link>
              </div>
            ) : (
              <button onClick={() => openCallback(`Оптова ціна: ${name} (арт. ${it.c}), від ${OPT_QTY} шт`)} className="mt-3 h-11 w-full rounded-xl border-2 border-ink text-[14.5px] font-semibold hover:bg-paper">Запросити оптову ціну</button>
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
            {[["#about", "Опис"], ["#chars", "Характеристики"], ["#faq", "Питання"], ["#reviews", "Відгуки (0)"]].map(([h, t]) => <a key={h} href={h} className="-mb-px flex-none whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-[15px] md:px-4 font-semibold text-graphite first:border-temper first:text-temper hover:text-ink">{t}</a>)}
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
        <div id="reviews" className="scroll-mt-36"><Reviews name={name} /></div>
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
          <span className="tnum flex-1 font-display text-[22px] font-semibold">{fmt(price)} грн{!user && <Link href="/register" className="block font-sans text-[12.5px] font-semibold text-leaf">{fmt(it.r)} грн з реєстрацією</Link>}</span>
          <button onClick={() => { addToCart(lineOf(it, d, md ? url(md.i[0]) : undefined, qty)); setAdded(true); setPop(true); }} className="flex h-12 items-center gap-2 rounded-xl bg-temper px-6 text-[15px] font-semibold text-white"><Ico d={I.cart} className="h-5 w-5" />В кошик</button>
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

