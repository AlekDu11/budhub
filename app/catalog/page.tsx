"use client";
import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { useAuth } from "@/components/auth";
import { DirIcon, Ico, I } from "@/components/Icons";
import { directions, products, minPrice, saleOf, badgesOf, codeOf, fmt, withDiscount, type Direction, type Product } from "@/lib/data";
import { companies } from "@/lib/companies";
import { ph } from "@/lib/photos";
import { RealCatalog } from "@/components/RealCatalog";
import { techCats, techCat, isTechId, techHref, techCount, totalCount } from "@/lib/tech";
import { fmt as fmtN } from "@/lib/data";
import { P } from "@/lib/photos";

type Sort = "pop" | "cheap" | "dear" | "sale";

function Table({ list }: { list: Product[] }) {
  const { user, addToCart } = useAuth();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [done, setDone] = useState<Record<string, boolean>>({});
  const rows = list.flatMap((p) => p.sizes.map((s, i) => ({ p, s, key: `${p.slug}-${i}` })));
  return (
    <div className="overflow-x-auto rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
      <table className="w-full min-w-[760px] text-[14px]">
        <caption className="px-4 pt-4 text-left text-[13px] text-graphite">Ціни і наявність станом на сьогодні, 09:00 · {rows.length} позицій</caption>
        <thead>
          <tr className="border-b border-rule text-left text-[12.5px] text-graphite">
            
            <th className="px-2 py-3 font-medium">Найменування</th>
            <th className="px-2 py-3 font-medium">Розмір / варіант</th>
            <th className="px-2 py-3 text-right font-medium">{user ? "Ваша ціна" : "Ціна"}</th>
            <th className="px-2 py-3 text-right font-medium">Наявність</th>
            <th className="px-4 py-3 text-right font-medium">Замовити</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ p, s, key }) => (
            <tr key={key} className="border-b border-rule-soft last:border-0 hover:bg-paper">
              
              <td className="px-2 py-2.5">
                <Link href={`/product/${p.slug}`} className="font-medium hover:text-temper">{p.name}</Link>
                {badgesOf(p).filter((b) => b.kind === "sale").map((b) => <span key={b.text} className="ml-2 rounded bg-temper px-1.5 text-[11.5px] font-semibold text-white">{b.text}</span>)}
              </td>
              <td className="px-2 py-2.5 text-graphite">{s.label}</td>
              <td className="tnum px-2 py-2.5 text-right font-semibold">{fmt(user ? withDiscount(s.price) : s.price)} <span className="font-normal text-graphite">грн/{p.unit}</span></td>
              <td className={`tnum px-2 py-2.5 text-right ${s.stock ? "text-ok" : "text-warn"}`}>{s.stock ? `${s.stock} ${p.unit}` : "під замовл."}</td>
              <td className="px-4 py-2">
                <div className="flex items-center justify-end gap-1.5">
                  <label htmlFor={`q-${key}`} className="sr-only">Кількість, {p.name} {s.label}</label>
                  <input id={`q-${key}`} type="number" min={1} placeholder="к-сть" value={qty[key] ?? ""} onChange={(e) => setQty({ ...qty, [key]: Math.max(1, Number(e.target.value)) })} className="tnum h-9 w-20 rounded-lg border border-rule px-2 text-[14px]" />
                  <button onClick={() => { addToCart(); setDone({ ...done, [key]: true }); }} aria-label={`Додати в кошик: ${p.name}, ${s.label}`} className={`grid h-9 w-9 place-items-center rounded-lg text-white ${done[key] ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}>
                    <Ico d={done[key] ? "M5 12l5 5 9-10" : I.plus} className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Catalog() {
  const sp = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const raw = sp.get("d");
  const tech = isTechId(raw) ? techCat(raw) : null;
  const d = (tech ? null : (raw as Direction | null)) ?? null;
  const f = sp.get("f");
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cats, setCats] = useState<string[]>([]);
  const [onlyStock, setOnlyStock] = useState(false);
  const [onlySale, setOnlySale] = useState(f === "sale");
  const [onlyNew, setOnlyNew] = useState(f === "new");
  const [sort, setSort] = useState<Sort>("pop");
  const [view, setView] = useState<"grid" | "table">(sp.get("view") === "table" ? "table" : "grid");

  const dir = directions.find((x) => x.id === d);
  const co = companies.find((c) => c.id === d);
  const base = products.filter((p) => (!d || p.direction === d) && !["agro", "moto", "velo"].includes(p.direction));
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = base.filter(
      (p) =>
        (!cats.length || cats.includes(p.category)) &&
        (!onlyStock || p.sizes.some((x) => x.stock > 0)) &&
        (!onlySale || saleOf(p) > 0) &&
        (!onlyNew || badgesOf(p).some((b) => b.kind === "new")) &&
        (!s || (p.name + " " + p.grades + " " + p.category).toLowerCase().includes(s)),
    );
    if (sort === "cheap") r.sort((a, b) => minPrice(a) - minPrice(b));
    if (sort === "dear") r.sort((a, b) => minPrice(b) - minPrice(a));
    if (sort === "sale") r.sort((a, b) => saleOf(b) - saleOf(a));
    return r;
  }, [base, cats, q, onlyStock, onlySale, onlyNew, sort]);
  const catCounts = Array.from(new Set(base.map((p) => p.category))).map((c) => [c, base.filter((p) => p.category === c).length] as const);
  const toggle = (c: string) => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);
  const reset = () => { setCats([]); setOnlyStock(false); setOnlySale(false); setOnlyNew(false); setQ(""); };
  const title = tech ? tech.name : onlyNew && !d ? "Новинки" : dir ? dir.title : "Каталог товарів";
  const heroImg = tech ? ({ agro: P.tractor, transport: P.atv, garden: P.sprayer, gen: P.warehouse, water: P.pump } as Record<string, string>)[tech.id] : co?.hero;

  if (!raw && !f && !sp.get("q")) return (
    <main className="mx-auto max-w-[1280px] px-4 pt-4 md:px-8 md:pt-6">
      <nav className="text-[13px] md:text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Каталог</nav>
      <h1 className="mt-4 font-display text-[clamp(30px,3.4vw,46px)] font-semibold tracking-[-0.03em]">Каталог товарів</h1>
      <p className="tnum mt-2 text-[16px] text-graphite">{fmtN(totalCount)} товарів у {techCats.length} розділах</p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {techCats.map((c) => (
          <Link key={c.id} href={techHref(c.id)} className="group rounded-2xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-temper)]">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-temper-soft text-temper group-hover:bg-temper group-hover:text-white"><DirIcon id={c.id} /></span>
            <span className="mt-3 block text-[16px] font-semibold leading-tight">{c.name}</span>
            <span className="tnum mt-1 block text-[13px] text-mist">{fmtN(techCount(c.id))} товарів</span>
            <span className="mt-3 block text-[13px] leading-relaxed text-graphite">{c.subs.slice(0, 4).map((x) => x.n).join(" · ")}</span>
          </Link>
        ))}
      </div>
    </main>
  );
  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
      <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / {tech ? <><Link href="/catalog" className="hover:text-ink">Каталог</Link> / {tech.name}</> : dir ? <><Link href="/catalog" className="hover:text-ink">Каталог</Link> / {dir.short}</> : "Каталог"}</nav>

      <h1 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] md:hidden">{title}</h1>
      <div className="relative isolate mt-4 hidden overflow-hidden rounded-[24px] bg-ink px-6 py-8 text-white md:block md:px-10 md:py-10">
        <Image src={ph(heroImg ?? "1697698532634-ea59b636ccea", 1600)} alt="" fill priority sizes="1280px" className="-z-10 object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(14,17,22,.9),rgba(14,17,22,.2))]" />
        <h1 className="font-display text-[clamp(30px,3.6vw,46px)] font-semibold leading-none tracking-[-0.03em]">{title}</h1>
        <p className="mt-3 max-w-[56ch] text-[16px] text-white/80">{tech ? `${tech.subs.map((x) => x.n.toLowerCase()).slice(0, 6).join(", ")} — з наявності, ціни щодня.` : dir ? dir.text : "Шість напрямків в одному кошику: метал, фасади, будматеріали, агро, мото і вело."}</p>
      </div>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-8 md:mt-4 md:px-8">
        {[{ id: null as string | null, short: "Усі товари" }, ...techCats.map((c) => ({ id: c.id as string, short: c.short })), ...directions.filter((x) => !["agro", "moto", "velo"].includes(x.id))].map((x) => {
          const on = (raw ?? null) === x.id;
          return (
            <button key={x.id ?? "all"} onClick={() => { setCats([]); router.replace(x.id ? `/catalog?d=${x.id}` : "/catalog"); }}
              className={`flex h-11 flex-none items-center gap-2 rounded-xl px-4 text-[15px] font-semibold ${on ? "bg-ink text-white" : "bg-card text-graphite shadow-[inset_0_0_0_1px_var(--color-rule)] hover:text-ink"}`}>
              {x.id && <DirIcon id={x.id as "agro"} className="h-[18px] w-[18px]" />}{x.short}
            </button>
          );
        })}
      </div>

      {tech ? <RealCatalog key={tech.id + (sp.get("sub") ?? "")} d={tech.id} q={sp.get("q") ?? ""} sub={sp.get("sub") ?? ""} /> : (
      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="self-start rounded-2xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] lg:sticky lg:top-36">
          <div className="flex items-center justify-between">
            <span className="font-display text-[18px] font-semibold">Фільтр</span>
            <button onClick={reset} className="text-[13.5px] text-temper hover:underline">Скинути</button>
          </div>
          <label htmlFor="cq" className="mt-4 block text-[13px] font-semibold uppercase tracking-[.04em] text-graphite">Пошук</label>
          <input id="cq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Назва, марка, розмір" className="mt-2 h-11 w-full rounded-xl border border-rule px-3.5 text-[15px] outline-none focus:border-temper" />
          <fieldset className="mt-5">
            <legend className="text-[13px] font-semibold uppercase tracking-[.04em] text-graphite">Категорія</legend>
            <div className="mt-2 space-y-1">
              {catCounts.map(([c, n]) => (
                <label key={c} className="flex cursor-pointer items-center gap-2.5 py-1 text-[15px]">
                  <input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(c)} className="h-4 w-4 accent-[var(--color-temper)]" />
                  <span className="flex-1">{c}</span><span className="tnum text-[13px] text-mist">{n}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-5 space-y-1">
            <legend className="text-[13px] font-semibold uppercase tracking-[.04em] text-graphite">Показати</legend>
            {[["Тільки в наявності", onlyStock, setOnlyStock], ["Тільки зі знижками", onlySale, setOnlySale], ["Новинки", onlyNew, setOnlyNew]].map(([t, v, set]) => (
              <label key={t as string} className="flex cursor-pointer items-center gap-2.5 py-1 text-[15px]">
                <input type="checkbox" checked={v as boolean} onChange={(e) => (set as (b: boolean) => void)(e.target.checked)} className="h-4 w-4 accent-[var(--color-temper)]" /> {t as string}
              </label>
            ))}
          </fieldset>
          <div className="mt-5 rounded-xl bg-paper p-4">
            <div className="font-semibold">Є кошторис?</div>
            <p className="mt-1 text-[13.5px] leading-relaxed text-graphite">Надішліть файл — порахуємо все замовлення одним рахунком.</p>
            <Link href="/#contact" className="mt-2 inline-block text-[14px] font-semibold text-temper hover:underline">Надіслати кошторис</Link>
          </div>
        </aside>

        <section>
          {!user && (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-leaf-soft px-5 py-3.5">
              <p className="min-w-[240px] flex-1 text-[14.5px] text-leaf">Після реєстрації всі ціни для вас на 10% нижчі, а рахунки приходять у Telegram.</p>
              <Link href="/register" className="rounded-xl bg-leaf px-4 py-2 text-[14px] font-semibold text-white hover:brightness-110">Отримати −10%</Link>
            </div>
          )}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="tnum text-[14px] text-graphite">{list.length} товарів</span>
            <label htmlFor="sort" className="ml-auto text-[14px] text-graphite">Сортування</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 rounded-xl border border-rule bg-card px-3 text-[14px]">
              <option value="pop">Популярні</option><option value="cheap">Спочатку дешевші</option><option value="dear">Спочатку дорожчі</option><option value="sale">Найбільша знижка</option>
            </select>
            <div className="flex rounded-xl bg-card p-1 shadow-[inset_0_0_0_1px_var(--color-rule)]" role="group" aria-label="Вигляд каталогу">
              <button onClick={() => setView("grid")} aria-pressed={view === "grid"} className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-medium ${view === "grid" ? "bg-ink text-white" : "text-graphite"}`}><Ico d={I.grid} className="h-4 w-4" />Картки</button>
              <button onClick={() => setView("table")} aria-pressed={view === "table"} className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-medium ${view === "table" ? "bg-ink text-white" : "text-graphite"}`}><Ico d={I.rows} className="h-4 w-4" />Таблиця (опт)</button>
            </div>
          </div>
          {!list.length ? (
            <div className="rounded-2xl bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <p className="font-display text-[20px] font-medium">Нічого не знайшли</p>
              <p className="mt-2 text-[15px] text-graphite">Змініть фільтри або напишіть менеджеру: знайдемо під замовлення.</p>
              <button onClick={reset} className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-[15px] font-medium text-white">Скинути фільтри</button>
            </div>
          ) : view === "table" ? (
            <Table list={list} />
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
          )}
        </section>
      </div>
      )}
    </main>
  );
}

export default function Page() {
  return (
    <>
      <Header />
      <Suspense><Catalog /></Suspense>
      <Footer />
    </>
  );
}
