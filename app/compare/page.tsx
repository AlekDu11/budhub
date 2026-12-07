"use client";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/components/auth";
import { useItemsFor, useMedia, shortName, RealPrice, lineOf } from "@/components/RealCatalog";
import { DirIcon, Ico, I } from "@/components/Icons";

export default function Page() {
  const { cmp, toggleCmp, addToCart } = useAuth();
  const all = useItemsFor(cmp.map((k) => k.split(":")[0]));
  const { get, url } = useMedia();
  const list = all ? all.filter((x) => cmp.includes(`${x.d}:${x.it.c}`)) : null;
  const rows = list ? Array.from(new Set(list.flatMap((x) => (get(x.it.c)?.ch ?? []).map(([k]) => k)))) : [];
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Порівняння</nav>
        <h1 className="mb-6 mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Порівняння товарів</h1>
        {!list ? <div className="h-[300px] animate-pulse rounded-[24px] bg-rule-soft" /> : !list.length ? (
          <div className="rounded-2xl bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <p className="font-display text-[20px] font-medium">Список порівняння порожній</p>
            <p className="mt-2 text-[15px] text-graphite">На сторінці товару натисніть «Порівняти», щоб додати його сюди.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[22px] bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <table className="w-full min-w-[640px] text-[14px]">
              <thead>
                <tr>
                  <th className="w-48 p-4 text-left align-bottom text-[13px] font-medium text-graphite">{list.length} товари</th>
                  {list.map(({ it, d }) => {
                    const md = get(it.c);
                    return (
                      <th key={d + it.c} className="min-w-[200px] p-4 text-left align-top font-normal">
                        <div className="relative">
                          <button onClick={() => toggleCmp(`${d}:${it.c}`)} aria-label="Прибрати з порівняння" className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-full bg-paper text-graphite hover:text-ink"><Ico d={I.close} className="h-4 w-4" /></button>
                          <Link href={`/item?d=${d}&c=${it.c}`} className="grid h-32 place-items-center">{md ? <img src={url(md.i[0])} alt="" className="max-h-32 object-contain" /> : <DirIcon id={d} className="h-12 w-12 text-temper/60" />}</Link>
                          <Link href={`/item?d=${d}&c=${it.c}`} className="mt-2 line-clamp-2 block text-[14.5px] font-semibold hover:text-temper">{shortName(it.n)}</Link>
                          <div className="mt-2"><RealPrice it={it} /></div>
                          <button onClick={() => addToCart(lineOf(it, d, md ? url(md.i[0]) : undefined))} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-temper text-[14px] font-semibold text-white hover:bg-temper-deep"><Ico d={I.cart} className="h-4 w-4" />В кошик</button>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-soft">
                {[["Код товару", (x: (typeof list)[number]) => String(x.it.c)], ["Бренд", (x: (typeof list)[number]) => x.it.b], ["Категорія", (x: (typeof list)[number]) => x.it.s]].map(([k, f]) => (
                  <tr key={k as string}><td className="p-4 text-graphite">{k as string}</td>{list.map((x) => <td key={x.d + x.it.c} className="p-4 font-medium">{(f as (y: typeof x) => string)(x)}</td>)}</tr>
                ))}
                {rows.map((k) => (
                  <tr key={k}><td className="p-4 text-graphite">{k}</td>{list.map((x) => <td key={x.d + x.it.c} className="p-4 font-medium">{get(x.it.c)?.ch.find((c) => c[0] === k)?.[1] ?? "—"}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
