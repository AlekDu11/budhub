"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { products, minPrice } from "@/lib/data";
import { Profile } from "./Profile";
import { Price } from "./Price";

export function HeroSearch() {
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return products.filter((p) => (p.name + " " + p.grades + " " + p.category + " " + p.sizes.map((x) => x.label).join(" ")).toLowerCase().includes(s)).slice(0, 5);
  }, [q]);
  return (
    <div className="relative max-w-[600px]">
      <label htmlFor="hero-q" className="sr-only">Пошук по каталогу</label>
      <div className="flex items-center gap-2 rounded-full border border-rule bg-card p-1.5 pl-5 shadow-[0_1px_0_rgba(21,24,28,.04)] focus-within:border-ink">
        <svg viewBox="0 0 20 20" className="h-5 w-5 flex-none text-mist" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" /></svg>
        <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Труба 57, арматура А500, мінвата…" className="h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-mist" autoComplete="off" />
        <Link href={`/catalog${q ? `?q=${encodeURIComponent(q)}` : ""}`} className="flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-white hover:bg-temper">Знайти</Link>
      </div>
      {hits.length > 0 && (
        <ul className="absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border border-rule bg-card shadow-[0_24px_48px_-12px_rgba(21,24,28,.18)]">
          {hits.map((p) => (
            <li key={p.slug}>
              <Link href={`/product/${p.slug}`} className="flex items-center gap-4 px-4 py-3 hover:bg-paper">
                <span className="grid h-11 w-12 flex-none place-items-center rounded-lg bg-paper text-ink"><Profile kind={p.profile} dims={false} className="h-9 w-10" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{p.name}</span>
                  <span className="block truncate text-[13px] text-graphite">{p.grades}</span>
                </span>
                <Price value={minPrice(p)} unit={p.unit} size="sm" from plain />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
