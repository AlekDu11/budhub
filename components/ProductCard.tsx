import Link from "next/link";
import Image from "next/image";
import { fmt, minPrice, type Product } from "@/lib/data";
import { ph } from "@/lib/photos";
import { companyOf } from "@/lib/companies";
import { Price } from "./Price";

export function ProductCard({ p, badge }: { p: Product; badge?: string }) {
  const inStock = p.sizes.filter((s) => s.stock > 0).length;
  const c = companyOf(p.direction);
  return (
    <Link href={`/product/${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-rule bg-card transition-[border-color,box-shadow] hover:border-ink hover:shadow-[0_16px_40px_-20px_rgba(21,24,28,.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        <Image src={ph(p.photo, 700)} alt={p.name} fill sizes="(min-width:1280px) 300px, (min-width:640px) 45vw, 90vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        {badge && <span className="absolute left-3 top-3 rounded-full bg-straw px-3 py-1 text-[12.5px] font-semibold text-white">{badge}</span>}
        <span className="absolute bottom-3 left-3 rounded-full px-3 py-1 text-[12.5px] font-semibold text-white" style={{ background: "rgba(21,24,28,.78)" }}>{c.label}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[17px] font-medium leading-snug tracking-[-0.01em]">{p.name}</h3>
        <p className="mt-1 line-clamp-1 text-[13.5px] text-graphite">{p.category}: {p.grades}</p>
        {p.kgm && (
          <p className="tnum mt-2 text-[13px] text-graphite">≈ {fmt(Math.round((minPrice(p) * p.kgm) / 100) / 10)} грн/м, {String(p.kgm).replace(".", ",")} кг/м</p>
        )}
        <p className="mt-3 flex items-center gap-1.5 text-[13px] text-ok">
          <span className="h-1.5 w-1.5 rounded-full bg-ok" /> В наявності {inStock} з {p.sizes.length} розмірів
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <Price value={minPrice(p)} unit={p.unit} from plain />
          <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-paper text-ink transition-colors group-hover:bg-temper group-hover:text-white" aria-hidden="true">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 10h12M11 5l5 5-5 5" /></svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
