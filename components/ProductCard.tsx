"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { badgesOf, codeOf, fmt, minPrice, oldPriceOf, withDiscount, type Badge, type Product } from "@/lib/data";
import { ph } from "@/lib/photos";
import { useAuth } from "./auth";
import { Ico, I } from "./Icons";

const tone: Record<Badge["kind"], string> = {
  sale: "bg-temper text-white",
  top: "bg-ink text-white",
  new: "bg-[#E8F7EE] text-leaf",
};

export function Badges({ p, className = "" }: { p: Product; className?: string }) {
  const b = badgesOf(p);
  if (!b.length) return null;
  return (
    <span className={`flex flex-col items-start gap-1 ${className}`}>
      {b.map((x) => <span key={x.text} className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${tone[x.kind]}`}>{x.text}</span>)}
    </span>
  );
}

export function ProductCard({ p }: { p: Product; badge?: string }) {
  const { user, addToCart } = useAuth();
  const [fav, setFav] = useState(false);
  const [added, setAdded] = useState(false);
  const price = minPrice(p);
  const old = oldPriceOf(p, price);
  const inStock = p.sizes.some((s) => s.stock > 0);
  const many = p.sizes.length > 1;
  const href = `/product/${p.slug}`;
  return (
    <article className="group relative flex flex-col rounded-2xl bg-card p-3 shadow-[inset_0_0_0_1px_var(--color-rule)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-rule),0_18px_40px_-22px_rgba(14,17,22,.45)]">
      <Link href={href} className="relative block aspect-square overflow-hidden rounded-xl bg-paper" tabIndex={-1} aria-hidden="true">
        <Image src={ph(p.photo, 600)} alt="" fill sizes="(min-width:1280px) 280px, (min-width:640px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.05]" />
      </Link>
      <Badges p={p} className="pointer-events-none absolute left-5 top-5" />
      <button onClick={() => setFav(!fav)} aria-pressed={fav} aria-label="В обране" className={`absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-white/90 backdrop-blur ${fav ? "text-temper" : "text-graphite hover:text-ink"}`}>
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={I.heart} /></svg>
      </button>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <div className="flex items-center justify-between gap-2 text-[12px] text-mist">
          <span className="tnum">Код {codeOf(p)}</span>
          <span className={`flex items-center gap-1 font-medium ${inStock ? "text-ok" : "text-warn"}`}><span className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-ok" : "bg-warn"}`} />{inStock ? "Є в наявності" : "Під замовлення"}</span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 min-h-[42px] text-[15px] font-semibold leading-snug">
          <Link href={href} className="hover:text-temper">{p.name}</Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-[12.5px] text-graphite">{p.grades}</p>
        {p.kgm && <p className="tnum mt-1 text-[12.5px] text-graphite">≈ {fmt(Math.round((price * p.kgm) / 100) / 10)} грн/м · {String(p.kgm).replace(".", ",")} кг/м</p>}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            {user ? (
              <>
                <div className="tnum text-[12.5px] text-mist line-through">{fmt(price)} грн</div>
                <div className="tnum font-display text-[21px] font-semibold leading-none tracking-[-0.02em] text-leaf">{many && <span className="text-[13px] font-medium">від </span>}{fmt(withDiscount(price))}<span className="ml-1 text-[12.5px] font-normal text-graphite">грн/{p.unit}</span></div>
              </>
            ) : (
              <>
                {old ? <div className="tnum text-[12.5px] text-mist line-through">{fmt(old)} грн</div> : <div className="h-[18px]" />}
                <div className={`tnum font-display text-[21px] font-semibold leading-none tracking-[-0.02em] ${old ? "text-temper" : ""}`}>{many && <span className="text-[13px] font-medium">від </span>}{fmt(price)}<span className="ml-1 text-[12.5px] font-normal text-graphite">грн/{p.unit}</span></div>
                <Link href="/register" className="tnum mt-1.5 inline-block rounded-md bg-leaf-soft px-1.5 py-0.5 text-[11.5px] font-semibold text-leaf hover:bg-[#CDEBDA]">{fmt(withDiscount(price))} грн з реєстрацією</Link>
              </>
            )}
          </div>
          <button onClick={() => { addToCart(); setAdded(true); }} aria-label={added ? "Додано в кошик" : `Додати в кошик: ${p.name}`} className={`grid h-11 w-11 flex-none place-items-center rounded-xl text-white transition-colors ${added ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}>
            {added ? <Ico d="M5 12l5 5 9-10" /> : <Ico d={I.cart} />}
          </button>
        </div>
      </div>
    </article>
  );
}
