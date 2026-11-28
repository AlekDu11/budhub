"use client";
import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";

const list = [
  { id: "tg", name: "Telegram-бот", text: "Сповіщення менеджерам про нові заявки і вхід клієнтів в один клік", color: "#229ED9", on: true },
  { id: "viber", name: "Viber", text: "Повідомлення від клієнтів потрапляють у картку заявки", color: "#7360F2", on: true },
  { id: "wa", name: "WhatsApp Business", text: "Діалоги з клієнтами в одній стрічці з іншими каналами", color: "#1C8C4E", on: false },
  { id: "mail", name: "Пошта", text: "Дублювати заявки на пошту відділу продажів", color: "#565F6A", on: true },
  { id: "sheets", name: "Google Sheets", text: "Вивантаження заявок і клієнтів у таблицю щодня", color: "#1E8E3E", on: false },
  { id: "bas", name: "1С / BAS", text: "Обмін рахунками і залишками з обліковою системою", color: "#B8860B", on: false },
];

export default function Integrations() {
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(list.map((l) => [l.id, l.on])));
  return (
    <AdminShell title="Месенджери та інтеграції" sub="Куди падають заявки і як система обмінюється даними">
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((l) => (
            <li key={l.id} className="flex flex-col rounded-[20px] border border-rule bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl font-display text-[15px] font-semibold text-white" style={{ background: l.color }}>{l.name[0]}</span>
                <button role="switch" aria-checked={on[l.id]} aria-label={`${l.name}: ${on[l.id] ? "вимкнути" : "увімкнути"}`} onClick={() => setOn({ ...on, [l.id]: !on[l.id] })} className={`relative h-7 w-12 rounded-full transition-colors ${on[l.id] ? "bg-temper" : "bg-rule"}`}>
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on[l.id] ? "left-6" : "left-1"}`} />
                </button>
              </div>
              <div className="mt-4 font-display text-[17px] font-medium">{l.name}</div>
              <p className="mt-1 text-[14px] leading-snug text-graphite">{l.text}</p>
              <span className={`mt-4 text-[13px] ${on[l.id] ? "text-ok" : "text-graphite"}`}>{on[l.id] ? "Підключено" : "Не підключено"}</span>
            </li>
          ))}
        </ul>

        <section className="rounded-[20px] border border-rule bg-card p-6">
          <h2 className="font-display text-[18px] font-medium">Так менеджер бачить нову заявку в Telegram</h2>
          <div className="mt-5 rounded-2xl bg-[#E6EBEE] p-4">
            <div className="max-w-[320px] rounded-2xl rounded-tl-md bg-white p-4 text-[14.5px] leading-relaxed shadow-sm">
              <div className="font-medium">Нова заявка з сайту</div>
              <div className="mt-2">Олександр К., ТОВ «Будівельник»</div>
              <div className="tnum">+380 67 ••• •• 12</div>
              <div className="mt-2">Арматура А500С Ø12, 4 т<br />Доставка: Київ</div>
              <div className="mt-2 text-graphite">Джерело: Google Ads<br />Сума: ≈ 140 000 грн</div>
              <div className="mt-3 grid grid-cols-2 gap-1.5 text-center text-[13.5px] font-medium text-[#229ED9]">
                <span className="rounded-lg bg-[#EAF5FC] py-2">Взяти в роботу</span>
                <span className="rounded-lg bg-[#EAF5FC] py-2">Відкрити в CRM</span>
              </div>
            </div>
          </div>
          <p className="mt-4 text-[13.5px] text-graphite">Хто першим натисне «Взяти в роботу», стає відповідальним менеджером. Решта бачить, що заявку вже взяли.</p>
        </section>
      </div>
    </AdminShell>
  );
}
