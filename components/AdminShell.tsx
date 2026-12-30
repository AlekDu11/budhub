"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { Logo } from "./Header";
import { LoginOptions } from "./LoginOptions";
import { useApi } from "@/lib/crm";

export type StaffInfo = { id: number; name: string; role: "owner" | "manager"; tg_user: string; title: string };
type Me = { state: "ok" | "guest" | "noaccess" | "nodb"; staff?: StaffInfo; badges?: { orders: number; leads: number; tasks: number }; claimable?: boolean };

const MeCtx = createContext<{ me: Me | null; meError?: boolean; staff: StaffInfo | null; refresh: () => void }>({ me: null, staff: null, refresh: () => {} });
/** The team member using the CRM; `refresh` updates the menu counters after a change. */
export const useStaff = () => useContext(MeCtx);

/** Loads who is using the CRM once for all /admin pages (in app/admin/layout.tsx), so every page knows the role. */
export function AdminProvider({ children }: { children: React.ReactNode }) {
  const { data: fresh, error, reload } = useApi<Me>("/api/admin/me", 20000);
  // the last known user is shown at once on reload, so the CRM does not flash an empty page while the server wakes up
  const [saved, setSaved] = useState<Me | null>(null);
  useEffect(() => { try { const v = localStorage.getItem("crm_me"); if (v) setSaved(JSON.parse(v)); } catch {} }, []);
  useEffect(() => { if (fresh) try { localStorage.setItem("crm_me", JSON.stringify(fresh)); } catch {} }, [fresh]);
  const data = fresh ?? (saved?.state === "ok" ? saved : null);
  return <MeCtx.Provider value={{ me: data, meError: error && !data, staff: data?.state === "ok" ? data.staff ?? null : null, refresh: reload }}>{children}</MeCtx.Provider>;
}


const TABS: { href: string; label: string; badge?: "orders" | "tasks" | "leads"; also?: string }[] = [
  { href: "/admin/customers", label: "Клієнти", also: "/admin/team" },
  { href: "/admin/orders", label: "Замовлення", badge: "orders" },
  { href: "/admin/leads", label: "Звернення", badge: "leads" },
  { href: "/admin/invoices", label: "Рахунки" },
  { href: "/admin/analytics", label: "Аналітика" },
  { href: "/admin/categories", label: "Категорії" },
  { href: "/admin/warehouses", label: "Склади" },
  { href: "/admin/cash", label: "Каса" },
  { href: "/admin/import", label: "Імпорт" },
  { href: "/admin/tasks", label: "Задачі", badge: "tasks" },
  { href: "/admin/rules", label: "Правила" },
];

/** CRM frame in the style of the team's optbudtorg admin: a white top bar, a row of section buttons, plain tables. */
export function AdminShell({ title, sub, actions, back, children }: { title?: string; sub?: string; actions?: React.ReactNode; back?: { href: string; label: string }; children: React.ReactNode }) {
  const path = usePathname();
  const { me, meError, refresh } = useContext(MeCtx);

  if (!me) return (
    <div className="crm grid min-h-screen place-items-center bg-[#f4f6f9] text-[#6b7280]" aria-busy={!meError}>
      {meError
        ? <div className="text-center"><p className="text-[15px]">Не вдалося з'єднатися з сервером.</p><button onClick={refresh} className={`${btn} mt-3`}>Спробувати ще раз</button></div>
        : <p className="flex items-center gap-2 text-[15px]"><span className="h-4 w-4 animate-spin rounded-full border-2 border-[#2563eb] border-t-transparent" />Завантаження CRM…</p>}
    </div>
  );
  if (me.state !== "ok" || !me.staff) return <Gate state={me.state} claimable={!!me.claimable} />;
  const name = me.staff.name || (me.staff.tg_user ? `@${me.staff.tg_user}` : "Без імені");

  return (
    <div className="crm min-h-screen overflow-x-hidden bg-[#f4f6f9] text-[#1f2937]">
      <header className="sticky top-0 z-20 border-b border-[#e3e8ef] bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-2 px-3 py-2.5 md:px-4">
          <Link href="/admin/orders" className="mr-auto text-[16px] font-bold md:text-[17px]">DIYA TORG · CRM</Link>
          <a href="/catalog" target="_blank" rel="noreferrer" className={btnOut}>Каталог</a>
          <Link href="/cabinet" className={btnOut}>Кабінет</Link>
          <Link href="/admin/orders" className={`${btnOut} ring-2 ring-[#2563eb]`}>Адмінка</Link>
          <span className="hidden px-1 text-[14px] text-[#6b7280] sm:inline">{name}</span>
          <button onClick={async () => { await fetch("/api/logout", { method: "POST" }).catch(() => {}); window.location.href = "/"; }} className={btnOut}>Вийти</button>
        </div>
      </header>
      <div className="mx-auto max-w-[1400px] px-3 pb-16 pt-3 md:px-4">
        <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Розділи CRM">
          {TABS.map((t) => {
            const on = path.startsWith(t.href) || (!!t.also && path.startsWith(t.also));
            const n = t.badge ? me.badges?.[t.badge] : 0;
            return (
              <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}
                className={`flex h-10 flex-none items-center gap-1.5 rounded-lg px-3.5 text-[14px] font-medium ${on ? "bg-[#2563eb] text-white" : "border border-[#d5dbe3] bg-white hover:border-[#2563eb] hover:text-[#2563eb]"}`}>
                {t.label}{!!n && <span className={`rounded-full px-1.5 text-[12px] font-bold ${on ? "bg-white text-[#2563eb]" : "bg-[#fde8e8] text-[#c81e1e]"}`}>{n}</span>}
              </Link>
            );
          })}
        </nav>
        {back && <Link href={back.href} className="mt-3 inline-block text-[13.5px] text-[#2563eb] hover:underline">← {back.label}</Link>}
        {(title || actions) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
              {title && <h1 className="text-[22px] font-bold">{title}</h1>}
              {sub && <span className="text-[14px] text-[#6b7280]">{sub}</span>}
            </div>
            {actions}
          </div>
        )}
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

