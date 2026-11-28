"use client";
import Link from "next/link";
import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { leads } from "@/lib/leads";

const days = ["21.11", "22.11", "23.11", "24.11", "25.11", "26.11", "27.11", "28.11"];
const regs = [6, 9, 4, 3, 11, 14, 12, 8];
const orders = [2, 3, 1, 1, 4, 5, 4, 2];

export default function Admin() {
  const [range, setRange] = useState("7 днів");
  const max = Math.max(...regs);
  return (
    <AdminShell
      title="Огляд"
      sub="Демо-дані. Після запуску тут будуть реальні реєстрації і заявки."
      actions={
        <div className="flex gap-1 rounded-full bg-card p-1 shadow-[inset_0_0_0_1px_var(--color-rule)]">
          {["Сьогодні", "7 днів", "30 днів"].map((r) => (
            <button key={r} onClick={() => setRange(r)} className={`h-9 rounded-full px-4 text-[14px] font-medium ${range === r ? "bg-ink text-white" : "text-graphite"}`}>{r}</button>
          ))}
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Нові реєстрації", "67", "+18% до минулого тижня"],
          ["Заявки", "22", "з них 9 з реєстрацій"],
          ["Конверсія в заявку", "32,8%", "реєстрація → заявка"],
          ["Сума заявок", "1,46 млн грн", "середній чек 66 тис"],
        ].map(([l, v, s]) => (
          <div key={l} className="rounded-[20px] border border-rule bg-card p-5">
            <div className="text-[14px] text-graphite">{l}</div>
            <div className="tnum mt-2 font-display text-[32px] font-semibold tracking-[-0.03em]">{v}</div>
            <div className="mt-1 text-[13px] text-graphite">{s}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-[20px] border border-rule bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[18px] font-medium">Реєстрації і заявки по днях</h2>
            <div className="flex gap-4 text-[13px] text-graphite">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-temper" />Реєстрації</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-straw" />Заявки</span>
            </div>
          </div>
          <div className="mt-6 flex h-[220px] items-end gap-3 border-b border-rule">
            {days.map((d, i) => (
              <div key={d} className="group relative flex h-full flex-1 items-end justify-center gap-1">
                <div className="w-full max-w-[22px] rounded-t-[4px] bg-temper" style={{ height: `${(regs[i] / max) * 100}%` }} />
                <div className="w-full max-w-[22px] rounded-t-[4px] bg-straw" style={{ height: `${(orders[i] / max) * 100}%` }} />
                <div className="pointer-events-none absolute -top-9 z-10 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[12px] text-white group-hover:block">{regs[i]} реєстр., {orders[i]} заявок</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-3">{days.map((d) => <div key={d} className="tnum flex-1 text-center text-[12px] text-graphite">{d}</div>)}</div>
        </section>

        <section className="rounded-[20px] border border-rule bg-card p-6">
          <h2 className="font-display text-[18px] font-medium">Звідки приходять</h2>
          <ul className="mt-5 space-y-4">
            {[["Google Ads", 38], ["Instagram", 22], ["Органічний пошук", 18], ["Telegram", 14], ["Viber", 8]].map(([n, v]) => (
              <li key={n as string}>
                <div className="flex justify-between text-[14px]"><span>{n}</span><span className="tnum text-graphite">{v}%</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-paper"><div className="h-2 rounded-full bg-temper" style={{ width: `${v}%` }} /></div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[13px] text-graphite">UTM-мітки підтягуються автоматично. Це основа для другого етапу: залучення трафіку.</p>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-[20px] border border-rule bg-card">
          <div className="flex items-center justify-between px-6 pt-6">
            <h2 className="font-display text-[18px] font-medium">Останні заявки</h2>
            <Link href="/admin/leads" className="text-[14px] font-medium text-temper">Усі заявки</Link>
          </div>
          <ul className="mt-3">
            {leads.slice(0, 5).map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-rule-soft px-6 py-3.5">
                <span className="min-w-[180px] flex-1"><span className="block text-[15px] font-medium">{l.name}, {l.company}</span><span className="text-[13px] text-graphite">{l.note}</span></span>
                <span className="text-[13px] text-graphite">{l.source}</span>
                <span className={`rounded-full px-3 py-1 text-[12.5px] font-medium ${l.stage === "Нова" ? "bg-temper-soft text-temper-deep" : l.stage === "Оплачено" ? "bg-ok-soft text-ok" : "bg-paper text-ink"}`}>{l.stage}</span>
                <span className="w-[90px] text-right text-[13px] text-graphite">{l.time}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[20px] border border-rule bg-card p-6">
          <h2 className="font-display text-[18px] font-medium">Прайси</h2>
          <ul className="mt-4 space-y-3 text-[14.5px]">
            {[["«Дніпро-Прокат»", "сьогодні 09:00", true], ["«Схід-Метал»", "сьогодні 08:40", true], ["«Захід-Сталь»", "вчора 18:15", false]].map(([n, t, ok]) => (
              <li key={n as string} className="flex items-center justify-between">
                <span>{n}<span className="block text-[13px] text-graphite">{t}</span></span>
                <span className={`rounded-full px-3 py-1 text-[12.5px] font-medium ${ok ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"}`}>{ok ? "Актуальний" : "Оновити"}</span>
              </li>
            ))}
          </ul>
          <Link href="/admin/prices" className="mt-6 block rounded-full bg-ink py-3 text-center text-[15px] font-medium text-white hover:bg-temper">Завантажити прайс</Link>
        </section>
      </div>
    </AdminShell>
  );
}
