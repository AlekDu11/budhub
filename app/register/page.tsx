"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/Header";
import { Profile } from "@/components/Profile";
import { useAuth } from "@/components/auth";

function Register() {
  const sp = useSearchParams();
  const router = useRouter();
  const { signIn } = useAuth();
  const [via, setVia] = useState<"phone" | "tg">("phone");
  const [step, setStep] = useState<"form" | "code" | "tg">("form");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const login = sp.get("login") === "1";

  const [tgDone, setTgDone] = useState(false);
  const finish = () => {
    signIn({ name: name.trim() || "Олександр", phone: phone || "+380 67 000 00 00" });
    setStep("tg");
  };
  const toCabinet = () => router.push("/cabinet?welcome=1");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 9) { setErr("Введіть номер телефону повністю, наприклад +380 67 123 45 67"); return; }
    setErr("");
    setStep("code");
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
          {step === "form" ? (
            <>
              <h2 className="font-display text-[34px] font-semibold tracking-[-0.03em]">{login ? "Вхід у кабінет" : "Реєстрація"}</h2>
              <p className="mt-2 text-[16px] text-graphite">{login ? "Надішлемо код на ваш номер." : "Телефон та ім'я — і менеджер запропонує оптові ціни для вашого бізнесу."}</p>

              <div className="mt-8 grid grid-cols-2 gap-1 rounded-full bg-rule-soft p-1" role="tablist">
                {([["phone", "За телефоном"], ["tg", "Через Telegram"]] as const).map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={via === k} onClick={() => setVia(k)} className={`h-10 rounded-full text-[15px] font-medium ${via === k ? "bg-card shadow-[0_1px_2px_rgba(21,24,28,.12)]" : "text-graphite"}`}>{l}</button>
                ))}
              </div>

              {via === "tg" ? (
                <div className="mt-8 rounded-[24px] border border-rule bg-card p-8 text-center">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#229ED9]">
                    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="white" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m21 4-18 7 6 2 2 6 3-4 5 4z" /></svg>
                  </div>
                  <p className="mt-5 font-display text-[20px] font-medium">Вхід в один клік</p>
                  <p className="mt-2 text-[15px] text-graphite">Бот підтвердить номер телефону автоматично. Вводити нічого не потрібно.</p>
                  <button onClick={finish} className="mt-6 h-12 w-full rounded-full bg-[#229ED9] text-[16px] font-medium text-white">Продовжити в Telegram</button>
                </div>
              ) : (
                <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
                  {!login && (
                    <div>
                      <label htmlFor="name" className="text-[14px] font-medium">Ім'я</label>
                      <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Олександр" className="mt-2 h-12 w-full rounded-xl border border-rule bg-card px-4 text-[16px] outline-none focus:border-ink" />
                    </div>
                  )}
                  <div>
                    <label htmlFor="phone" className="text-[14px] font-medium">Телефон</label>
                    <input id="phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+380 67 123 45 67" aria-invalid={!!err} aria-describedby="phone-err" className={`tnum mt-2 h-12 w-full rounded-xl border bg-card px-4 text-[16px] outline-none focus:border-ink ${err ? "border-[#B3261E]" : "border-rule"}`} />
                    {err && <p id="phone-err" className="mt-2 text-[14px] text-[#B3261E]">{err}</p>}
                  </div>
                  <button className="h-12 w-full rounded-full bg-ink text-[16px] font-medium text-white hover:bg-temper">Отримати код</button>
                  <p className="text-center text-[13px] text-graphite">Натискаючи кнопку, ви погоджуєтесь з обробкою персональних даних.</p>
                </form>
              )}
              <p className="mt-8 text-center text-[15px] text-graphite">
                {login ? <>Ще немає акаунта? <Link href="/register" className="font-medium text-temper">Зареєструватися</Link></> : <>Вже реєструвались? <Link href="/register?login=1" className="font-medium text-temper">Увійти</Link></>}
              </p>
            </>
          ) : step === "tg" ? (
            <>
              <div className="inline-flex items-center gap-2 rounded-full bg-leaf-soft px-3 py-1.5 text-[14px] font-semibold text-leaf">Готово, менеджер зв'яжеться щодо оптових цін</div>
              <h2 className="mt-5 font-display text-[34px] font-semibold tracking-[-0.03em]">Підключіть Telegram</h2>
              <p className="mt-2 text-[16px] text-graphite">Бот надсилатиме статуси замовлень, нові рахунки, прайси й акції. Підключення займає 10 секунд.</p>
              {tgDone ? (
                <p className="mt-8 rounded-2xl bg-ok-soft p-4 text-[15px] text-ok">Telegram підключено. Ви отримуватимете сповіщення про замовлення і нові рахунки.</p>
              ) : (
                <button onClick={() => setTgDone(true)} className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#229ED9] text-[16px] font-medium text-white">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="white" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m21 4-18 7 6 2 2 6 3-4 5 4z" /></svg>
                  Підключити Telegram
                </button>
              )}
              <button onClick={toCabinet} className={`mt-3 h-12 w-full rounded-full text-[16px] font-medium ${tgDone ? "bg-ink text-white" : "text-graphite hover:text-ink"}`}>{tgDone ? "Перейти в кабінет" : "Пізніше, перейти в кабінет"}</button>
            </>
          ) : (
            <>
              <h2 className="font-display text-[34px] font-semibold tracking-[-0.03em]">Введіть код з SMS</h2>
              <p className="mt-2 text-[16px] text-graphite">Надіслали на <span className="tnum">{phone}</span>. Для демо підійде будь-які 4 цифри.</p>
              <label htmlFor="code" className="sr-only">Код з SMS</label>
              <input id="code" autoFocus inputMode="numeric" maxLength={4} value={code} onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); setCode(v); if (v.length === 4) finish(); }} className="tnum mt-8 h-16 w-full rounded-2xl border border-ink bg-card text-center font-display text-[32px] tracking-[0.6em] outline-none" placeholder="••••" />
              <button onClick={finish} className="mt-5 h-12 w-full rounded-full bg-ink text-[16px] font-medium text-white hover:bg-temper">Підтвердити</button>
              <button onClick={() => setStep("form")} className="mt-3 h-11 w-full text-[15px] text-graphite hover:text-ink">Змінити номер</button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function Page() {
  return <Suspense><Register /></Suspense>;
}
