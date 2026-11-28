"use client";
import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";

const suppliers = [
  { name: "«Дніпро-Прокат»", dir: "Компанія 1", fmt: "Excel, щодня", items: 412, upd: "сьогодні 09:00", auto: true },
  { name: "«Схід-Метал»", dir: "Компанія 1", fmt: "Google Sheets", items: 365, upd: "сьогодні 08:40", auto: true },
  { name: "«Захід-Сталь»", dir: "Компанія 1", fmt: "Excel поштою", items: 298, upd: "вчора 18:15", auto: false },
  { name: "«Фасад-Опт»", dir: "Компанія 2", fmt: "CSV за посиланням", items: 186, upd: "сьогодні 07:30", auto: true },
  { name: "«Покрівля-Центр»", dir: "Компанія 3", fmt: "XML API", items: 240, upd: "сьогодні 06:00", auto: true },
];

const fileCols = ["Найменування", "Марка", "Розмір", "Ціна, грн/т з ПДВ", "Залишок, т", "Склад"];
const fields = ["Назва товару", "Марка сталі", "Розмір", "Ціна", "Наявність", "Склад", "Не імпортувати"];
const sample = [
  ["Арматура А500С", "А500С", "12", "32 900", "64", "Дніпро"],
  ["Труба б/ш", "20", "57х3,5", "59 900", "12", "Дніпро"],
  ["Швелер гк", "Ст3", "10", "39 900", "31", "Кривий Ріг"],
];
const changes = [
  { name: "Арматура А500С Ø12", old: "33 400", now: "32 900", d: -1.5 },
  { name: "Балка двотаврова 20Б1", old: "43 100", now: "43 950", d: 2.0 },
  { name: "Лист оцинкований 0,7 мм", old: "52 900", now: "52 900", d: 0 },
  { name: "Труба безшовна 57×3,5", old: "61 200", now: "59 900", d: -2.1 },
  { name: "Кутник 50×5", old: "—", now: "35 200", d: 99 },
];

