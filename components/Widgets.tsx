"use client";
import Link from "@/components/L";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { saveLead, openCallback } from "@/lib/leadStore";
import { COMPANY } from "@/lib/company";
import { PhoneField, validPhone } from "./LeadForm";
import { useAuth } from "./auth";
import { T } from "@/components/T";

/** "Передзвоніть мені" modal, opened from anywhere via openCallback(). */
export function CallbackModal() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    const h = (e: Event) => { setTopic((e as CustomEvent).detail || ""); setDone(false); setOpen(true); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("budhub:callback", h);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("budhub:callback", h); window.removeEventListener("keydown", k); };
  }, []);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/50 p-4" onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="cb-title" className="w-full max-w-[440px] rounded-[24px] bg-card p-7" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="cb-title" className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em]">{done ? "Дякуємо, заявку прийнято" : "Передзвонимо і порахуємо"}</h2>
          <button onClick={() => setOpen(false)} aria-label="Закрити" className="grid h-10 w-10 flex-none place-items-center rounded-full hover:bg-paper">
            <svg viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
          </button>
        </div>
        {done ? (
          <p className="mt-3 text-[16px] text-graphite"><T>Менеджер зателефонує на</T> <span className="tnum">{phone}</span> у робочий час{COMPANY.hours ? `: ${COMPANY.hours}` : ""}.</p>
        ) : (
          <form noValidate className="mt-5 space-y-4" onSubmit={(e) => {
            e.preventDefault();
            if (!validPhone(phone)) return setErr("Введіть номер повністю, наприклад +380 67 123 45 67");
            saveLead({ name: name || "Без імені", phone, kind: "Зворотний дзвінок", note: topic || "Консультація" });
            fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, phone, topic: topic || "Зворотний дзвінок" }) }).catch(() => {});
            setDone(true);
          }}>
            {topic && <p className="rounded-xl bg-paper px-4 py-3 text-[14.5px]">Тема: {topic}</p>}
            <div>
              <label htmlFor="cb-name" className="text-[14px] font-medium"><T>Як до вас звертатися</T></label>
              <input id="cb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Олександр" className="mt-2 w-full rounded-xl border border-rule px-4 py-3.5 text-[16px] outline-none focus:border-ink" />
            </div>
            <PhoneField id="cb-phone" value={phone} onChange={(v) => { setPhone(v); setErr(""); }} error={err} />
            <button className="w-full rounded-xl bg-temper py-4 text-[16px] font-semibold text-white hover:bg-temper-deep"><T>Чекаю дзвінка</T></button>
          </form>
        )}
      </div>
    </div>
  );
}

/** Floating messenger button. */
export function FloatingChat() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="w-[260px] rounded-2xl border border-rule bg-card p-3 shadow-[0_24px_48px_-12px_rgba(21,24,28,.25)]">
          <p className="px-2 pb-2 pt-1 text-[14px] text-graphite"><T>Відповідаємо в робочий час, зазвичай за 10 хвилин</T></p>
          {[["Telegram", "#229ED9"], ["Viber", "#7360F2"], ["WhatsApp", "#1C8C4E"]].map(([n, c]) => (
            <a key={n} href="#" className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-[15px] font-medium hover:bg-paper">
              <span className="h-8 w-8 rounded-full" style={{ background: c }} aria-hidden="true" />{n}
            </a>
          ))}
          <button onClick={() => { setOpen(false); openCallback(); }} className="mt-1 w-full rounded-xl bg-paper py-2.5 text-[15px] font-medium"><T>Замовити дзвінок</T></button>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Написати менеджеру" className="flex h-14 items-center gap-2 rounded-full bg-temper pl-4 pr-5 text-[15px] font-semibold text-white shadow-[0_12px_32px_-8px_rgba(35,67,196,.6)] hover:bg-temper-deep">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
        {open ? "Закрити" : "Написати"}
      </button>
    </div>
  );
}

/** One soft offer for guests, shown once after a while. */
export function PromoToast() {
  const { user } = useAuth();
  const path = usePathname() || "/";
  const [show, setShow] = useState(false);
  // never over the buy bar or the order form: not on product, cart or checkout pages, and not on phones at all
  const busy = /^\/(p|cart|checkout|register|admin)(\/|$)/.test(path);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("budhub_promo") === "1"; } catch {}
    if (user || seen || busy || window.matchMedia("(max-width: 767px)").matches) { setShow(false); return; }
    const t = setTimeout(() => setShow(true), 20000);
    return () => clearTimeout(t);
  }, [user, busy]);
  const close = () => { setShow(false); try { sessionStorage.setItem("budhub_promo", "1"); } catch {} };
  if (!show || user || busy) return null;
  return (
    <div role="status" className="fixed bottom-5 left-5 z-50 w-[min(380px,calc(100vw-40px))] overflow-hidden rounded-2xl bg-ink text-white shadow-2xl">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-[20px] font-semibold leading-tight tracking-[-0.02em]"><T>Оптові ціни для бізнесу</T></p>
          <button onClick={close} aria-label="Закрити" className="-mr-2 -mt-2 grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
            <svg viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
          </button>
        </div>
        <p className="mt-2 text-[15px] text-white/75"><T>Реєстрація за 30 секунд — менеджер підбере ціни під ваші обсяги.</T></p>
        <Link href="/register?b2b=1" onClick={close} className="mt-4 block rounded-xl bg-white py-3 text-center text-[15px] font-semibold text-ink"><T>Отримати оптові ціни</T></Link>
      </div>
    </div>
  );
}
