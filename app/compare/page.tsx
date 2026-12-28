"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useItemsFor, shortName, lineOf } from "@/components/RealCatalog";
import { openQuickOrder } from "@/components/QuickOrder";
import { useCompare } from "@/lib/compare";
import { itemHref, describe } from "@/lib/seo";
import { techHref, techCat } from "@/lib/tech";
import { fmt } from "@/lib/data";

type Extra = Record<string, { i: string[]; ch: [string, string][] }>;

export default function Page() {
  const { list, toggle, clear } = useCompare();
  const all = useItemsFor(list.map((k) => k.split(":")[0]));
  const rows = all ? list.map((k) => all.find((x) => `${x.d}:${x.it.c}` === k)).filter((x): x is NonNullable<typeof x> => !!x) : null;
  const [ex, setEx] = useState<Extra>({});
  useEffect(() => { if (list.length) fetch(`/api/compare?k=${list.join(",")}`).then((r) => r.json()).then(setEx).catch(() => {}); }, [list]);

  // characteristics: every name any product has, in the order the first one lists them
  const names = rows ? [...new Set(rows.flatMap((r) => (ex[`${r.d}:${r.it.c}`]?.ch ?? []).map(([n]) => n)))] : [];
  const val = (k: string, n: string) => ex[k]?.ch.find(([x]) => x === n)?.[1] ?? "—";
  const base: [string, (r: NonNullable<typeof rows>[number]) => string][] = [
    ["Ціна", (r) => `${fmt(r.it.sp || r.it.p)} грн`],
    ["Наявність", (r) => (r.it.q > 0 ? "Є в наявності" : "Під замовлення")],
    ["Бренд", (r) => r.it.b || "—"],
    ["Країна", (r) => r.it.co || "—"],
    ["Категорія", (r) => r.it.s],
  ];

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Порівняння</nav>
        <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Порівняння товарів</h1>
          {list.length > 0 && <button onClick={clear} className="text-[14px] font-medium text-graphite hover:text-ink">Очистити все</button>}
        </div>
        {!list.length ? (
          <div className="rounded-2xl bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <p className="font-display text-[20px] font-medium">Тут поки порожньо</p>
            <p className="mt-2 text-graphite">Натисніть «Порівняти» на сторінці товару, щоб додати до 4 товарів і побачити їхні характеристики поруч.</p>
            <Link href="/catalog" className="mt-5 inline-flex h-11 items-center rounded-xl bg-temper px-5 font-semibold text-white hover:bg-temper-deep">Перейти в каталог</Link>
          </div>
        ) : !rows ? <div className="h-80 animate-pulse rounded-2xl bg-paper" /> : (
          <div className="overflow-x-auto rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <table className="w-full min-w-[640px] border-collapse text-[14.5px]">
              <thead>
                <tr>
                  <th className="w-[180px]" />
                  {rows.map((r) => {
                    const k = `${r.d}:${r.it.c}`;
                    const img = ex[k]?.i[0];
                    return (
                      <th key={k} className="p-4 text-left align-top font-normal">
                        <div className="relative">
                          <button onClick={() => toggle(k)} aria-label="Прибрати з порівняння" className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-full bg-paper text-graphite hover:text-ink">×</button>
                          <Link href={itemHref(r.d, r.it)} className="block">
                            <span className="grid aspect-square w-full max-w-[200px] place-items-center rounded-xl bg-white">{img ? <img src={img} alt="" className="h-full w-full object-contain p-3" /> : <span className="text-[13px] text-graphite">Фото незабаром</span>}</span>
                            <span className="mt-3 block font-semibold leading-snug hover:text-temper">{describe(r.it, techCat(r.d).name, r.d).name || shortName(r.it.n)}</span>
                          </Link>
                          {r.it.p > 0 && <button onClick={() => openQuickOrder(lineOf(r.it, r.d, img))} className="mt-3 h-10 w-full rounded-xl bg-temper px-3 text-[14px] font-semibold text-white hover:bg-temper-deep">Купити в 1 клік</button>}
                          <Link href={techHref(r.d, r.it.s)} className="mt-2 block text-[13.5px] font-medium text-temper hover:underline">Схожі товари →</Link>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {[...base.map(([n, f]) => [n, rows.map(f)] as const), ...names.map((n) => [n, rows.map((r) => val(`${r.d}:${r.it.c}`, n))] as const)].map(([n, vs]) => {
                  const differ = new Set(vs).size > 1;
                  return (
                    <tr key={n} className="border-t border-rule">
                      <th scope="row" className="p-4 text-left align-top text-[13.5px] font-medium text-graphite">{n}</th>
                      {vs.map((v, i) => <td key={i} className={`p-4 align-top ${differ ? "font-semibold" : ""}`}>{v}</td>)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {rows && rows.length > 0 && <p className="mt-3 text-[13.5px] text-graphite">Жирним виділено характеристики, які відрізняються.</p>}
      </main>
      <Footer />
    </>
  );
}