// ——— the optbudtorg look: blue buttons, outlined small buttons, light-blue table heads ———
export const btn = "inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50";
export const btnOut = "inline-flex h-9 items-center justify-center rounded-lg border border-[#d5dbe3] bg-white px-3 text-[13.5px] font-medium text-[#2563eb] hover:border-[#2563eb] disabled:opacity-50";
export const btnRed = "inline-flex h-9 items-center justify-center rounded-lg bg-[#dc2626] px-3 text-[13.5px] font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-50";
export const inp = "h-10 rounded-lg border border-[#d5dbe3] bg-white px-3 text-[14px] outline-none focus:border-[#2563eb]";
export const th = "bg-[#e8f0fb] px-3 py-2.5 text-left text-[12.5px] font-semibold text-[#374151]";
export const td = "border-t border-[#edf1f5] px-3 py-2.5 align-top";

/** A white table card. */
export function Table({ head, children, className = "" }: { head: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`overflow-x-auto rounded-lg border border-[#dde3ea] bg-white ${className}`}>
      <table className="w-full border-collapse text-[14px]"><thead><tr>{head}</tr></thead><tbody>{children}</tbody></table>
    </div>
  );
}

/** Number tiles: «6 замовлень», «897 455,65 ₴ загальна сума»… */
export function Stats({ items }: { items: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:[grid-template-columns:repeat(auto-fit,minmax(170px,1fr))]">
      {items.map(([v, k]) => <div key={k} className="rounded-lg border border-[#dde3ea] bg-white px-3.5 py-3"><div className="text-[20px] font-bold tabular-nums">{v}</div><div className="text-[12.5px] text-[#6b7280]">{k}</div></div>)}
    </div>
  );
}

/** What a visitor without access sees instead of the CRM. */
function Gate({ state, claimable }: { state: Me["state"]; claimable: boolean }) {
  const [busy, setBusy] = useState(false);
  const claim = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/claim", { method: "POST" }).catch(() => null);
    if (r?.ok) window.location.reload(); else { setBusy(false); alert("Власник уже є. Попросіть у нього запрошення."); }
  };
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-5">
      <div className="w-full max-w-[460px] rounded-[24px] bg-card p-7 shadow-[inset_0_0_0_1px_var(--color-rule)]">
        <Logo />
        <h1 className="mt-6 font-display text-[26px] font-semibold tracking-[-0.02em]">CRM для команди</h1>
        {state === "guest" && (
          <>
            <p className="mt-2 text-[15px] leading-relaxed text-graphite">Тут замовлення, заявки і клієнти магазину. Увійдіть тим самим способом, яким вас додали до команди.</p>
            <div className="mt-6"><LoginOptions next="/admin" /></div>
          </>
        )}
        {state === "noaccess" && claimable && (
          <>
            <p className="mt-2 text-[15px] leading-relaxed text-graphite">CRM ще нікому не належить. Перший, хто натисне кнопку, стане власником і далі запрошуватиме інших з розділу «Команда». Після цього кнопка зникне.</p>
            <button onClick={claim} disabled={busy} className="mt-6 h-12 w-full rounded-xl bg-ink text-[16px] font-semibold text-white disabled:opacity-60">Стати власником CRM</button>
          </>
        )}
        {state === "noaccess" && !claimable && (
          <>
            <p className="mt-2 text-[15px] leading-relaxed text-graphite">У вашого акаунта поки немає доступу до CRM. Попросіть у власника посилання-запрошення: у Telegram-групі замовлень він надсилає боту команду <b className="text-ink">/invite</b>.</p>
            <Link href="/cabinet" className="mt-6 inline-flex h-11 items-center rounded-xl bg-paper px-5 text-[15px] font-semibold hover:bg-rule-soft">Мій кабінет</Link>
          </>
        )}
        {state === "nodb" && <p className="mt-2 text-[15px] text-graphite">База даних не підключена.</p>}
      </div>
    </main>
  );
}

/** White card with an optional bold title. */
export function Panel({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-[#dde3ea] bg-white p-4 ${className}`}>
      {(title || action) && <div className="mb-3 flex items-center justify-between gap-3">{title && <h2 className="text-[15px] font-bold">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}

/** Row of filter buttons with counters. */
export function Tabs({ value, onChange, items }: { value: string; onChange: (v: string) => void; items: { k: string; t: string; n?: number }[] }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {items.map((i) => (
        <button key={i.k} role="tab" aria-selected={value === i.k} onClick={() => onChange(i.k)}
          className={`h-9 rounded-lg px-3 text-[13.5px] font-medium ${value === i.k ? "bg-[#2563eb] text-white" : "border border-[#d5dbe3] bg-white hover:border-[#2563eb]"}`}>
          {i.t}{i.n !== undefined && <span className="ml-1 tabular-nums opacity-70">({i.n})</span>}
        </button>
      ))}
    </div>
  );
}

export function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium ${tone}`}>{children}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-[#dde3ea] bg-white px-6 py-10 text-center text-[14px] text-[#6b7280]">{children}</div>;
}

/** Short confirmation at the bottom of the screen; hides itself after 3 s. */
export function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => { if (!msg) return; const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, [msg, onDone]);
  if (!msg) return null;
  return <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink px-5 py-3 text-[15px] text-white shadow-lg">{msg}</div>;
}
