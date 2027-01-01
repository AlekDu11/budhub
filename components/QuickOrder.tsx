"use client";
import { useEffect, useState } from "react";
import { PhoneField, validPhone } from "./LeadForm";
import { useAuth } from "./auth";
import { track } from "./GoogleAnalytics";
import { fmt } from "@/lib/data";
import { T } from "@/components/T";

type Line = { c: string; name: string; price: number; qty: number; img?: string };

/** «Купити в 1 клік»: opens the quick order window for one product. */
export const openQuickOrder = (line: Line) => window.dispatchEvent(new CustomEvent("budhub:quick", { detail: line }));

/**
 * Quick order: only a name and a phone. It becomes a real order (with a number, in the CRM and the managers' chat);
 * delivery and payment are agreed by phone.
 */
export function QuickOrder() {
  const { user } = useAuth();
  const [line, setLine] = useState<Line | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  useEffect(() => {
    const h = (e: Event) => { setLine((e as CustomEvent<Line>).detail); setDone(0); setErr(""); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && setLine(null);
    window.addEventListener("budhub:quick", h);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("budhub:quick", h); window.removeEventListener("keydown", k); };
  }, []);
  useEffect(() => { if (user) { setName((v) => v || user.name || ""); setPhone((v) => v || user.phone || ""); } }, [user]);
  if (!line) return null;
  const total = line.price * line.qty;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr("Вкажіть, як до вас звертатися");
    if (!validPhone(phone) || phone.replace(/\D/g, "").length < 10) return setErr("Введіть номер повністю, наприклад +380 67 123 45 67");
    setErr(""); setBusy(true);
    const r = await fetch("/api/orders", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, phone, delivery: "Уточнить менеджер", pay: "Уточнить менеджер", note: "Купити в 1 клік", lines: [{ c: line.c, qty: line.qty, img: line.img }] }),
    }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    setBusy(false);
    if (!r) return setErr("Не вдалося оформити. Перевірте інтернет і спробуйте ще раз.");
    track("purchase", { transaction_id: String(r.id || Date.now()), value: r.total ?? total, currency: "UAH", items: [{ item_id: line.c.split(":")[1], item_name: line.name, price: line.price, quantity: line.qty }] });
    setDone(r.id || -1);
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/50 p-4" onClick={() => setLine(null)}>
      <div role="dialog" aria-modal="true" aria-labelledby="qo-title" className="w-full max-w-[460px] rounded-[24px] bg-card p-7" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="qo-title" className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em]">{done ? "Замовлення прийнято" : "Купити в 1 клік"}</h2>
          <button onClick={() => setLine(null)} aria-label="Закрити" className="grid h-10 w-10 flex-none place-items-center rounded-full hover:bg-paper">
            <svg viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
          </button>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-paper p-3">
          <span className="grid h-16 w-16 flex-none place-items-center overflow-hidden rounded-xl bg-white">{line.img ? <img src={line.img} alt="" className="h-full w-full object-contain p-1" /> : null}</span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-[14.5px] font-medium leading-snug">{line.name}</span>
            <span className="tnum mt-1 block text-[14px] text-graphite">{line.qty} × {fmt(line.price)} грн = <b className="text-ink">{fmt(total)} грн</b></span>
          </span>
        </div>
        {done ? (
          <>
            <p className="mt-4 text-[16px] leading-relaxed text-graphite">{done > 0 ? <><T>Номер замовлення</T> <b className="tnum text-ink">№{done}</b>. </> : null}Менеджер зателефонує на <span className="tnum">{phone}</span><T>, підтвердить наявність і узгодить доставку та оплату.</T></p>
            <button onClick={() => setLine(null)} className="mt-5 h-12 w-full rounded-xl bg-ink text-[16px] font-semibold text-white"><T>Добре</T></button>
          </>
        ) : (
          <form noValidate className="mt-5 space-y-4" onSubmit={submit}>
            <div>
              <label htmlFor="qo-name" className="text-[14px] font-medium"><T>Як до вас звертатися</T></label>
              <input id="qo-name" value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} autoComplete="name" className="mt-2 w-full rounded-xl border border-rule px-4 py-3.5 text-[16px] outline-none focus:border-ink" />
            </div>
            <PhoneField id="qo-phone" value={phone} onChange={(v) => { setPhone(v); setErr(""); }} error={err} />
            <button disabled={busy} className="w-full rounded-xl bg-temper py-4 text-[16px] font-semibold text-white hover:bg-temper-deep disabled:opacity-60">{busy ? "Оформлюємо…" : "Замовити"}</button>
            <p className="text-center text-[12.5px] text-mist"><T>Без кошика і форм: доставку й оплату менеджер узгодить телефоном.</T></p>
          </form>
        )}
      </div>
    </div>
  );
}
