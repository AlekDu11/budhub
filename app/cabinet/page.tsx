"use client";
import { itemHref } from "@/lib/seo";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/components/auth";
import { Ico, I } from "@/components/Icons";
import { readOrders, stepOf, ttnOf, STEPS, type Order } from "@/lib/orders";
import { fmt } from "@/lib/data";

type Tab = "orders" | "docs" | "profile" | "tg";
const tabs: [Tab, string, string][] = [["orders", "Мої замовлення", I.cart], ["docs", "Рахунки і документи", I.wallet], ["profile", "Профіль і доставка", I.user]];
const tone = (st: number) => (st >= 5 ? "bg-ok-soft text-ok" : st >= 4 ? "bg-temper-soft text-temper-deep" : st >= 2 ? "bg-warn-soft text-warn" : "bg-rule-soft text-ink");
const date = (t: number) => new Date(t).toLocaleString("uk-UA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function OrderCard({ o, now, open, onToggle }: { o: Order; now: number; open: boolean; onToggle: () => void }) {
  const st = stepOf(o, now);
  return (
    <article className="rounded-[22px] bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
      <button onClick={onToggle} aria-expanded={open} className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 p-5 text-left">
        <span className="tnum font-display text-[18px] font-semibold">№{o.id}</span>
        <span className="text-[14px] text-graphite">{date(o.at)}</span>
        <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${o.status === "cancelled" ? "bg-rule-soft text-graphite" : tone(st)}`}>{o.status === "cancelled" ? "Скасовано" : STEPS[st].t}</span>
        <span className="flex -space-x-2">{o.lines.slice(0, 4).map((l) => <span key={l.c} className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-white ring-2 ring-card">{l.img ? <img src={l.img} alt="" className="h-full w-full object-contain p-0.5" /> : <Ico d={I.cart} className="h-4 w-4 text-mist" />}</span>)}</span>
        <span className="tnum ml-auto font-display text-[18px] font-semibold">{fmt(o.total)} грн</span>
        <Ico d={open ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} className="h-5 w-5 text-mist" />
      </button>
      {open && (
        <div className="grid gap-6 border-t border-rule-soft p-5 lg:grid-cols-[1fr_320px]">
          <div>
            <ul className="divide-y divide-rule-soft">
              {o.lines.map((l) => {
                const [d, c] = l.c.split(":");
                return (
                  <li key={l.c} className="flex items-center gap-3 py-2.5">
                    <span className="grid h-12 w-12 flex-none place-items-center overflow-hidden rounded-lg bg-white shadow-[inset_0_0_0_1px_var(--color-rule-soft)]">{l.img ? <img src={l.img} alt="" className="h-full w-full object-contain p-1" /> : null}</span>
                    <Link href={itemHref(d, { c: Number(c), n: l.name })} className="flex-1 text-[14.5px] font-medium hover:text-temper">{l.name}</Link>
                    <span className="tnum text-[14px] text-graphite">{l.qty} × {fmt(l.price)} грн</span>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-3 grid gap-2 text-[14px] sm:grid-cols-2">
              <div><dt className="text-mist">Доставка</dt><dd className="font-medium">{o.delivery}{o.city ? `, ${o.city}` : ""}</dd></div>
              <div><dt className="text-mist">Оплата</dt><dd className="font-medium">{o.pay}</dd></div>
              {st >= 4 && !!ttnOf(o) && <div><dt className="text-mist">ТТН Нової Пошти</dt><dd className="tnum font-medium text-temper">{ttnOf(o)}</dd></div>}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {st >= 2 && <button className="flex h-10 items-center gap-2 rounded-xl bg-paper px-4 text-[14px] font-semibold hover:bg-rule-soft"><Ico d={I.wallet} className="h-4 w-4" />Рахунок PDF</button>}
              {st === 2 && <button className="h-10 rounded-xl bg-temper px-4 text-[14px] font-semibold text-white hover:bg-temper-deep">Оплатити онлайн</button>}
              {st >= 5 && <button className="flex h-10 items-center gap-2 rounded-xl bg-paper px-4 text-[14px] font-semibold hover:bg-rule-soft">Видаткова накладна</button>}
              <a href="#" className="flex h-10 items-center gap-2 rounded-xl bg-paper px-4 text-[14px] font-semibold hover:bg-rule-soft"><Ico d={I.tg} className="h-4 w-4" />Написати менеджеру</a>
            </div>
          </div>
          <ol className="relative space-y-4 border-l-2 border-rule pl-6">
            {STEPS.map((x, i) => (
              <li key={x.t} className="relative">
                <span className={`absolute -left-[33px] top-0.5 grid h-5 w-5 place-items-center rounded-full ${i <= st ? "bg-leaf text-white" : "bg-card ring-2 ring-rule"}`}>{i <= st && <Ico d="M5 12l5 5 9-10" className="h-3 w-3" sw={3} />}</span>
                <p className={`text-[14.5px] font-semibold ${i <= st ? "" : "text-mist"}`}>{x.t}</p>
                {i === st && <p className="mt-0.5 text-[13px] leading-relaxed text-graphite">{x.d}</p>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </article>
  );
}

function Cabinet() {
  const { user, signOut, signIn, favs, lines } = useAuth();
  const router = useRouter();
  const welcome = useSearchParams().get("welcome") === "1";
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!user) return;
    // back to where the login started (a CRM invitation, for example)
    try {
      const a = JSON.parse(localStorage.getItem("after_login") || "null") as { u: string; t: number } | null;
      if (a && a.u.startsWith("/") && Date.now() - a.t < 30 * 60 * 1000) { localStorage.removeItem("after_login"); router.replace(a.u); }
    } catch {}
  }, [user, router]);
  useEffect(() => {
    if (!user) return;
    // orders from the server; ones placed on this device before logging in are shown too
    fetch("/api/me").then((r) => r.json()).then((j) => {
      const mine: Order[] = (j.orders ?? []).map((o: Order & { at: string | number }) => ({ ...o, at: Number(o.at) }));
      const ids = new Set(mine.map((o) => o.id));
      const all = [...mine, ...readOrders().filter((o) => !ids.has(o.id))].sort((a, b) => b.at - a.at);
      setOrders(all); setOpen(all[0]?.id ?? null);
    }).catch(() => setOrders(readOrders()));
    const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t);
  }, [user]);

  if (!user)
    return (
      <main className="mx-auto max-w-[560px] px-5 py-24 text-center">
        <h1 className="font-display text-[36px] font-semibold tracking-[-0.03em]">Кабінет клієнта</h1>
        <p className="mt-3 text-[16px] text-graphite">Увійдіть, щоб бачити замовлення, рахунки, ТТН і ціни зі знижкою.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/register?login=1" className="rounded-xl border border-ink px-6 py-3 text-[15px] font-semibold">Увійти</Link>
          <Link href="/register" className="rounded-xl bg-temper px-6 py-3 text-[15px] font-semibold text-white">Зареєструватися</Link>
        </div>
      </main>
    );

  const active = orders.filter((o) => stepOf(o, now) < 5);
  const spent = orders.reduce((s, o) => s + o.total, 0);
  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
      {welcome && (
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl bg-leaf-soft px-5 py-4 text-leaf">
          <p className="flex-1 text-[15px]">Готово, ви увійшли. Заповніть профіль — і наступні замовлення оформлюватимуться швидше.</p>
          <Link href="/catalog" className="rounded-xl bg-leaf px-5 py-2.5 text-[15px] font-semibold text-white">До каталогу</Link>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] text-graphite">Особистий кабінет</p>
          <h1 className="font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Вітаємо, {user.name}</h1>
        </div>
        <span className="rounded-2xl bg-leaf-soft px-4 py-2 text-[14px] text-leaf"><b>Оптові ціни — у вашого менеджера</b>{orders.length > 0 && <span className="block text-[13px]">Постійний клієнт: на повторне замовлення — індивідуальна знижка від менеджера</span>}</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Активні замовлення", String(active.length)], ["Усього замовлень", String(orders.length)], ["Сума покупок", `${fmt(spent)} грн`], ["В обраному / у кошику", `${favs.length} / ${lines.length}`]].map(([t, v]) => (
          <div key={t} className="rounded-2xl bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]"><div className="text-[13px] text-graphite">{t}</div><div className="tnum mt-1 font-display text-[22px] font-semibold">{v}</div></div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[250px_1fr]">
        <nav className="flex gap-1 self-start overflow-x-auto rounded-2xl bg-card p-2 shadow-[inset_0_0_0_1px_var(--color-rule)] lg:flex-col" aria-label="Кабінет">
          {tabs.map(([k, t, ic]) => (
            <button key={k} onClick={() => setTab(k)} aria-current={tab === k} className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-3 text-left text-[15px] ${tab === k ? "bg-temper-soft font-semibold text-temper" : "text-graphite hover:bg-paper hover:text-ink"}`}><Ico d={ic} className="h-[18px] w-[18px]" />{t}</button>
          ))}
          {(user.role === "owner" || user.role === "manager") && (
            <Link href="/admin" className="flex items-center gap-2.5 whitespace-nowrap rounded-xl bg-ink px-3.5 py-3 text-[15px] font-semibold text-white hover:bg-graphite"><Ico d={I.grid} className="h-[18px] w-[18px]" />CRM магазину</Link>
          )}
          <Link href="/favorites" className="flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-3 text-[15px] text-graphite hover:bg-paper hover:text-ink"><Ico d={I.heart} className="h-[18px] w-[18px]" />Обране</Link>
          <button onClick={() => { signOut(); router.push("/"); }} className="flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-3 text-left text-[15px] text-graphite hover:bg-paper hover:text-ink"><Ico d={I.close} className="h-[18px] w-[18px]" />Вийти</button>
        </nav>

        <section className="min-w-0">
          {tab === "orders" && (orders.length ? (
            <div className="space-y-3">
              {orders.map((o) => <OrderCard key={o.id} o={o} now={now} open={open === o.id} onToggle={() => setOpen(open === o.id ? null : o.id)} />)}
            </div>
          ) : (
            <div className="rounded-[22px] bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <p className="font-display text-[22px] font-semibold">Замовлень поки немає</p>
              <p className="mt-2 text-[15px] text-graphite">Оберіть товар, додайте в кошик і оформіть — замовлення з'явиться тут зі статусами.</p>
              <Link href="/catalog" className="mt-5 inline-block rounded-xl bg-temper px-6 py-3 text-[15px] font-semibold text-white">До каталогу</Link>
            </div>
          ))}

          {tab === "docs" && (
            <div className="rounded-[22px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <h2 className="font-display text-[20px] font-semibold">Рахунки і документи</h2>
              <ul className="mt-4 divide-y divide-rule-soft text-[14.5px]">
                {orders.flatMap((o) => { const st = stepOf(o, now); return [st >= 2 && { n: `Рахунок до замовлення №${o.id}`, s: st >= 3 ? "Оплачено" : "Очікує оплати" }, st >= 5 && { n: `Видаткова накладна №${o.id}`, s: "Підписано" }].filter(Boolean) as { n: string; s: string }[]; }).map((x) => (
                  <li key={x.n} className="flex items-center gap-3 py-3"><Ico d={I.wallet} className="h-5 w-5 text-temper" /><span className="flex-1 font-medium">{x.n}</span><span className="text-[13px] text-graphite">{x.s}</span><button className="rounded-lg bg-paper px-3 py-1.5 text-[13px] font-semibold">PDF</button></li>
                ))}
              </ul>
              {!orders.some((o) => stepOf(o, now) >= 2) && <p className="mt-2 text-[14.5px] text-graphite">Документи з'являться, коли менеджер виставить рахунок.</p>}
            </div>
          )}

          {tab === "profile" && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
              fetch("/api/me", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).then((r) => { if (r.ok) { signIn({ ...user, ...f }); setSaved(true); } });
            }} onChange={() => setSaved(false)} className="max-w-[560px] space-y-3 rounded-[22px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <h2 className="font-display text-[20px] font-semibold">Профіль і доставка</h2>
              {([["name", "Ім'я та прізвище", user.name, ""], ["phone", "Телефон", user.phone, "+380 67 123 45 67"], ["email", "Email", user.email, "для рахунків і документів"], ["city", "Місто", user.city, "Київ"], ["np", "Відділення Нової Пошти", user.np, "№ 25 або адреса для кур'єра"], ["company", "Компанія або ФОП", user.company, "ТОВ «…» або ФОП Іваненко"], ["edrpou", "ЄДРПОУ / ІПН (для рахунків з ПДВ)", user.edrpou, "12345678"]] as const).map(([k, l, v, ph]) => (
                <label key={k} className="block text-[14px] text-graphite">{l}<input name={k} defaultValue={v ?? ""} placeholder={ph} className="mt-1 h-11 w-full rounded-xl border border-rule px-3.5 text-[15px] text-ink" /></label>
              ))}
              <button className="h-11 rounded-xl bg-temper px-6 text-[15px] font-semibold text-white">{saved ? "Збережено ✓" : "Зберегти"}</button>
              {user.tg_user && <p className="text-[13px] text-mist">Вхід через Telegram: @{user.tg_user}</p>}
            </form>
          )}

          {tab === "tg" && (
            <div className="max-w-[560px] rounded-[22px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <h2 className="font-display text-[20px] font-semibold">Telegram-сповіщення</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite">Бот надсилатиме статус замовлення, рахунок, номер ТТН і персональні акції.</p>
              <ul className="mt-4 space-y-2 text-[14.5px]">{["Нові рахунки й оплата", "Відправка і номер ТТН", "Акції по ваших категоріях"].map((x) => <li key={x} className="flex items-center gap-2"><Ico d="M5 12l5 5 9-10" className="h-4 w-4 text-leaf" />{x}</li>)}</ul>
              <a href="#" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#229ED9] px-5 text-[15px] font-semibold text-white"><Ico d={I.tg} className="h-5 w-5" />Підключити Telegram</a>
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
      <Suspense><Cabinet /></Suspense>
      <Footer />
    </>
  );
}
