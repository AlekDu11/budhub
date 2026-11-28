"use client";
import Link from "next/link";
import { minPrice, type Product } from "@/lib/data";
import { Price } from "./Price";
import { useAuth } from "./auth";

export function PriceBoard({ items }: { items: Product[] }) {
  const { user } = useAuth();
  return (
    <div className="overflow-hidden rounded-[28px] border border-rule bg-card">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-6 py-5 md:px-8">
        <div>
          <h2 className="font-display text-[22px] font-medium tracking-[-0.02em]">Ціни на сьогодні</h2>
          <p className="text-[14px] text-graphite">Мінімальна ціна серед складів, оновлено о 09:00</p>
        </div>
        {!user && (
          <Link href="/register" className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[15px] font-medium text-white hover:bg-temper">
            Відкрити точні ціни безкоштовно
          </Link>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="text-[13px] text-graphite">
              <th className="px-6 py-3 font-normal md:px-8">Позиція</th>
              <th className="px-4 py-3 font-normal">Марки</th>
              <th className="px-4 py-3 font-normal">Наявність</th>
              <th className="px-6 py-3 text-right font-normal md:px-8">Ціна</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.slug} className="border-t border-rule-soft hover:bg-paper/60">
                <td className="px-6 py-4 md:px-8"><Link href={`/product/${p.slug}`} className="text-[15.5px] font-medium hover:text-temper">{p.name}</Link></td>
                <td className="max-w-[260px] truncate px-4 py-4 text-[14px] text-graphite">{p.grades}</td>
                <td className="px-4 py-4 text-[14px]"><span className="inline-flex items-center gap-1.5 text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok" />{user ? `${p.sizes.reduce((a, s) => a + s.stock, 0)} ${p.unit}` : "є на складі"}</span></td>
                <td className="px-6 py-4 text-right md:px-8"><Price value={minPrice(p)} unit={p.unit} size="sm" from /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
