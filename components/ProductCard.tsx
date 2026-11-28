import Link from "next/link";
import { minPrice, type Product } from "@/lib/data";
import { Profile } from "./Profile";
import { Price } from "./Price";

export function ProductCard({ p }: { p: Product }) {
  const inStock = p.sizes.filter((s) => s.stock > 0).length;
  return (
    <Link href={`/product/${p.slug}`} className="group flex flex-col rounded-2xl border border-rule bg-card p-5 transition-colors hover:border-ink">
      <div className="relative -mx-1 mb-4 grid aspect-[5/4] place-items-center rounded-xl bg-paper text-ink">
        <Profile kind={p.profile} className="h-[78%] w-[78%]" />
        <span className="absolute left-3 top-3 text-[12px] text-graphite">{p.category}</span>
      </div>
      <h3 className="font-display text-[17px] font-medium leading-snug tracking-[-0.01em]">{p.name}</h3>
      <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-graphite">{p.grades}</p>
      <p className="mt-3 flex items-center gap-1.5 text-[13px] text-ok">
        <span className="h-1.5 w-1.5 rounded-full bg-ok" /> {inStock} з {p.sizes.length} розмірів на складі
      </p>
      <div className="mt-auto pt-4">
        <Price value={minPrice(p)} unit={p.unit} from />
      </div>
    </Link>
  );
}
