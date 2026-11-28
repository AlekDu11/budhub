"use client";
import { useEffect, useState } from "react";
import { readLeads } from "@/lib/leadStore";
import { AdminShell } from "@/components/AdminShell";
import { leads as seed, stages, type Lead } from "@/lib/leads";

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>(seed);
  const [open, setOpen] = useState<Lead | null>(null);
  const [dir, setDir] = useState("Усі");
  useEffect(() => {
    const site = readLeads().map((l, i): Lead => ({ id: l.id, name: l.name, company: l.kind, phone: l.phone, dir: /Фасад/.test(l.note) ? "Фасад" : /Будмат/.test(l.note) ? "Будматеріали" : "Металопрокат", source: "Сайт, форма", stage: "Нова", manager: "—", sum: "—", time: "щойно", note: l.note }));
    if (site.length) setLeads([...site, ...seed]);
  }, []);
  const shown = leads.filter((l) => dir === "Усі" || l.dir === dir);
  const move = (l: Lead, s: Lead["stage"]) => {
    const nl = { ...l, stage: s, manager: l.manager === "—" ? "Дмитро" : l.manager };
    setLeads((xs) => xs.map((x) => (x.id === l.id ? nl : x)));
    setOpen(nl);
  };

  return (
    <AdminShell
      title="Заявки і клієнти"
      sub="Кожна реєстрація і повідомлення з месенджерів потрапляє сюди автоматично"
      actions={
        <div className="flex flex-wrap gap-1 rounded-full bg-card p-1 shadow-[inset_0_0_0_1px_var(--color-rule)]">
          {["Усі", "Металопрокат", "Фасад", "Будматеріали"].map((d) => (
            <button key={d} onClick={() => setDir(d)} className={`h-9 rounded-full px-4 text-[14px] font-medium ${dir === d ? "bg-ink text-white" : "text-graphite"}`}>{d}</button>
          ))}
        </div>
      }
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((s) => {
          const col = shown.filter((l) => l.stage === s);
          return (
            <section key={s} className="w-[270px] flex-none">
              <h2 className="flex items-center justify-between px-1 text-[14px] font-medium">
                {s} <span className="tnum rounded-full bg-card px-2 text-[12.5px] text-graphite shadow-[inset_0_0_0_1px_var(--color-rule)]">{col.length}</span>
              </h2>
              <div className="mt-3 space-y-3">
                {col.map((l) => (
                  <button key={l.id} onClick={() => setOpen(l)} className={`block w-full rounded-2xl border bg-card p-4 text-left hover:border-ink ${open?.id === l.id ? "border-ink" : "border-rule"}`}>
                    <div className="flex justify-between gap-2 text-[12.5px] text-graphite"><span>{l.dir}</span><span>{l.time}</span></div>
                    <div className="mt-2 text-[15px] font-medium">{l.name}</div>
                    <div className="text-[13px] text-graphite">{l.company}</div>
                    <p className="mt-2 text-[13.5px] leading-snug">{l.note}</p>
                    <div className="mt-3 flex items-center justify-between text-[13px]">
                      <span className="tnum font-medium">{l.sum} грн</span>
                      <span className="text-graphite">{l.source}</span>
                    </div>
                  </button>
                ))}
                {col.length === 0 && <div className="rounded-2xl border border-dashed border-rule p-4 text-[13px] text-graphite">Порожньо</div>}
              </div>
            </section>
          );
        })}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/30" onClick={() => setOpen(null)}>
          <aside role="dialog" aria-label={`Заявка ${open.name}`} className="h-full w-full max-w-[440px] overflow-y-auto bg-card p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[13px] text-graphite">{open.dir}, {open.time}</div>
                <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em]">{open.name}</h2>
                <div className="text-[15px] text-graphite">{open.company}</div>
              </div>
              <button onClick={() => setOpen(null)} aria-label="Закрити" className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper">
                <svg viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
              </button>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-[14.5px]">
              <div><dt className="text-graphite">Телефон</dt><dd className="tnum mt-0.5 font-medium">{open.phone}</dd></div>
              <div><dt className="text-graphite">Джерело</dt><dd className="mt-0.5 font-medium">{open.source}</dd></div>
              <div><dt className="text-graphite">Менеджер</dt><dd className="mt-0.5 font-medium">{open.manager}</dd></div>
              <div><dt className="text-graphite">Сума</dt><dd className="tnum mt-0.5 font-medium">{open.sum} грн</dd></div>
            </dl>
            <div className="mt-6 rounded-2xl bg-paper p-4 text-[14.5px] leading-relaxed">{open.note}</div>
            <div className="mt-6 text-[14px] font-medium">Етап</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {stages.map((s) => (
                <button key={s} onClick={() => move(open, s)} className={`h-10 rounded-full px-4 text-[14px] ${open.stage === s ? "bg-ink text-white" : "border border-rule hover:border-ink"}`}>{s}</button>
              ))}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-2">
              <a href="#" className="rounded-full bg-[#229ED9] py-3 text-center text-[14px] font-medium text-white">Написати в Telegram</a>
              <a href="#" className="rounded-full border border-ink py-3 text-center text-[14px] font-medium">Подзвонити</a>
            </div>
            <div className="mt-8 border-t border-rule pt-5 text-[14px]">
              <div className="font-medium">Історія</div>
              <ul className="mt-3 space-y-2.5 text-graphite">
                <li>Зареєструвався через {open.source}</li>
                <li>Переглянув 6 товарів, відкрив ціни</li>
                <li>Залишив заявку з кошика</li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </AdminShell>
  );
}
