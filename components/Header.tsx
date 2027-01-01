"use client";
import Link from "@/components/L";
import NextLink from "next/link";
import { hasRu, inLang, isRuPath } from "@/lib/lang";
import { COMPANY, hasPhone, phoneHref, phoneText } from "@/lib/company";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth";
import { openCallback } from "@/lib/leadStore";
import { ph } from "@/lib/photos";
import { DirIcon, Ico, I } from "./Icons";
import { useCovers } from "./RealCatalog";
import { SearchBox } from "./Search";
import { techCats, techImg, techHref, subCount, techCount } from "@/lib/tech";
import { T } from "@/components/T";

type MenuCat = { id: string; name: string; short: string; href: string; tech: boolean; subs: { n: string; img?: string; href: string; count?: number }[]; hero?: string; tagline?: string };
export const menuCats: MenuCat[] = [
  ...techCats.map((c) => ({ id: c.id as string, name: c.name, short: c.short, href: techHref(c.id), tech: true, subs: c.subs.filter((x) => subCount(c.id, x.n)).map((x) => ({ n: x.n, img: techImg(x.img), href: techHref(c.id, x.n), count: subCount(c.id, x.n) })) })),
];

export const BRAND = "DIYA TORG";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex flex-none items-center gap-2.5" aria-label={`${BRAND}, на головну`}>
      <span aria-hidden="true" className="flex gap-[3px] font-display text-[17px] font-extrabold leading-none">
        {["D", "I", "Y", "A"].map((ch, i) => (
          <span key={ch} className={`grid h-[30px] w-[24px] place-items-center rounded-[6px] ${i % 2 ? "bg-temper text-white" : light ? "bg-white text-ink" : "bg-ink text-white"}`}>{ch}</span>
        ))}
      </span>
      <span className={`hidden text-[11px] leading-[1.25] sm:block ${light ? "text-white/60" : "text-graphite"}`}>
        <b className={`block text-[13px] font-semibold tracking-[0.01em] ${light ? "text-white" : "text-ink"}`}>torg</b>
        <T>оптово-роздрібний постачальник</T>
      </span>
    </Link>
  );
}

/** Full-screen catalog: categories with icons; tech categories show subcategory tiles with pictures (like budpostach). */
// only one department is sold now; metal, facades and building materials were removed (they had no products)
export const depts = [{ id: "tech", name: "Техніка, інструмент і дім", note: "" }];

