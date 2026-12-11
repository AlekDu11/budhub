"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Logo } from "@/components/Header";
import { LoginOptions } from "@/components/LoginOptions";

/** Opening a CRM invitation: log in with Telegram, then accept it. */
function Join() {
  const code = useSearchParams().get("code") ?? "";
  const [me, setMe] = useState<{ name: string; role?: string } | null | undefined>(undefined);
  const [state, setState] = useState<"" | "busy" | "bad">("");
  useEffect(() => { fetch("/api/me").then((r) => r.json()).then((j) => setMe(j.user ?? null)).catch(() => setMe(null)); }, []);

  const accept = async () => {
    setState("busy");
    const r = await fetch("/api/admin/join", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    if (r?.ok) window.location.href = "/admin";
    else setState("bad");
  };

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-5">
      <div className="w-full max-w-[440px] rounded-[24px] bg-card p-7 shadow-[inset_0_0_0_1px_var(--color-rule)]">
        <Logo />
        <h1 className="mt-6 font-display text-[26px] font-semibold tracking-[-0.02em]">Запрошення в команду</h1>
        {!code ? <p className="mt-2 text-[15px] text-graphite">У посиланні немає коду запрошення. Попросіть надіслати його ще раз.</p>
          : me === undefined ? <div className="mt-6 h-12 animate-pulse rounded-xl bg-rule-soft" />
          : me?.role === "owner" || me?.role === "manager" ? (
            <>
              <p className="mt-2 text-[15px] text-graphite">У вас уже є доступ до CRM.</p>
              <Link href="/admin" className="mt-6 inline-flex h-12 items-center rounded-xl bg-ink px-6 text-[16px] font-semibold text-white">Відкрити CRM</Link>
            </>
          ) : !me ? (
            <>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite">Вас запросили до CRM магазину DIYA TORG. Спершу увійдіть або зареєструйтесь — після входу ви повернетеся сюди.</p>
              <div className="mt-6"><LoginOptions next={`/admin/join?code=${encodeURIComponent(code)}`} /></div>
            </>
          ) : (
            <>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite">Ви увійшли як <b className="text-ink">{me.name || "користувач"}</b>. Натисніть, щоб отримати доступ до замовлень, заявок і клієнтів.</p>
              <button onClick={accept} disabled={state === "busy"} className="mt-6 h-12 w-full rounded-xl bg-ink text-[16px] font-semibold text-white disabled:opacity-60">Приєднатися до команди</button>
              {state === "bad" && <p className="mt-3 text-[14.5px] text-warn">Запрошення вже використане або застаріло (діє 3 дні). Попросіть нове.</p>}
            </>
          )}
      </div>
    </main>
  );
}

export default function Page() {
  return <Suspense><Join /></Suspense>;
}
