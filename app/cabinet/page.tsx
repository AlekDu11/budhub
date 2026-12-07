"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/components/auth";

const ST = ["Нова", "Рахунок", "Оплачено", "В дорозі", "Доставлено"];
const badge = ["bg-rule-soft text-ink", "bg-straw-soft text-straw", "bg-temper-soft text-temper-deep", "bg-warn-soft text-warn", "bg-ok-soft text-ok"];
const orders = [
  { id: "BH-1042", title: "Арматура А500С Ø12, 11,7 м", qty: "4,2 т", sum: "138 180", st: 3, date: "26.11.2026", dir: "Металопрокат" },
  { id: "BH-1040", title: "Профнастил ПС-20 покрівельний", qty: "320 м²", sum: "80 000", st: 1, date: "25.11.2026", dir: "Будматеріали" },
  { id: "BH-1039", title: "Балка двотаврова 20Б1, Ст3", qty: "2,0 т", sum: "87 900", st: 4, date: "18.11.2026", dir: "Металопрокат" },
  { id: "BH-1031", title: "Лист оцинкований 0,7 мм, DX51D", qty: "1,5 т", sum: "79 350", st: 4, date: "04.11.2026", dir: "Металопрокат" },
  { id: "BH-1024", title: "Мінвата фасадна 100 мм", qty: "18 м³", sum: "65 700", st: 4, date: "21.10.2026", dir: "Фасади" },
];
const when = ["26.11, 10:14", "26.11, 10:40", "26.11, 15:02", "27.11, 08:30", "очікується 29.11"];