function MegaMenu({ onClose }: { onClose: () => void }) {
  const [dept, setDept] = useState("tech");
  const cover = useCovers();
  const [active, setActive] = useState(menuCats.findIndex((c) => c.id === "transport"));
  const [open, setOpen] = useState<number | null>(null);
  const list = dept === "tech" ? menuCats.filter((x) => x.tech) : menuCats.filter((x) => x.id === dept);
  const c = (dept === "tech" ? menuCats[active] : list[0]) ?? menuCats[0];
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-card" role="dialog" aria-modal="true" aria-label="Каталог товарів">
      <div className="flex items-center justify-between border-b border-rule px-5 py-4 md:px-8">
        <span className="flex items-center gap-3 font-display text-[22px] font-semibold tracking-[-0.02em] text-temper"><Ico d={I.grid} className="h-6 w-6" /> <T>Каталог товарів</T></span>
        <button onClick={onClose} aria-label="Закрити каталог" className="grid h-11 w-11 place-items-center rounded-full bg-paper hover:bg-rule-soft"><Ico d={I.close} /></button>
      </div>
      <div className="border-b border-rule bg-card">
        <div className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-3 [scrollbar-width:none] md:px-6" role="tablist" aria-label="Відділи">
          {depts.map((x) => (
            <button key={x.id} role="tab" aria-selected={dept === x.id} onMouseEnter={() => setDept(x.id)} onFocus={() => setDept(x.id)} onClick={() => setDept(x.id)}
              className={`-mb-px flex flex-none items-center gap-2 border-b-[3px] px-4 py-3.5 text-[16px] font-semibold ${dept === x.id ? "border-temper text-temper" : "border-transparent text-graphite hover:text-ink"}`}>
              <DirIcon id={(x.id === "tech" ? "tools" : x.id) as "agro"} className="h-5 w-5" /><T>{x.name}</T>
              {x.note ? <span className="rounded-full bg-leaf-soft px-2 py-0.5 text-[11.5px] font-semibold text-leaf">{x.note}</span> : <span className="tnum text-[12.5px] font-normal text-mist">{techCats.reduce((a, t) => a + techCount(t.id), 0)}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className={`mx-auto grid w-full max-w-[1280px] flex-1 overflow-y-auto lg:overflow-hidden ${dept === "tech" ? "lg:grid-cols-[320px_1fr]" : ""}`}>
        <nav className={`border-rule bg-paper py-3 lg:overflow-y-auto lg:border-r ${dept === "tech" ? "" : "lg:hidden"}`}>
          {list.map((x) => { const i = menuCats.indexOf(x); return (
            <div key={x.id}>
              <div className={`flex items-center ${i === active ? "lg:bg-card" : ""}`}>
                <Link href={x.href} onClick={onClose} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className={`flex flex-1 items-center gap-3.5 px-5 py-3 text-[15.5px] font-semibold md:px-7 ${i === active ? "lg:text-temper" : ""}`}>
                  <span className={`grid h-11 w-11 flex-none place-items-center overflow-hidden rounded-xl bg-white shadow-[inset_0_0_0_1px_var(--color-rule-soft)] ${i === active ? "ring-2 ring-temper" : ""}`}>{x.tech && cover(x.id) ? <img src={cover(x.id)} alt="" className="h-full w-full object-contain p-1" /> : <DirIcon id={x.id as "agro"} className="text-ink" />}</span>
                  <span className="leading-tight"><T>{x.name}</T>{x.tech && <span className="tnum block text-[12px] font-normal text-mist">{techCount(x.id)} <T>товарів</T></span>}</span>
                </Link>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-label={`Підкатегорії: ${x.name}`} className="mr-3 grid h-10 w-10 place-items-center rounded-full hover:bg-rule-soft lg:hidden">
                  <Ico d={open === i ? I.minus : I.plus} />
                </button>
                <span className="mr-5 hidden text-mist lg:block"><Ico d={I.chev} className="h-4 w-4" /></span>
              </div>
              {(open === i || dept !== "tech") && (
                <ul className="grid grid-cols-3 gap-2 px-5 pb-4 sm:grid-cols-4 lg:hidden">
                  {x.subs.slice().sort((a, b) => (x.tech ? Number(!!(b.img || cover(x.id, b.n))) - Number(!!(a.img || cover(x.id, a.n))) : 0)).map((sb) => { const im = sb.img || (x.tech ? cover(x.id, sb.n) : ""); return (
                    <li key={sb.n}><Link href={sb.href} onClick={onClose} className="flex h-full flex-col items-center rounded-xl bg-card p-2 text-center shadow-[inset_0_0_0_1px_var(--color-rule-soft)]">
                      <span className="grid h-14 w-full place-items-center">{im ? <img src={im} alt="" loading="lazy" className="max-h-14 max-w-full object-contain" /> : <DirIcon id={x.id as "agro"} className="h-8 w-8 text-temper/60" />}</span>
                      <span className="mt-1.5 text-[12.5px] font-medium leading-tight"><T>{sb.n}</T></span>
                    </Link></li>
                  ); })}
                </ul>
              )}
            </div>
          ); })}
          <div className="mt-3 flex flex-wrap gap-2 border-t border-rule px-5 pt-4 md:px-7">
            {[["/promo", "Акції", "promo"], ["/new", "Новинки", "new"]].map(([h, t, ic]) => (
              <Link key={t} href={h} onClick={onClose} className="flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-[15px] font-semibold shadow-[inset_0_0_0_1px_var(--color-rule)] hover:text-temper">
                <DirIcon id={ic as "promo"} className="h-4 w-4" /> {t}
              </Link>
            ))}
          </div>
        </nav>
        <div className="hidden p-8 lg:block lg:overflow-y-auto">
          <Link href={c.href} onClick={onClose} className="font-display text-[26px] font-semibold tracking-[-0.025em] hover:text-temper"><T>{c.name}</T></Link>
          {c.tech && c.subs.every((sb) => !sb.img && !cover(c.id, sb.n)) ? (
            <ul className="mt-6 columns-2 gap-8 text-[15px] xl:columns-3">
              {c.subs.map((sb) => (
                <li key={sb.n} className="break-inside-avoid">
                  <Link href={sb.href} onClick={onClose} className="flex items-baseline justify-between gap-3 rounded-lg py-1.5 text-graphite hover:text-temper">
                    <span><T>{sb.n}</T></span><span className="tnum text-[12.5px] text-mist">{sb.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : c.tech ? (
            <ul className="mt-6 grid grid-cols-3 gap-3 xl:grid-cols-4">
              {c.subs.slice().sort((a, b) => Number(!!(b.img || cover(c.id, b.n))) - Number(!!(a.img || cover(c.id, a.n)))).map((sb) => (
                <li key={sb.n}>
                  <Link href={sb.href} onClick={onClose} className="group flex h-full flex-col items-center rounded-2xl p-3 text-center hover:bg-paper">
                    <span className="grid h-24 w-full place-items-center">
                      {sb.img || cover(c.id, sb.n) ? <img src={sb.img || cover(c.id, sb.n)} alt="" loading="lazy" className="max-h-24 max-w-full object-contain transition-transform duration-300 group-hover:scale-105" /> : <DirIcon id={c.id as "agro"} className="h-12 w-12 text-temper/70" />}
                    </span>
                    <span className="mt-2 text-[14.5px] font-semibold leading-tight group-hover:text-temper"><T>{sb.n}</T></span>
                    <span className="tnum text-[12.5px] text-mist">{sb.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 grid grid-cols-[1fr_300px] gap-8">
              <ul className="grid grid-cols-2 content-start gap-x-8 gap-y-1 text-[16px]">
                {c.subs.map((sb) => <li key={sb.n}><Link href={sb.href} onClick={onClose} className="block rounded-lg py-2 text-graphite hover:text-temper"><T>{sb.n}</T></Link></li>)}
              </ul>
              {c.hero && (
                <Link href={c.href} onClick={onClose} className="group relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden rounded-[24px] p-6 text-white">
                  <Image src={ph(c.hero, 700)} alt="" fill sizes="300px" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_30%,rgba(14,17,22,.9))]" />
                  <span className="w-fit rounded-full bg-leaf px-3 py-1 text-[13px] font-semibold"><T>Скоро</T></span>
                  <span className="mt-3 font-display text-[20px] font-semibold leading-tight">{c.tagline?.split(".")[0]}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const quick = [
  { href: "/promo", label: "Акції", tone: "text-[#7CE0A5]" },
  { href: "/new", label: "Новинки", tone: "" },
  { href: "/blog", label: "Поради", tone: "" },
  { href: "/service", label: "Сервіс", tone: "" },
  { href: "/returns", label: "Повернення", tone: "" },
  { href: "/delivery", label: "Доставка і оплата", tone: "" },
  { href: "/contacts", label: "Контакти", tone: "" },
];

/** Phone navigation: five fixed tabs at the bottom, where the thumb reaches. */
function TabBar({ path, onCatalog, cart, user }: { path: string; onCatalog: () => void; cart: number; user: boolean }) {
  const cls = (on: boolean) => `flex flex-1 flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-medium ${on ? "text-temper" : "text-graphite"}`;
  return (
    <nav aria-label="Навігація" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-rule bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <Link href="/" className={cls(path === "/")}><Ico d="M4 11l8-7 8 7v9H4zM10 20v-5h4v5" className="h-6 w-6" /><T>Головна</T></Link>
      <button onClick={onCatalog} className={cls(path.startsWith("/catalog"))}><Ico d={I.menu} className="h-6 w-6" /><T>Каталог</T></button>
      <button onClick={() => window.dispatchEvent(new Event("budhub:assistant"))} className={cls(false)}>
        <span className="-mt-5 grid h-12 w-12 place-items-center rounded-full bg-temper text-white shadow-[0_8px_20px_rgba(35,67,196,.35)]"><Ico d={I.sparkle} className="h-6 w-6" /></span><T>Помічник</T>
      </button>
      <Link href="/cart" className={`relative ${cls(path === "/cart")}`}>
        <Ico d={I.cart} className="h-6 w-6" /><T>Кошик</T>
        {cart > 0 && <span className="tnum absolute left-1/2 top-1 ml-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-leaf px-1 text-[10.5px] font-semibold text-white">{cart}</span>}
      </Link>
      <Link href={user ? "/cabinet" : "/register?login=1"} className={cls(path === "/cabinet" || path === "/register")}><Ico d={I.user} className="h-6 w-6" /><T>{user ? "Кабінет" : "Увійти"}</T></Link>
    </nav>
  );
}

/** UA | RU: the same page in the other language, where the Russian version exists. */
function LangSwitch({ path }: { path: string }) {
  const bare = isRuPath(path) ? path.slice(3) || "/" : path;
  if (!hasRu(bare)) return null;
  const ru = isRuPath(path);
  return (
    <span className="flex items-center gap-1 text-[12.5px] font-semibold">
      <NextLink href={bare} hrefLang="uk" className={ru ? "opacity-60 hover:opacity-100" : "underline"}>UA</NextLink>
      <span className="opacity-40">|</span>
      <NextLink href={inLang(bare, "ru")} hrefLang="ru" className={ru ? "underline" : "opacity-60 hover:opacity-100"}>RU</NextLink>
    </span>
  );
}

export function Header() {
  const { user, cart, favs } = useAuth();
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  useEffect(() => setMenu(false), [path]);
  return (
    <>
      {/* promo strip */}
      <div className="tg-hide hidden bg-leaf text-white md:block">
        <div className="mx-auto flex max-w-[1280px] items-center gap-6 overflow-x-auto whitespace-nowrap px-5 py-2 text-[13.5px] [scrollbar-width:none] font-medium md:px-8">
          <Link href="/register?b2b=1" className="flex items-center gap-2 hover:underline"><span className="rounded bg-white px-1.5 font-semibold text-leaf"><T>Опт</T></span> <T>індивідуальні ціни для підприємців</T></Link>
          <Link href="/promo" className="hover:underline"><T>Акції та розпродаж</T></Link>
          <span className="hidden md:inline"><T>Ціни оновлюються щодня</T></span>
          <span className="hidden lg:inline"><T>Доставка по Києву й Україні</T></span>
          <LangSwitch path={path} />
          {COMPANY.hours && <span className="ml-auto hidden sm:inline">{COMPANY.hours}</span>}
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-ink text-white shadow-[0_1px_0_rgba(255,255,255,.06)]">
        <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-4 py-2 md:gap-6 md:px-8 md:py-3">
          <Logo light />
          <div className="hidden flex-1 md:flex"><SearchBox dark /></div>
          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            <div className="tg-hide mr-2 hidden text-right xl:block">
              {hasPhone() ? <a href={phoneHref()} className="tnum block font-display text-[17px] font-semibold">{phoneText()}</a> : <span className="block font-display text-[15px] font-semibold"><T>Консультація</T></span>}
              <button onClick={() => openCallback()} className="text-[13px] text-[#9DB4FF] hover:underline"><T>Зворотний дзвінок</T></button>
            </div>
            {hasPhone() ? <a href={phoneHref()} aria-label="Подзвонити" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10 md:hidden"><Ico d={I.phone} /></a> : <button onClick={() => openCallback()} aria-label="Замовити дзвінок" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10 md:hidden"><Ico d={I.phone} /></button>}
            {COMPANY.telegram && <a href={COMPANY.telegram} target="_blank" rel="noreferrer" aria-label="Написати в Telegram" className="hidden h-11 w-11 md:grid place-items-center rounded-full hover:bg-white/10"><Ico d={I.tg} /></a>}
            <Link href={user ? "/cabinet" : "/register?login=1"} aria-label={user ? "Кабінет" : "Увійти"} className="hidden h-11 md:flex items-center gap-2 rounded-full px-2.5 hover:bg-white/10">
              <Ico d={I.user} /><span className="hidden text-[14px] font-medium lg:inline">{user ? user.name.split(" ")[0] : <T>Увійти</T>}</span>
            </Link>
            <Link href="/favorites" aria-label={`Обране: ${favs.length}`} className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-white/10 sm:grid">
              <Ico d={I.heart} />
              {favs.length > 0 && <span className="tnum absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-temper px-1 text-[11px] font-semibold">{favs.length}</span>}
            </Link>
            <Link href="/cart" aria-label={`Кошик, товарів: ${cart}`} className="relative hidden h-11 md:grid w-11 place-items-center rounded-full hover:bg-white/10">
              <Ico d={I.cart} />
              <span className="tnum absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-leaf px-1 text-[11px] font-semibold">{cart}</span>
            </Link>
          </div>
        </div>
        <div className="flex px-4 pb-2.5 md:hidden"><SearchBox dark id="hqm" /></div>
        <div className="hidden border-t border-white/[.07] bg-[#161B22] md:block">
          <div className="mx-auto flex max-w-[1280px] items-center gap-2 px-5 py-2 md:px-8">
            <button onClick={() => setMenu(true)} className="flex h-10 flex-none items-center gap-2 rounded-xl bg-temper px-4 text-[15px] font-semibold hover:bg-temper-deep">
              <Ico d={I.menu} /> <T>Каталог товарів</T>
            </button>
            <nav className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto text-[14.5px] text-white/80 [scrollbar-width:none]">

              {quick.map((n) => (
                <Link key={n.label} href={n.href} className={`whitespace-nowrap rounded-lg px-3 py-2 font-medium hover:bg-white/10 hover:text-white ${n.tone}`}><T>{n.label}</T></Link>
              ))}
            </nav>
            {!user && <Link href="/register" className="hidden flex-none rounded-xl bg-leaf px-4 py-2.5 text-[14px] font-semibold hover:brightness-110 sm:block"><T>Оптові ціни</T></Link>}
          </div>
        </div>
      </header>
      {menu && <MegaMenu onClose={() => setMenu(false)} />}
      <TabBar path={path} onCatalog={() => setMenu(true)} cart={cart} user={!!user} />
    </>
  );
}