export default function Prices() {
  const [step, setStep] = useState(0);
  const [map, setMap] = useState<string[]>(["Назва товару", "Марка сталі", "Розмір", "Ціна", "Наявність", "Склад"]);
  const [published, setPublished] = useState(false);

  return (
    <AdminShell title="Прайси постачальників" sub="Кожна компанія завантажує прайси своїх постачальників. Система зводить їх в один каталог, і сайт бере ціни й наявність звідси.">
      <section className="overflow-hidden rounded-[20px] border border-rule bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <thead><tr className="text-[13px] text-graphite"><th className="px-6 py-3 font-normal">Постачальник</th><th className="px-3 py-3 font-normal">Чий прайс</th><th className="px-3 py-3 font-normal">Формат</th><th className="px-3 py-3 text-right font-normal">Позицій</th><th className="px-3 py-3 font-normal">Оновлено</th><th className="px-6 py-3 font-normal">Автооновлення</th></tr></thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.name} className="border-t border-rule-soft">
                  <td className="px-6 py-3.5 font-medium">{s.name}</td>
                  <td className="px-3 py-3.5 text-graphite">{s.dir}</td>
                  <td className="px-3 py-3.5 text-graphite">{s.fmt}</td>
                  <td className="tnum px-3 py-3.5 text-right">{s.items}</td>
                  <td className="px-3 py-3.5">{s.upd}</td>
                  <td className="px-6 py-3.5"><span className={`rounded-full px-3 py-1 text-[12.5px] font-medium ${s.auto ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"}`}>{s.auto ? "Увімкнено" : "Вручну"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 rounded-[20px] border border-rule bg-card p-6 md:p-8">
        <h2 className="font-display text-[22px] font-medium tracking-[-0.01em]">Завантажити новий прайс</h2>
        <ol className="mt-5 flex flex-wrap gap-2 text-[14px]">
          {["Файл", "Відповідність колонок", "Перевірка змін"].map((t, i) => (
            <li key={t} className={`flex items-center gap-2 rounded-full px-4 py-2 ${i === step ? "bg-ink text-white" : i < step ? "bg-temper-soft text-temper-deep" : "bg-paper text-graphite"}`}>
              <span className="tnum">{i + 1}.</span> {t}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1fr]">
            <div>
              <label htmlFor="sup" className="text-[14px] font-medium">Постачальник</label>
              <select id="sup" className="mt-2 h-12 w-full rounded-xl border border-rule bg-card px-3 text-[15px]">
                {suppliers.map((s) => <option key={s.name}>{s.name}</option>)}
              </select>
              <label htmlFor="markup" className="mt-5 block text-[14px] font-medium">Націнка на цей прайс</label>
              <div className="mt-2 flex items-center gap-3">
                <input id="markup" defaultValue="8" className="tnum h-12 w-24 rounded-xl border border-rule px-3 text-[15px]" />
                <span className="text-[15px] text-graphite">% до ціни постачальника</span>
              </div>
            </div>
            <button onClick={() => setStep(1)} className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-mist bg-paper p-6 text-center hover:border-ink">
              <svg viewBox="0 0 24 24" className="h-8 w-8 text-temper" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
              <span className="mt-3 font-medium">Перетягніть файл або натисніть</span>
              <span className="mt-1 text-[13px] text-graphite">Excel, CSV, XML або посилання на Google Sheets</span>
              <span className="mt-4 rounded-full bg-card px-4 py-2 text-[13px] shadow-[inset_0_0_0_1px_var(--color-rule)]">Демо: price_dnipro_28-11.xlsx</span>
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="mt-6">
            <p className="text-[15px] text-graphite">Вкажіть, що означає кожна колонка. Система запам'ятає це для постачальника, і наступні прайси підтягнуться автоматично.</p>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-[14px]">
                <thead>
                  <tr>{fileCols.map((c, i) => (
                    <th key={c} className="px-2 pb-3 align-bottom font-normal">
                      <div className="text-[12.5px] text-graphite">{c}</div>
                      <label className="sr-only" htmlFor={`col${i}`}>Поле для колонки {c}</label>
                      <select id={`col${i}`} value={map[i]} onChange={(e) => setMap(map.map((m, j) => (j === i ? e.target.value : m)))} className="mt-1.5 h-10 w-full rounded-lg border border-ink bg-card px-2 text-[14px] font-medium">
                        {fields.map((f) => <option key={f}>{f}</option>)}
                      </select>
                    </th>
                  ))}</tr>
                </thead>
                <tbody>{sample.map((r, i) => <tr key={i} className="border-t border-rule-soft">{r.map((c, j) => <td key={j} className="tnum px-2 py-2.5 text-graphite">{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => setStep(0)} className="h-11 rounded-full border border-rule px-5 text-[15px]">Назад</button>
              <button onClick={() => setStep(2)} className="h-11 rounded-full bg-ink px-6 text-[15px] font-medium text-white hover:bg-temper">Перевірити зміни</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6">
            <div className="grid gap-3 sm:grid-cols-4">
              {[["412", "позицій у файлі"], ["396", "зіставлено з каталогом"], ["9", "нових товарів"], ["7", "потребують перевірки"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-paper p-4"><div className="tnum font-display text-[26px] font-semibold">{v}</div><div className="text-[13px] text-graphite">{l}</div></div>
              ))}
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[15px]">
                <thead><tr className="text-[13px] text-graphite"><th className="py-2 font-normal">Позиція</th><th className="py-2 text-right font-normal">Було, грн/т</th><th className="py-2 text-right font-normal">Стало, грн/т</th><th className="py-2 text-right font-normal">Зміна</th></tr></thead>
                <tbody>
                  {changes.map((c) => (
                    <tr key={c.name} className="border-t border-rule-soft">
                      <td className="py-3">{c.name}</td>
                      <td className="tnum py-3 text-right text-graphite">{c.old}</td>
                      <td className="tnum py-3 text-right font-medium">{c.now}</td>
                      <td className={`tnum py-3 text-right font-medium ${c.d === 99 ? "text-temper" : c.d < 0 ? "text-ok" : c.d > 0 ? "text-straw" : "text-graphite"}`}>{c.d === 99 ? "новий" : c.d === 0 ? "без змін" : `${c.d > 0 ? "+" : ""}${c.d}%`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button onClick={() => { setStep(1); setPublished(false); }} className="h-11 rounded-full border border-rule px-5 text-[15px]">Назад</button>
              <button onClick={() => setPublished(true)} disabled={published} className="h-11 rounded-full bg-temper px-6 text-[15px] font-medium text-white hover:bg-temper-deep disabled:bg-ok">{published ? "Опубліковано на сайті" : "Опублікувати ціни"}</button>
              {published && <button onClick={() => { setStep(0); setPublished(false); }} className="text-[15px] font-medium text-temper">Завантажити ще один прайс</button>}
            </div>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
