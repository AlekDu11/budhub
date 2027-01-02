"use client";
import { useEffect, useState } from "react";
import { TelegramLogin } from "./TelegramLogin";
import { T } from "@/components/T";

const ERR: Record<string, string> = {
  login: "Введіть номер телефону (+380…) або email",
  password: "Пароль має бути від 6 символів",
  name: "Вкажіть ваше ім'я",
  taken: "Цей телефон або email уже зареєстрований. Увійдіть через «Вхід», Telegram чи Google.",
  blocked: "Забагато невдалих спроб. Спробуйте через 15 хвилин.",
  wrong: "Невірний телефон, email або пароль",
};

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
  </svg>
);

/** All the ways to sign in: Telegram, Google, or a phone/email with a password. `next` is where to go afterwards. */
export function LoginOptions({ next = "/cabinet", start = "login" }: { next?: string; start?: "login" | "register" }) {
  const [cfg, setCfg] = useState<{ bot: string; google: boolean; password: boolean } | null>(null);
  const [mode, setMode] = useState<"login" | "register">(start);
  const [name, setName] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch("/api/auth/config").then((r) => r.json()).then(setCfg).catch(() => setCfg({ bot: "", google: false, password: false })); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    const r = await fetch("/api/auth/password", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode, name, login, password }) })
      .then(async (x) => ({ ok: x.ok, j: await x.json().catch(() => ({})) })).catch(() => null);
    setBusy(false);
    if (!r) { setErr("Немає зв'язку. Перевірте інтернет і спробуйте ще раз."); return; }
    if (!r.ok) { setErr(ERR[r.j.error] ?? "Не вдалося. Спробуйте ще раз."); return; }
    window.location.href = mode === "register" && /^(\/ru)?\/cabinet$/.test(next) ? `${next}?welcome=1` : next;
  };

  if (!cfg) return <div className="h-40 animate-pulse rounded-xl bg-rule-soft" />;
  const field = "h-12 w-full rounded-xl border border-rule bg-card px-4 text-[16px] outline-none focus:border-ink";
  return (
    <div className="text-left">
      {!!cfg.bot && <TelegramLogin next={next} />}
      {cfg.google && (
        <a href={`/api/auth/google?next=${encodeURIComponent(next)}`} className="mt-3 flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-rule bg-white text-[16px] font-semibold text-ink hover:bg-paper">
          <GoogleIcon /><T>Увійти через Google</T>
        </a>
      )}
      {cfg.password && (
        <>
          {(!!cfg.bot || cfg.google) && <div className="my-5 flex items-center gap-3 text-[13px] text-mist"><span className="h-px flex-1 bg-rule" /><T>або за телефоном чи email</T><span className="h-px flex-1 bg-rule" /></div>}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-paper p-1" role="tablist">
            {([["login", "Вхід"], ["register", "Реєстрація"]] as const).map(([k, t]) => (
              <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setErr(""); }}
                className={`h-10 rounded-lg text-[15px] font-semibold ${mode === k ? "bg-card text-ink shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-graphite"}`}><T>{t}</T></button>
            ))}
          </div>
          <form onSubmit={submit} className="mt-3 space-y-3" noValidate>
            {mode === "register" && (
              <div><label htmlFor="lo-name" className="mb-1 block text-[14px] text-graphite"><T>Ім'я</T></label>
                <input id="lo-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} /></div>
            )}
            <div><label htmlFor="lo-login" className="mb-1 block text-[14px] text-graphite"><T>Телефон або email</T></label>
              <input id="lo-login" value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" inputMode="email" placeholder="+380 67 123 45 67" className={field} /></div>
            <div><label htmlFor="lo-pass" className="mb-1 block text-[14px] text-graphite"><T>Пароль</T>{mode === "register" && <span className="text-mist"> <T>— від 6 символів</T></span>}</label>
              <div className="relative">
                <input id="lo-pass" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} className={`${field} pr-24`} />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 h-9 -translate-y-1/2 rounded-lg px-3 text-[13.5px] font-semibold text-graphite hover:bg-paper"><T>{show ? "Сховати" : "Показати"}</T></button>
              </div></div>
            {err && <p role="alert" className="text-[14px] text-[#B3261E]"><T>{err}</T></p>}
            <button disabled={busy} className="h-12 w-full rounded-xl bg-ink text-[16px] font-semibold text-white hover:bg-temper disabled:opacity-60"><T>{mode === "login" ? "Увійти" : "Зареєструватися"}</T></button>
            {mode === "login" && <p className="text-[13px] leading-relaxed text-graphite"><T>Забули пароль? Увійдіть через Telegram або Google, або зателефонуйте нам — менеджер допоможе.</T></p>}
          </form>
        </>
      )}
    </div>
  );
}
