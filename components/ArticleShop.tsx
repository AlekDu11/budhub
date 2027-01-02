import Link from "next/link";
import { catItemsOrLocal, media } from "@/lib/serverData";
import { techHref, type TechId } from "@/lib/tech";
import { itemHref } from "@/lib/seo";
import { searchTitle } from "@/lib/title";

/** Which subcategories each advice article is about: its shelf shows the best-stocked models of them. */
export const ARTICLE_SHOP: Record<string, [TechId, string[]]> = {
  "invertornyi-generator-porivnyannya-modelei": ["gen", ["Інверторні генератори"]],
  "yak-obraty-generator-dlya-domu": ["gen", ["Інверторні генератори", "Бензинові генератори", "Дизельні генератори"]],
  "kalkulyator-potuzhnosti-generatora": ["gen", ["Бензинові генератори", "Інверторні генератори", "Зарядні станції"]],
  "zaryadna-stantsiya-chy-generator": ["gen", ["Зарядні станції", "Інверторні генератори"]],
  "maslyanyi-obigrivach-chy-konvektor": ["climate", ["Обігрівачі", "Конвектори"]],
  "nasos-dlya-domu-i-dachi-yak-obraty": ["water", ["Насосні станції", "Дренажні насоси", "Вібраційні насоси"]],
  "motokosa-chy-trymer-yak-obraty": ["garden", ["Мотокоси", "Електрокоси і тримери"]],
  "akumulyatornyi-instrument-yak-obraty": ["tools", ["Дрилі", "Гайковерти"]],
};
const fmt = (n: number) => n.toLocaleString("uk-UA").replace(/\s/g, "\u00a0");

/** Server-rendered shelf of products in stock under an article: real links from the advice to what it recommends. */
export async function ArticleShop({ slug }: { slug: string }) {
  const cfg = ARTICLE_SHOP[slug];
  if (!cfg) return null;
  const [d, subs] = cfg;
  const items = (await catItemsOrLocal(d).catch(() => null)) ?? [];
  const mAll = (await media().catch(() => null)) ?? {};
  const md = mAll as unknown as Record<string, { i: string[] }>;
  const base = (mAll as { _base?: string })._base ?? "";
  const abs = (u: string) => (u.startsWith("http") || u.startsWith("/") ? u : base + u);
  const groups = subs.map((s) => items.filter((x) => x.s === s && x.q > 0 && x.p > 0).sort((a, b) => Number(!!md[String(b.c)]?.i?.length) - Number(!!md[String(a.c)]?.i?.length) || b.q - a.q));
  const pick: typeof items = [];
  for (let i = 0; pick.length < 8 && groups.some((g) => g[i]); i++) for (const g of groups) if (g[i] && pick.length < 8) pick.push(g[i]);
  if (!pick.length) return null;
  return (
    <section className="mt-12" aria-labelledby="shop-h">
      <h2 id="shop-h" className="font-display text-[clamp(22px,2.4vw,28px)] font-semibold tracking-[-0.02em]">Товари з цієї поради в наявності</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {pick.map((x) => {
          const raw = md[String(x.c)]?.i?.[0];
          const img = raw ? abs(raw) : undefined;
          return (
            <li key={x.c}>
              <Link href={itemHref(d, x)} className="flex h-full flex-col rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-graphite)]">
                <span className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-white">{img ? <img src={img} alt="" loading="lazy" className="h-full w-full object-contain p-2" /> : null}</span>
                <span className="mt-3 line-clamp-3 text-[14.5px] font-medium leading-snug">{searchTitle(x.n, x.b)}</span>
                <span className="tnum mt-auto pt-2 text-[16px] font-semibold">{fmt(x.sp || x.p)} грн</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[14px]">{subs.map((s, i) => <span key={s}>{i ? " · " : ""}<Link href={techHref(d, s)} className="text-temper hover:underline">{s}</Link></span>)}</p>
    </section>
  );
}
