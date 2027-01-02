import Link from "@/components/L";
import type { Lang } from "@/lib/lang";
import { RU } from "@/lib/ru";
import { ruSection } from "@/lib/server/ruTr";
import { catItems, liveMeta } from "@/lib/serverData";
import { techCat, techHref, type TechId } from "@/lib/tech";
import { itemHref } from "@/lib/seo";
import { searchTitle } from "@/lib/title";
import { CAT_TEXTS } from "@/lib/catTexts";
import { CAT_TEXTS_RU } from "@/lib/catTextsRu";
import { subFacets, facetHref } from "@/lib/server/facetData";
import { facetName } from "@/lib/facets";

const SITE = "https://www.diyatorg.com";
const fmt = (n: number) => n.toLocaleString("uk-UA").replace(/\s/g, "\u00a0");
const models = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "моделі" : "моделей");

/**
 * Rendered on the server under the catalog grid: the facts of this section or subcategory, a price list of its
 * products and links to neighbouring subcategories. The grid above loads in the browser, so without this block
 * Google sees a section page with no products in it. Every number here comes from today's catalog.
 */
export async function CatalogSeo({ d, sub, lang = "uk" }: { d: TechId; sub?: string; lang?: Lang }) {
  const c = techCat(d);
  const r = lang === "ru";
  const tr = (uk: string) => (r ? RU[uk] ?? uk : uk);
  const ruN = r ? (await ruSection(d).catch(() => null)) ?? {} : {};
  const title = (x: { c: number; n: string; b: string }) => ruN[String(x.c)]?.[0] || searchTitle(x.n, x.b);
  const mdl = (n: number) => (r ? (n % 10 === 1 && n % 100 !== 11 ? "модель" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "модели" : "моделей") : models(n));
  const all = (await catItems(d).catch(() => null)) ?? [];
  if (!all.length) return null;
  const meta = await liveMeta().catch(() => null);
  const pool = sub ? all.filter((x) => x.s === sub) : all;
  if (!pool.length) return null;
  const name = tr(sub || c.name);
  const cName = tr(c.name);
  const inStock = pool.filter((x) => x.q > 0);
  const priced = inStock.map((x) => x.sp || x.p).filter((v) => v > 0);
  const lo = priced.length ? Math.min(...priced) : 0, hi = priced.length ? Math.max(...priced) : 0;
  const brandCount = new Map<string, number>();
  for (const x of pool) if (x.b) brandCount.set(x.b, (brandCount.get(x.b) ?? 0) + 1);
  const brands = [...brandCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([b]) => b);
  // subcategory: in stock first, then by price (what a buyer compares); section: the best-stocked models of each
  // subcategory in turn, so the list shows generators and inverters rather than the cheapest relays
  const byPrice = (a: typeof pool[number], b: typeof pool[number]) => Number(b.q > 0) - Number(a.q > 0) || (a.sp || a.p) - (b.sp || b.p);
  let top = pool.filter((x) => x.p > 0).sort(byPrice).slice(0, 24);
  if (!sub) {
    const groups = c.subs.map((sb) => pool.filter((x) => x.s === sb.n && x.p > 0 && x.q > 0).sort((a, b) => b.q - a.q)).filter((g) => g.length);
    top = [];
    for (let i = 0; top.length < 24 && groups.some((g) => g[i]); i++) for (const g of groups) if (g[i] && top.length < 24) top.push(g[i]);
  }
  const counts = new Map<string, number>();
  for (const x of all) counts.set(x.s, (counts.get(x.s) ?? 0) + 1);
  const subs = c.subs.filter((s) => counts.get(s.n) && s.n !== sub);
  const facets = sub ? (await subFacets(d, sub).catch(() => null))?.facets ?? [] : [];
  const date = meta?.updated ? (r ? ` (на ${meta.updated})` : ` (станом на ${meta.updated})`) : "";
  // questions buyers ask before ordering; every answer is today's data or how we actually deliver and take payment
  const faq: [string, string][] = r ? [
    ...(sub && lo ? [[`Сколько стоят ${name.toLowerCase()}?`, `Модели в наличии стоят от ${fmt(lo)} до ${fmt(hi)} грн${date}. Цены обновляются ежедневно по каталогу поставщика.`] as [string, string]] : []),
    ...(brands.length ? [[`Какие бренды есть в разделе «${name}»?`, `${brands.join(", ")}. Всего ${pool.length} ${mdl(pool.length)}, из них ${inStock.length} в наличии.`] as [string, string]] : []),
    ["Как вы доставляете?", "Новой Почтой по всей Украине: в отделение, почтомат или курьером; также САТ. В Киеве можно забрать со склада по предварительной договоренности."],
    ["Как можно оплатить?", "Наложенным платежом при получении или безналично по счету с НДС для ФЛП и компаний."],
    ["Есть ли оптовые цены?", "Да. Зарегистрируйтесь как предприниматель или оставьте заявку: менеджер предложит цену под ваш объем и выставит счет."],
  ] : [
    ...(sub && lo ? [[`Скільки коштують ${name.toLowerCase()}?`, `Моделі в наявності коштують від ${fmt(lo)} до ${fmt(hi)} грн${date}. Ціни оновлюються щодня з каталогу постачальника.`] as [string, string]] : []),
    ...(brands.length ? [[`Які бренди є в розділі «${name}»?`, `${brands.join(", ")}. Усього ${pool.length} ${models(pool.length)}, з них ${inStock.length} в наявності.`] as [string, string]] : []),
    ["Як ви доставляєте?", "Новою Поштою по всій Україні: на відділення, у поштомат або кур'єром; також САТ. У Києві можна забрати зі складу за попередньою домовленістю."],
    ["Як можна оплатити?", "Накладеним платежем при отриманні або безготівково за рахунком з ПДВ для ФОП і компаній."],
    ["Чи є оптові ціни?", "Так. Зареєструйтеся як підприємець або залиште заявку: менеджер запропонує ціну під ваш обсяг і виставить рахунок."],
  ];
  const ld = [
    { "@context": "https://schema.org", "@type": "ItemList", name, itemListElement: top.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + itemHref(d, x), name: title(x) })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [[tr("Головна"), r ? "/ru" : "/"], [tr("Каталог"), "/catalog"], [cName, techHref(d)], ...(sub ? [[name, techHref(d, sub)]] : [])].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + (r && u !== "/ru" ? "/ru" + u : u) })) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <section aria-labelledby="cat-facts" className="mx-auto max-w-[1440px] px-5 pb-12 md:px-8">
      <div className="border-t border-rule pt-8">
        <h2 id="cat-facts" className="font-display text-[18px] font-semibold md:text-[20px]">{r ? `О разделе «${name}»` : `Про розділ «${name}»`}</h2>
        <p className="mt-2 max-w-[820px] text-[14.5px] leading-relaxed text-graphite">
          {r ? <>
            В каталоге DIYA TORG {pool.length} {mdl(pool.length)} в разделе «{name}»{brands.length ? `: ${brands.join(", ")}` : ""}.
            {" "}{inStock.length ? `${inStock.length} ${mdl(inStock.length)} в наличии${lo && sub ? `, цены от ${fmt(lo)} до ${fmt(hi)} грн` : ""}.` : "Сейчас товары доступны под заказ."}
            {" "}Цены и остатки обновляются ежедневно{date}. Доставка Новой Почтой по всей Украине, оплата при получении или по счету с НДС; для предпринимателей оптовые цены.
          </> : <>
            У каталозі DIYA TORG {pool.length} {models(pool.length)} у розділі «{name}»{brands.length ? `: ${brands.join(", ")}` : ""}.
            {" "}{inStock.length ? `${inStock.length} ${models(inStock.length)} є в наявності${lo && sub ? `, ціни від ${fmt(lo)} до ${fmt(hi)} грн` : ""}.` : "Зараз товари доступні під замовлення."}
            {" "}Ціни й залишки оновлюються щодня{date}. Доставка Новою Поштою по всій Україні, оплата при отриманні або за рахунком з ПДВ; для підприємців оптові ціни.
          </>}
        </p>
        {sub && (r ? CAT_TEXTS_RU : CAT_TEXTS)[`${d}|${sub}`] && (
          <div className="mt-5 max-w-[820px] space-y-3 text-[15px] leading-relaxed">
            {(r ? CAT_TEXTS_RU : CAT_TEXTS)[`${d}|${sub}`].map((t) => <p key={t}>{t}</p>)}
          </div>
        )}
        {/* the price list stays in the page for search engines and for people who want it, folded by default */}
        <details className="group mt-5 max-w-[980px] rounded-2xl bg-card px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-rule)]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14.5px] font-medium marker:hidden">
            <span>{r ? `Цены и наличие: ${top.length} ${mdl(top.length)}` : `Ціни й наявність: ${top.length} ${models(top.length)}`}</span>
            <span aria-hidden className="text-graphite transition-transform group-open:rotate-180">⌄</span>
          </summary>
          <table className="mt-2 w-full text-[14px]">
            <caption className="pb-2 text-left text-[13px] text-graphite">{r ? "Цены на" : "Ціни на"} {name.toLowerCase()}{meta?.updated ? (r ? ` на ${meta.updated}` : ` станом на ${meta.updated}`) : ""}</caption>
            <thead><tr className="border-b border-rule text-left text-[12.5px] text-graphite"><th className="py-2 pr-3 font-medium">Товар</th><th className="py-2 pr-3 text-right font-medium">{tr("Ціна, грн")}</th><th className="hidden py-2 text-right font-medium sm:table-cell">{tr("Наявність")}</th></tr></thead>
            <tbody>
              {top.map((x) => (
                <tr key={x.c} className="border-b border-rule-soft last:border-0">
                  <td className="py-2 pr-3"><Link href={itemHref(d, x)} className="hover:text-temper">{title(x)}</Link><span className={`block text-[12.5px] sm:hidden ${x.q > 0 ? "text-ok" : "text-warn"}`}>{tr(x.q > 0 ? "є в наявності" : "під замовлення")}</span></td>
                  <td className="tnum whitespace-nowrap py-2 pr-3 text-right align-top font-semibold sm:pr-3">{fmt(x.sp || x.p)}</td>
                  <td className={`hidden py-2 text-right sm:table-cell ${x.q > 0 ? "text-ok" : "text-warn"}`}>{tr(x.q > 0 ? "є в наявності" : "під замовлення")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        {facets.length > 0 && (
          <nav aria-label={`${tr("Підбірки")}: ${name}`} className="mt-6">
            <h3 className="text-[15px] font-semibold">{tr("Підбірки")}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">{facets.map((f) => <li key={f.slug}><Link href={facetHref(d, sub!, f)} className="inline-flex rounded-full bg-paper px-3 py-1.5 text-[13.5px] hover:text-temper">{facetName(name, f, lang)}</Link></li>)}</ul>
          </nav>
        )}
        <div className="mt-6">
          <h3 className="text-[15px] font-semibold">{tr("Часті питання")}</h3>
          <div className="mt-2 divide-y divide-rule-soft">
            {faq.map(([q, a]) => (
              <details key={q} className="group py-2.5">
                <summary className="cursor-pointer list-none text-[14.5px] font-medium marker:hidden">{q}</summary>
                <p className="mt-1.5 text-[14px] leading-relaxed text-graphite">{a}</p>
              </details>
            ))}
          </div>
        </div>
        {subs.length > 0 && (
          <nav aria-label={`${tr("Підкатегорії")}: ${cName}`} className="mt-6">
            <h3 className="text-[15px] font-semibold">{sub ? `${tr("Інше в розділі")} «${cName}»` : tr("Підкатегорії")}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {subs.map((s) => <li key={s.n}><Link href={techHref(d, s.n)} className="inline-flex rounded-full bg-paper px-3 py-1.5 text-[13.5px] hover:text-temper">{tr(s.n)} <span className="ml-1 text-mist">{counts.get(s.n)}</span></Link></li>)}
            </ul>
          </nav>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </section>
  );
}