function Cabinet() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const welcome = useSearchParams().get("welcome") === "1";
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [sel, setSel] = useState("BH-1042");
  const rows = orders.filter((o) => filter === "all" || (filter === "active" ? o.st < 4 : o.st === 4));
  const s = orders.find((o) => o.id === sel) ?? orders[0];

  if (!user)
    return (
      <main className="mx-auto max-w-[560px] px-5 py-24 text-center">
        <h1 className="font-display text-[36px] font-semibold tracking-[-0.03em]">Кабінет клієнта</h1>
        <p className="mt-3 text-[16px] text-graphite">Увійдіть, щоб бачити свої замовлення, рахунки і точні ціни.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/register?login=1" className="rounded-full border border-ink px-6 py-3 text-[15px] font-medium">Увійти</Link>
          <Link href="/register" className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-white">Зареєструватися</Link>
        </div>
      </main>
    );

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-10 md:px-8">
      {welcome && (
        <div className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl bg-ok-soft px-5 py-4 text-ok">
          <p className="flex-1 text-[15px]">Готово, ціни відкрито. Тепер у каталозі ви бачите точні ціни і залишки.</p>
          <Link href="/catalog" className="rounded-full bg-ok px-5 py-2.5 text-[15px] font-medium text-white">Перейти в каталог</Link>
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Кабінет">
          {["Мої замовлення", "Рахунки", "Документи", "Баланс і борг", "Мої ціни", "Профіль"].map((t, i) => (
            <a key={t} href="#" className={`whitespace-nowrap rounded-xl px-4 py-3 text-[15px] ${i === 0 ? "bg-card font-medium shadow-[inset_0_0_0_1px_var(--color-rule)]" : "text-graphite hover:text-ink"}`}>{t}</a>
          ))}
          <button onClick={() => { signOut(); router.push("/"); }} className="whitespace-nowrap rounded-xl px-4 py-3 text-left text-[15px] text-graphite hover:text-ink">Вийти</button>
        </nav>

        <div className="min-w-0 space-y-6">
          <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
            <div>
              <h1 className="font-display text-[clamp(30px,3vw,40px)] font-semibold tracking-[-0.03em]">Вітаємо, {user.name}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[15px] text-graphite">{user.phone} <span className="rounded-full bg-[#E3F2FB] px-2.5 py-0.5 text-[13px] font-medium text-[#1B6E99]">Telegram підключено</span></p>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[["Активні замовлення", "2", ""], ["Ваша знижка", "10%", "text-leaf"], ["Куплено за рік", "9,7 т", ""]].map(([l, v, c]) => (
                  <div key={l} className="rounded-2xl border border-rule bg-card p-4">
                    <div className="text-[13px] text-graphite">{l}</div>
                    <div className={`tnum mt-1 font-display text-[28px] font-semibold tracking-[-0.02em] ${c}`}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col rounded-[24px] bg-ink p-6 text-white">
              <div className="text-[13px] text-white/60">Ваш менеджер</div>
              <div className="mt-3 flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-temper font-display text-[16px] font-medium">Д</span>
                <div><div className="font-display text-[18px] font-medium">Дмитро</div><div className="text-[14px] text-white/60">Металопрокат, на зв'язку</div></div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2">
                <a href="#" className="rounded-full bg-[#229ED9] py-2.5 text-center text-[14px] font-medium">Telegram</a>
                <a href="#" className="rounded-full bg-[#7360F2] py-2.5 text-center text-[14px] font-medium">Viber</a>
              </div>
            </div>
          </div>

          <section className="rounded-[24px] border border-rule bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-6">
              <h2 className="font-display text-[20px] font-medium">Історія замовлень</h2>
              <div className="flex gap-1 rounded-full bg-paper p-1">
                {([["all", "Усі"], ["active", "Активні"], ["done", "Виконані"]] as const).map(([k, l]) => (
                  <button key={k} onClick={() => setFilter(k)} className={`h-9 rounded-full px-4 text-[14px] font-medium ${filter === k ? "bg-card shadow-[0_1px_2px_rgba(21,24,28,.12)]" : "text-graphite"}`}>{l}</button>
                ))}
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-[15px]">
                <thead><tr className="text-[13px] text-graphite"><th className="px-6 py-2 font-normal">Номер</th><th className="px-3 py-2 font-normal">Позиції</th><th className="px-3 py-2 font-normal">Обсяг</th><th className="px-3 py-2 text-right font-normal">Сума</th><th className="px-6 py-2 font-normal">Статус</th></tr></thead>
                <tbody>
                  {rows.map((o) => (
                    <tr key={o.id} onClick={() => setSel(o.id)} className={`cursor-pointer border-t border-rule-soft ${sel === o.id ? "bg-temper-soft/50" : "hover:bg-paper/60"}`}>
                      <td className="tnum px-6 py-4 font-medium"><button className="text-left" onClick={() => setSel(o.id)}>{o.id}</button></td>
                      <td className="px-3 py-4"><div className="font-medium">{o.title}</div><div className="text-[13px] text-graphite">{o.date}, {o.dir}</div></td>
                      <td className="tnum px-3 py-4">{o.qty}</td>
                      <td className="tnum px-3 py-4 text-right font-medium">{o.sum} грн</td>
                      <td className="px-6 py-4"><span className={`rounded-full px-3 py-1 text-[13px] font-medium ${badge[o.st]}`}>{ST[o.st]}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-6 rounded-[24px] border border-rule bg-card p-6 md:grid-cols-[1fr_240px]">
            <div>
              <div className="text-[14px] text-graphite">Замовлення {s.id}</div>
              <h2 className="mt-1 font-display text-[22px] font-medium tracking-[-0.01em]">{s.title}, {s.qty}</h2>
              <ol className="mt-8 grid grid-cols-5 gap-2">
                {ST.map((l, i) => (
                  <li key={l}>
                    <div className={`h-1.5 rounded-full ${i <= s.st ? "bg-temper" : "bg-rule"}`} />
                    <div className={`mt-3 text-[14px] ${i <= s.st ? "font-medium" : "text-graphite"}`}>{l}</div>
                    <div className="text-[12.5px] text-graphite">{i <= s.st ? (s.st === 4 && i === 4 ? s.date : when[i]) : "—"}</div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex flex-col gap-2">
              <a href="#" className="rounded-full border border-ink py-3 text-center text-[15px] font-medium hover:bg-ink hover:text-white">Завантажити рахунок</a>
              <Link href="/catalog" className="rounded-full bg-temper py-3 text-center text-[15px] font-medium text-white hover:bg-temper-deep">Повторити замовлення</Link>
            </div>
          </section>
        </div>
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
