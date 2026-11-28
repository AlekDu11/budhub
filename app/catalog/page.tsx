"use client";
import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ph, P } from "@/lib/photos";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { useAuth } from "@/components/auth";
import { directions, products, type Direction } from "@/lib/data";

function Catalog() {
  const sp = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const d = (sp.get("d") as Direction | null) ?? null;
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cat, setCat] = useState<string | null>(null);
  const [onlyStock, setOnlyStock] = useState(true);

  const dir = directions.find((x) => x.id === d);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!d || p.direction === d) &&
        (!cat || p.category === cat) &&
        (!onlyStock || p.sizes.some((x) => x.stock > 0)) &&
        (!s || (p.name + " " + p.grades + " " + p.category).toLowerCase().includes(s)),
    );
  }, [d, cat, q, onlyStock]);
  const cats = Array.from(new Set(products.filter((p) => !d || p.direction === d).map((p) => p.category)));

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-10 md:px-8">
      <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Каталог{dir ? ` / ${dir.short}` : ""}</nav>
      <div className="relative isolate mt-4 overflow-hidden rounded-[28px] bg-ink px-7 py-10 text-white md:px-10 md:py-14">
        <Image src={ph(dir ? dir.photo : P.warehouse, 1600)} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-50" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(21,24,28,.85),rgba(21,24,28,.2))]" />
        <h1 className="font-display text-[clamp(34px,4vw,54px)] font-semibold leading-none tracking-[-0.035em]">{dir ? dir.title : "Каталог"}</h1>
        <p className="mt-4 max-w-[56ch] text-[17px] text-white/80">{dir ? dir.text : "Металопрокат, фасадні й покрівельні матеріали з наявності на трьох складах."}</p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {[{ id: null, short: "Усі компанії" }, ...directions.map((d, i) => ({ ...d, short: `Компанія ${i + 1}: ${d.short}` }))].map((x) => (
          <button
            key={x.id ?? "all"}
            onClick={() => { setCat(null); router.replace(x.id ? `/catalog?d=${x.id}` : "/catalog"); }}
            className={`h-11 rounded-full px-5 text-[15px] font-medium ${d === x.id ? "bg-ink text-white" : "border border-rule bg-card hover:border-ink"}`}
          >
            {x.short}
          </button>
        ))}
      </div>

      {!user && (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl bg-temper-soft px-5 py-4">
          <p className="min-w-[260px] flex-1 text-[15px] text-temper-deep">Зараз ви бачите орієнтовні ціни. Після реєстрації — точна ціна, залишки по складах і ваша знижка.</p>
          <Link href="/register" className="rounded-full bg-temper px-5 py-2.5 text-[15px] font-medium text-white hover:bg-temper-deep">Відкрити ціни</Link>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-6">
          <div>
            <label htmlFor="cq" className="text-[14px] font-medium">Пошук</label>
            <input id="cq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Назва, марка, розмір" className="mt-2 h-11 w-full rounded-xl border border-rule bg-card px-4 text-[15px] outline-none focus:border-ink" />
          </div>
          <div>
            <div className="text-[14px] font-medium">Категорія</div>
            <div className="mt-2 flex flex-wrap gap-1.5 lg:flex-col lg:items-start">
              <button onClick={() => setCat(null)} className={`rounded-lg px-3 py-2 text-[15px] ${!cat ? "bg-card font-medium shadow-[inset_0_0_0_1px_var(--color-ink)]" : "text-graphite hover:text-ink"}`}>Усі</button>
              {cats.map((c) => (
                <button key={c} onClick={() => setCat(c)} className={`rounded-lg px-3 py-2 text-[15px] ${cat === c ? "bg-card font-medium shadow-[inset_0_0_0_1px_var(--color-ink)]" : "text-graphite hover:text-ink"}`}>{c}</button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-3 text-[15px]">
            <input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} className="h-4 w-4 accent-[var(--color-temper)]" /> Тільки в наявності
          </label>
          <div>
            <label htmlFor="reg" className="text-[14px] font-medium">Регіон доставки</label>
            <select id="reg" className="mt-2 h-11 w-full rounded-xl border border-rule bg-card px-3 text-[15px]">
              {["Київ", "Львів", "Одеса", "Дніпро", "Харків", "Вінниця", "Запоріжжя"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="rounded-2xl border border-dashed border-mist p-5">
            <div className="font-display text-[17px] font-medium">Є кошторис?</div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-graphite">Завантажте файл, і менеджер порахує все замовлення з наявності.</p>
            <Link href="/register" className="mt-3 inline-block text-[14px] font-medium text-temper hover:underline">Надіслати кошторис</Link>
          </div>
        </aside>

        <section>
          <div className="mb-4 text-[14px] text-graphite">{list.length} позицій</div>
          {list.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p) => <ProductCard key={p.slug} p={p} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-rule bg-card p-10 text-center">
              <p className="font-display text-[20px] font-medium">Нічого не знайшли за «{q}»</p>
              <p className="mt-2 text-[15px] text-graphite">Спробуйте іншу назву або марку сталі. Або напишіть менеджеру: знайдемо під замовлення.</p>
              <button onClick={() => setQ("")} className="mt-5 rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-white">Очистити пошук</button>
            </div>
          )}
        </section>
      </div>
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
