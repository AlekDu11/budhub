"use client";
import { track } from "@/components/GoogleAnalytics";
import { tgApp, haptic } from "@/components/TelegramApp";
import { unitPrice, isWholesale } from "@/lib/pricing";
import { itemHref } from "@/lib/seo";
import Link from "@/components/L";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/components/auth";
import { PhoneField, validPhone } from "@/components/LeadForm";
import { Ico, I } from "@/components/Icons";
import { saveLead } from "@/lib/leadStore";
import { saveOrder, STEPS } from "@/lib/orders";
import { fmt } from "@/lib/data";
import { T, useT } from "@/components/T";

const field = "h-12 w-full rounded-xl border border-rule bg-card px-4 text-[15px] outline-none focus:border-temper";

export default function Cart() {
  const { user, lines, setQty, removeLine, clearCart } = useAuth();
  const t = useT();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  // the account loads a moment later (and in the Telegram Mini App logs in by itself): fill in what we know
  useEffect(() => { if (user) { setName((v) => v || user.name || ""); setPhone((v) => v || user.phone || ""); } }, [user]);
  const [tg, setTg] = useState(false);
  useEffect(() => { const t = setInterval(() => setTg(!!tgApp()), 700); return () => clearInterval(t); }, []);
  const [city, setCity] = useState("");
  const [delivery, setDelivery] = useState("Нова Пошта, відділення");
  const [pay, setPay] = useState("Накладений платіж");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const priceOf = (l: (typeof lines)[number]) => unitPrice(l.price, l.reg, l.qty, !!user);
  const total = lines.reduce((s, l) => s + priceOf(l) * l.qty, 0);
  const full = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const real = lines.filter((l) => l.price > 0);
  const summary = real.map((l) => `${l.name} ×${l.qty}`).join("; ");
  // once the phone is complete, the cart is kept for the managers: if the order is not sent within 30 minutes, they call to help
  useEffect(() => {
    if (!validPhone(phone) || !summary) return;
    const t = setTimeout(() => {
      fetch("/api/cart-draft", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone, name, total, summary }) }).catch(() => {});
    }, 2500);
    return () => clearTimeout(t);
  }, [phone, name, total, summary]);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink"><T>Головна</T></Link> <T>/ Кошик</T></nav>
        <h1 className="mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">{t(done ? "Дякуємо за замовлення!" : "Кошик")}</h1>

        {done ? (
          <div className="mt-6 max-w-[640px] rounded-[24px] bg-card p-8 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-leaf-soft text-leaf"><Ico d="M5 12l5 5 9-10" className="h-7 w-7" /></span>
            <p className="mt-5 font-display text-[22px] font-semibold"><T>Замовлення №</T>{done} <T>прийнято</T></p>
            <p className="mt-2 text-[15.5px] leading-relaxed text-graphite"><T>Менеджер перевірить наявність і зателефонує на</T> <span className="tnum">{phone}</span><T>. Що далі:</T></p>
            <ol className="mt-4 space-y-2.5">
              {STEPS.map((x, i) => (
                <li key={x.t} className="flex gap-3 text-[14.5px]"><span className={`tnum grid h-6 w-6 flex-none place-items-center rounded-full text-[12px] font-semibold ${i === 0 ? "bg-leaf text-white" : "bg-paper text-graphite"}`}>{i + 1}</span><span><b className="font-semibold">{x.t}.</b> <span className="text-graphite">{x.d}</span></span></li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/catalog/transport" className="rounded-xl bg-temper px-5 py-3 text-[15px] font-semibold text-white"><T>Продовжити покупки</T></Link>
              {user ? <Link href="/cabinet" className="rounded-xl bg-ink px-5 py-3 text-[15px] font-semibold text-white"><T>Стежити в кабінеті</T></Link> : <Link href="/register" className="rounded-xl bg-leaf px-5 py-3 text-[15px] font-semibold text-white"><T>Зареєструватися, щоб стежити за замовленням</T></Link>}
            </div>
          </div>
        ) : !real.length ? (
          <div className="mt-6 rounded-[24px] bg-card p-10 text-center shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-paper text-mist"><Ico d={I.cart} className="h-8 w-8" /></span>
            <p className="mt-4 font-display text-[22px] font-semibold"><T>Кошик порожній</T></p>
            <p className="mt-2 text-[15px] text-graphite"><T>Додайте товари з каталогу, і вони з'являться тут.</T></p>
            <Link href="/catalog/transport" className="mt-6 inline-block rounded-xl bg-temper px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-temper-deep"><T>Перейти до каталогу</T></Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <section className="self-start rounded-[24px] bg-card p-2 shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <ul className="divide-y divide-rule-soft">
                {real.map((l) => {
                  const [d, c] = l.c.split(":");
                  return (
                    <li key={l.c} className="grid grid-cols-[64px_1fr_auto] items-center gap-x-3 gap-y-2 p-3 md:flex md:flex-wrap md:gap-4 md:p-4">
                      <Link href={itemHref(d, { c: Number(c), n: l.name })} className="row-span-2 grid h-16 w-16 flex-none place-items-center self-start overflow-hidden rounded-xl bg-white md:h-20 md:w-20 shadow-[inset_0_0_0_1px_var(--color-rule-soft)]">
                        {l.img ? <img src={l.img} alt="" className="h-full w-full object-contain p-1" /> : <Ico d={I.cart} className="h-7 w-7 text-mist" />}
                      </Link>
                      <div className="col-start-2 row-start-1 min-w-0 md:min-w-[180px] md:flex-1">
                        <Link href={itemHref(d, { c: Number(c), n: l.name })} className="line-clamp-2 text-[14.5px] md:text-[15px] font-semibold leading-snug hover:text-temper">{l.name}</Link>
                      </div>
                      <div className="col-start-2 row-start-2 flex w-fit items-center rounded-xl border border-rule">
                        <button onClick={() => setQty(l.c, l.qty - 1)} aria-label={t("Менше")} className="grid h-10 w-9 place-items-center"><Ico d={I.minus} className="h-4 w-4" /></button>
                        <span className="tnum w-10 text-center text-[15px]">{l.qty}</span>
                        <button onClick={() => setQty(l.c, l.qty + 1)} aria-label={t("Більше")} className="grid h-10 w-9 place-items-center"><Ico d={I.plus} className="h-4 w-4" /></button>
                      </div>
                      <div className="tnum col-start-3 row-start-2 text-right md:w-28">
                        {priceOf(l) < l.price && <div className="text-[12.5px] text-mist line-through">{fmt(l.price * l.qty)} грн</div>}
                        <div className="text-[17px] font-semibold">{fmt(priceOf(l) * l.qty)} грн</div>
                      </div>
                      <button onClick={() => removeLine(l.c)} aria-label={`${t("Видалити")}: ${l.name}`} className="col-start-3 row-start-1 grid h-9 w-9 place-items-center self-start justify-self-end rounded-full text-mist hover:bg-paper hover:text-ink md:h-10 md:w-10"><Ico d={I.close} className="h-4 w-4" /></button>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center justify-between px-4 pb-3 pt-1 text-[14px]">
                <button onClick={clearCart} className="text-graphite hover:text-ink hover:underline"><T>Очистити кошик</T></button>
                <Link href="/catalog/transport" className="font-semibold text-temper hover:underline"><T>Продовжити покупки</T></Link>
              </div>
            </section>

            <form id="checkout" noValidate onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return setErr(t("Вкажіть ім'я"));
              if (!validPhone(phone)) return setErr(t("Введіть телефон повністю, наприклад +380 67 123 45 67"));
              if (sending) return;
              setSending(true);
              const body = { name, phone, delivery, city, pay, note, lines: real.map((l) => ({ c: l.c, qty: l.qty, img: l.img })) };
              const local = (id: number) => {
                saveLead({ name, phone, kind: `Замовлення з кошика №${id}`, note: `${real.map((l) => `${l.name} ×${l.qty}`).join("; ")} · ${fmt(total)} грн · ${delivery}${city ? `, ${city}` : ""} · ${pay}${note ? ` · ${note}` : ""}` });
                saveOrder({ id, at: Date.now(), lines: real.map((l) => ({ ...l, price: priceOf(l) })), total, name, phone, delivery, city, pay, note, status: "new" });
                clearCart(); setDone(id); setSending(false); haptic("success");
              };
              fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
                .then((r) => (r.ok ? r.json() : Promise.reject()))
                .then((j: { id: number }) => {
                  track("purchase", { transaction_id: String(j.id), value: total, items: real.map((l) => ({ item_id: l.c.split(":")[1], item_name: l.name, price: priceOf(l), quantity: l.qty })) });
                  local(j.id || Math.floor(10000 + Math.random() * 89999));
                })
                .catch(() => { setSending(false); setErr(t("Не вдалося надіслати замовлення. Перевірте інтернет і спробуйте ще раз або замовте дзвінок.")); });
            }} className="scroll-mt-24 self-start rounded-[24px] bg-card p-5 md:p-6 shadow-[inset_0_0_0_1px_var(--color-rule)] lg:sticky lg:top-36">
              <h2 className="font-display text-[22px] font-semibold"><T>Оформлення</T></h2>
              <dl className="tnum mt-4 space-y-2 text-[15px]">
                <div className="flex justify-between"><dt className="text-graphite"><T>Товарів</T></dt><dd>{real.reduce((s, l) => s + l.qty, 0)} шт</dd></div>
                {full > total && <div className="flex justify-between text-leaf"><dt><T>Знижка</T></dt><dd>−{fmt(full - total)} грн</dd></div>}
                <div className="flex justify-between border-t border-rule pt-3 text-[20px] font-semibold"><dt><T>Разом</T></dt><dd>{fmt(total)} грн</dd></div>
              </dl>
              {isWholesale(real.reduce((s, l) => s + l.qty, 0), total) && <p className="mt-3 rounded-xl bg-temper-soft px-4 py-3 text-[14px] text-temper-deep"><b><T>Оптовий обсяг.</T></b> <T>Після оформлення менеджер запропонує персональну оптову ціну і рахунок з ПДВ.</T></p>}
              {!user && <Link href="/register?b2b=1" className="mt-3 block rounded-xl bg-leaf-soft px-4 py-3 text-[14px] text-leaf"><T>Купуєте для бізнесу?</T> <b><T>Зареєструйтесь</T></b> <T>— менеджер запропонує індивідуальні оптові ціни.</T></Link>}
              <div className="mt-5 space-y-3">
                <label className="sr-only" htmlFor="cn"><T>Ім'я</T></label>
                <input id="cn" value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} placeholder={t("Ім'я та прізвище")} className={field} />
                <PhoneField id="cp" value={phone} onChange={(v) => { setPhone(v); setErr(""); }} />
                <p className="text-[12.5px] text-mist"><T>Якщо оформлення перерветься, менеджер може зателефонувати, щоб допомогти.</T></p>
                {tg && !phone && <button type="button" onClick={() => tgApp()?.requestContact?.((ok) => { if (ok) setTimeout(() => window.dispatchEvent(new Event("budhub:auth")), 1500); })} className="h-11 w-full rounded-xl bg-[#229ED9] text-[15px] font-semibold text-white"><T>📱 Взяти номер з Telegram</T></button>}
                <label className="sr-only" htmlFor="cd"><T>Доставка</T></label>
                <select id="cd" value={delivery} onChange={(e) => setDelivery(e.target.value)} className={field}>
                  {["Нова Пошта, відділення", "Нова Пошта, кур'єр", "САТ", "Самовивіз зі складу в регіоні", "Доставка по Києву"].map((x) => <option key={x} value={x}>{t(x)}</option>)}
                </select>
                <label className="sr-only" htmlFor="cc"><T>Місто</T></label>
                <input id="cc" value={city} onChange={(e) => setCity(e.target.value)} placeholder={t("Місто і номер відділення")} className={field} />
                <label className="sr-only" htmlFor="cy"><T>Оплата</T></label>
                <select id="cy" value={pay} onChange={(e) => setPay(e.target.value)} className={field}>
                  {["Накладений платіж", "Безготівково (рахунок)"].map((x) => <option key={x} value={x}>{t(x)}</option>)}
                </select>
                <label className="sr-only" htmlFor="ck"><T>Коментар</T></label>
                <textarea id="ck" value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={t("Коментар: ЄДРПОУ для рахунку, зручний час дзвінка…")} className="w-full rounded-xl border border-rule px-4 py-3 text-[15px] outline-none focus:border-temper" />
              </div>
              {err && <p role="alert" className="mt-3 text-[14px] text-[#B42318]">{err}</p>}
              <button disabled={sending} className="mt-5 h-13 w-full rounded-xl bg-temper py-4 text-[16px] font-semibold text-white hover:bg-temper-deep disabled:opacity-60">{t(sending ? "Надсилаємо…" : "Підтвердити замовлення")}</button>
              <p className="mt-3 text-center text-[12.5px] text-mist"><T>Менеджер підтвердить наявність і остаточну суму</T></p>
            </form>
            <div className="fixed inset-x-0 bottom-[62px] z-30 flex items-center gap-3 border-t border-rule bg-card/95 px-4 py-2.5 backdrop-blur md:hidden">
              <span className="tnum flex-1 font-display text-[20px] font-semibold">{fmt(total)} грн</span>
              <a href="#checkout" onClick={(e) => { e.preventDefault(); document.getElementById("checkout")?.scrollIntoView({ behavior: "smooth" }); }} className="flex h-11 items-center rounded-xl bg-temper px-5 text-[15px] font-semibold text-white"><T>Оформити</T></a>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
