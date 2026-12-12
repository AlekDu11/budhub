"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { Logo } from "./Header";
import { Ico, I } from "./Icons";
import { LoginOptions } from "./LoginOptions";
import { useApi } from "@/lib/crm";

export type StaffInfo = { id: number; name: string; role: "owner" | "manager"; tg_user: string; title: string };
type Me = { state: "ok" | "guest" | "noaccess" | "nodb"; staff?: StaffInfo; badges?: { orders: number; leads: number; tasks: number }; claimable?: boolean };

const MeCtx = createContext<{ me: Me | null; staff: StaffInfo | null; refresh: () => void }>({ me: null, staff: null, refresh: () => {} });
/** The team member using the CRM; `refresh` updates the menu counters after a change. */
export const useStaff = () => useContext(MeCtx);

/** Loads who is using the CRM once for all /admin pages (in app/admin/layout.tsx), so every page knows the role. */
export function AdminProvider({ children }: { children: React.ReactNode }) {
  const { data, reload } = useApi<Me>("/api/admin/me", 20000);
  return <MeCtx.Provider value={{ me: data, staff: data?.state === "ok" ? data.staff ?? null : null, refresh: reload }}>{children}</MeCtx.Provider>;
}

const ICON = {
  overview: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z",
  orders: I.cart,
  leads: I.phone,
  customers: I.user,
  reviews: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  tasks: "M9 11l3 3 8-8M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9",
  team: "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM21 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
};

export function AdminShell({ title, sub, actions, back, children }: { title: string; sub?: string; actions?: React.ReactNode; back?: { href: string; label: string }; children: React.ReactNode }) {
  const path = usePathname();
  const { me } = useContext(MeCtx);

  if (!me) return <div className="min-h-screen bg-paper" aria-busy="true" />;
  if (me.state !== "ok" || !me.staff) return <Gate state={me.state} claimable={!!me.claimable} />;

  const owner = me.staff.role === "owner";
  const items: { href: string; label: string; icon: string; badge?: number }[] = [
    { href: "/admin", label: "Огляд", icon: ICON.overview },
    { href: "/admin/orders", label: "Замовлення", icon: ICON.orders, badge: me.badges?.orders },
    { href: "/admin/leads", label: "Заявки", icon: ICON.leads, badge: me.badges?.leads },
    { href: "/admin/tasks", label: "Задачі", icon: ICON.tasks, badge: me.badges?.tasks },
    { href: "/admin/customers", label: "Клієнти", icon: ICON.customers },
    { href: "/admin/reviews", label: "Відгуки", icon: ICON.reviews },
    { href: "/admin/team", label: "Команда", icon: ICON.team },
  ];
  const active = (h: string) => (h === "/admin" ? path === h : path.startsWith(h));

  return (
    <>
      <div className="flex min-h-screen flex-col bg-paper lg:flex-row">
        <aside className="sticky top-0 z-20 border-b border-rule bg-card lg:h-screen lg:w-[244px] lg:flex-none lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-4 pt-3 lg:block lg:px-5 lg:pt-6">
            <Logo />
            <span className="rounded-full bg-ink px-2.5 py-1 text-[12px] font-semibold text-white lg:mt-3 lg:inline-block">CRM</span>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 py-2 lg:mt-5 lg:flex-col lg:px-3 lg:py-0" aria-label="Розділи CRM">
            {items.map((i) => (
              <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
                className={`flex flex-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] ${active(i.href) ? "bg-ink font-semibold text-white" : "text-graphite hover:bg-paper hover:text-ink"}`}>
                <Ico d={i.icon} className="h-[18px] w-[18px] flex-none" />
                <span className="whitespace-nowrap">{i.label}</span>
                {!!i.badge && <span className={`ml-auto rounded-full px-2 py-0.5 text-[12px] font-bold tabular-nums ${active(i.href) ? "bg-white text-ink" : "bg-warn-soft text-warn"}`}>{i.badge}</span>}
              </Link>
            ))}
          </nav>
          <div className="mx-3 mt-8 hidden rounded-2xl bg-paper p-4 text-[13.5px] leading-relaxed text-graphite lg:block">
            <Link href={`/admin/team/${me.staff.id}`} className="font-semibold text-ink hover:text-temper">{me.staff.name || (me.staff.tg_user ? `@${me.staff.tg_user}` : "Без імені")}</Link>
            <div>{me.staff.title || (owner ? "Власник" : "Менеджер")}</div>
            <Link href={`/admin/team/${me.staff.id}`} className="mt-3 block font-medium text-temper hover:underline">Мій профіль</Link>
            <Link href="/" className="mt-1 block font-medium text-temper hover:underline">Відкрити сайт</Link>
            <Link href="/cabinet" className="mt-1 block font-medium text-temper hover:underline">Мій кабінет</Link>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 pb-16 pt-6 md:px-8 lg:px-10 lg:pt-8">
          {back && <Link href={back.href} className="mb-3 inline-flex items-center gap-1 text-[14px] font-medium text-graphite hover:text-ink"><Ico d="M15 18l-6-6 6-6" className="h-4 w-4" />{back.label}</Link>}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-[clamp(26px,3vw,34px)] font-semibold tracking-[-0.03em]">{title}</h1>
              {sub && <p className="mt-1 text-[15px] text-graphite">{sub}</p>}
            </div>
            {actions}
          </div>
          <div className="mt-6">{children}</div>
        </main>
      </div>
    </>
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

/** Small white panel used across the CRM screens. */
export function Panel({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-[20px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] ${className}`}>
      {(title || action) && <div className="mb-4 flex items-center justify-between gap-3">{title && <h2 className="font-display text-[17px] font-semibold">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}

/** Segmented filter with counters. */
export function Tabs({ value, onChange, items }: { value: string; onChange: (v: string) => void; items: { k: string; t: string; n?: number }[] }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-2xl bg-card p-1 shadow-[inset_0_0_0_1px_var(--color-rule)]" role="tablist">
      {items.map((i) => (
        <button key={i.k} role="tab" aria-selected={value === i.k} onClick={() => onChange(i.k)}
          className={`flex h-10 flex-none items-center gap-2 rounded-xl px-3.5 text-[14.5px] font-medium ${value === i.k ? "bg-ink text-white" : "text-graphite hover:bg-paper hover:text-ink"}`}>
          {i.t}{i.n !== undefined && <span className={`tabular-nums text-[13px] ${value === i.k ? "text-white/70" : "text-mist"}`}>{i.n}</span>}
        </button>
      ))}
    </div>
  );
}

export function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${tone}`}>{children}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[20px] border-2 border-dashed border-rule px-6 py-12 text-center text-[15px] leading-relaxed text-graphite">{children}</div>;
}

/** Short confirmation at the bottom of the screen; hides itself after 3 s. */
export function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => { if (!msg) return; const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, [msg, onDone]);
  if (!msg) return null;
  return <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink px-5 py-3 text-[15px] text-white shadow-lg">{msg}</div>;
}
