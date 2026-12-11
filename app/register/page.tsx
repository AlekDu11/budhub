"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/Header";
import { Profile } from "@/components/Profile";
import { LoginOptions } from "@/components/LoginOptions";

function Register() {
  const sp = useSearchParams();
  const login = sp.get("login") === "1";
  const nx = sp.get("next") ?? "";
  const next = nx.startsWith("/") && !nx.startsWith("//") ? nx : "/cabinet";
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 10) { setErr("Введіть номер телефону повністю, наприклад +380 67 123 45 67"); return; }
    setErr("");
    fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, phone, topic: `Оптові ціни${company ? `: ${company}` : ""}` }) }).catch(() => {});
    setSent(true);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex">
        <Logo light />
        <div>
          <Profile kind="channel" className="mb-10 w-[320px] text-white/80" />
          <h1 className="max-w-[14ch] font-display text-[52px] font-semibold leading-[0.98] tracking-[-0.035em]">Оптові ціни для вашого бізнесу</h1>
          <ul className="mt-10 max-w-[44ch] space-y-4 text-[16px] text-white/75">
            <li>Індивідуальні оптові ціни від менеджера</li>
            <li>Історія замовлень, рахунки і документи в кабінеті</li>
            <li>Статуси замовлень і прайси в Telegram</li>
            <li>Знижки постійним клієнтам на повторні замовлення</li>
          </ul>
        </div>
        <p className="text-[13px] text-white/50">Реєстрація безкоштовна і ні до чого не зобов'язує.</p>
      </aside>

      <main className="flex items-center justify-center bg-paper px-5 py-12">
        <div className="w-full max-w-[460px]">
          <div className="mb-10 lg:hidden"><Logo /></div>
          <h2 className="font-display text-[34px] font-semibold tracking-[-0.03em]">{login ? "Вхід у кабінет" : "Реєстрація"}</h2>
          <p className="mt-2 text-[16px] text-graphite">Через Telegram, Google або за телефоном чи email з паролем. У кабінеті: ваші замовлення зі статусами і ТТН, рахунки, адреси доставки.</p>
          {sp.get("err") === "google" && <p role="alert" className="mt-4 rounded-xl bg-[#FDECEA] px-4 py-3 text-[14px] text-[#B42318]">Не вдалося увійти через Google. Спробуйте ще раз або оберіть інший спосіб.</p>}
          {sp.get("err") === "tg" && <p role="alert" className="mt-4 rounded-xl bg-[#FDECEA] px-4 py-3 text-[14px] text-[#B42318]">Не вдалося підтвердити вхід через Telegram. Спробуйте ще раз.</p>}
          <div className="mt-8 rounded-[24px] border border-rule bg-card p-6">
            <LoginOptions next={next} start={login ? "login" : "register"} />
            <p className="mt-4 text-center text-[12.5px] text-mist">Входячи, ви погоджуєтесь з обробкою персональних даних.</p>
          </div>

          <div className="mt-8 rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <h3 className="font-display text-[20px] font-semibold">Оптові ціни для бізнесу</h3>
            <p className="mt-1.5 text-[14.5px] text-graphite">Залиште контакти — менеджер підготує індивідуальні ціни для вашої компанії.</p>
            {sent ? (
              <p className="mt-4 rounded-xl bg-leaf-soft px-4 py-3 text-[15px] text-leaf">Дякуємо! Менеджер зв'яжеться з вами найближчим часом.</p>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-3" noValidate>
                <label className="sr-only" htmlFor="rn">Ім'я</label>
                <input id="rn" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ім'я" className="h-12 w-full rounded-xl border border-rule bg-card px-4 text-[16px] outline-none focus:border-ink" />
                <label className="sr-only" htmlFor="rc">Компанія або ФОП</label>
                <input id="rc" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Компанія або ФОП" className="h-12 w-full rounded-xl border border-rule bg-card px-4 text-[16px] outline-none focus:border-ink" />
                <label className="sr-only" htmlFor="rp">Телефон</label>
                <input id="rp" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+380 67 123 45 67" aria-invalid={!!err} className="tnum h-12 w-full rounded-xl border border-rule bg-card px-4 text-[16px] outline-none focus:border-ink" />
                {err && <p className="text-[14px] text-[#B3261E]">{err}</p>}
                <button className="h-12 w-full rounded-xl bg-ink text-[16px] font-medium text-white hover:bg-temper">Отримати оптові ціни</button>
              </form>
            )}
          </div>
          <p className="mt-6 text-center text-[14px]"><Link href="/" className="text-graphite hover:text-ink">← Повернутися в магазин</Link></p>
        </div>
      </main>
    </div>
  );
}

export default function Page() {
  return <Suspense><Register /></Suspense>;
}
