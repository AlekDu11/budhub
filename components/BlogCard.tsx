import Link from "@/components/L";
import Image from "next/image";
import { type Post, readMin, postDate } from "@/lib/blog";

export function BlogCard({ p, big }: { p: Post; big?: boolean }) {
  return (
    <Link href={`/blog/${p.slug}`} className={`group flex flex-col overflow-hidden rounded-[22px] bg-card shadow-[inset_0_0_0_1px_var(--color-rule)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-rule),0_10px_30px_-12px_rgba(16,24,40,.25)] ${big ? "md:flex-row" : ""}`}>
      <div className={`relative bg-white ${big ? "aspect-[4/3] md:aspect-auto md:w-1/2" : "aspect-[16/10]"}`}>
        <Image src={p.cover} alt="" fill sizes={big ? "(min-width:768px) 600px, 100vw" : "(min-width:1024px) 400px, 100vw"} className="object-contain p-6 transition-transform duration-300 group-hover:scale-[1.03]" />
      </div>
      <div className={`flex flex-1 flex-col p-5 ${big ? "md:justify-center md:p-9" : ""}`}>
        <p className="text-[13px] font-semibold text-temper">{p.cat.label}</p>
        <h3 className={`mt-1.5 font-display font-semibold tracking-[-0.02em] text-ink group-hover:text-temper ${big ? "text-[clamp(22px,2.4vw,32px)] leading-tight" : "text-[19px] leading-snug"}`}>{p.title}</h3>
        <p className={`mt-2 text-[15px] leading-relaxed text-graphite ${big ? "" : "line-clamp-3"}`}>{p.description}</p>
        <p className="mt-auto pt-4 text-[13.5px] text-mist">{postDate(p.date)} · {readMin(p)} хв читання</p>
      </div>
    </Link>
  );
}
