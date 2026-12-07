"use client";
import Link from "next/link";
import { useState } from "react";
import { fmt, withDiscount } from "@/lib/data";
import { useAuth } from "./auth";
import { openCallback } from "@/lib/leadStore";

type Kind = "rebar" | "pipe" | "sheet";
const PRICE: Record<Kind, number> = { rebar: 32900, pipe: 59900, sheet: 36200 };

function Num({ id, label, value, set, step = 1, suffix }: { id: string; label: string; value: number; set: (n: number) => void; step?: number; suffix: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-[14px] font-medium">{label}</label>
      <div className="mt-2 flex items-center rounded-xl border border-rule bg-white focus-within:border-ink">
        <input id={id} type="number" min={0} step={step} value={value} onChange={(e) => set(Math.max(0, Number(e.target.value)))} className="tnum h-12 w-full min-w-0 rounded-xl bg-transparent px-4 text-[16px] outline-none" />
        <span className="pr-4 text-[14px] text-graphite">{suffix}</span>
      </div>
    </div>
  );
}

export function MetalCalc() {
  const { user } = useAuth();
  const [k, setK] = useState<Kind>("rebar");
  const [d, setD] = useState(12);
  const [D, setDD] = useState(57);
  const [s, setS] = useState(3.5);
  const [t, setT] = useState(4);
  const [w, setW] = useState(1.5);
  const [l, setL] = useState(6);
  const [len, setLen] = useState(1000);
  const [n, setN] = useState(10);

  // kg: rebar 0.00617·d² per m; pipe 0.02466·s·(D−s) per m; sheet 7.85·t per m²
  const kg = k === "rebar" ? 0.00617 * d * d * len : k === "pipe" ? 0.02466 * s * (D - s) * len : 7.85 * t * w * l * n;
  const tons = kg / 1000;
  const cost = tons * PRICE[k];

  return (
    <div className="grid gap-0 overflow-hidden rounded-[28px] border border-rule bg-card lg:grid-cols-[1.25fr_1fr]">
      <div className="p-6 md:p-9">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Тип металу">
          {([["rebar", "Арматура"], ["pipe", "Труба"], ["sheet", "Лист"]] as const).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={k === id} onClick={() => setK(id)} className={`h-11 rounded-full px-5 text-[15px] font-medium ${k === id ? "bg-ink text-white" : "bg-paper hover:bg-rule-soft"}`}>{label}</button>
          ))}
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {k === "rebar" && (<><Num id="c-d" label="Діаметр" value={d} set={setD} suffix="мм" /><Num id="c-len" label="Загальна довжина" value={len} set={setLen} step={10} suffix="м" /></>)}
          {k === "pipe" && (<><Num id="c-D" label="Зовнішній діаметр" value={D} set={setDD} suffix="мм" /><Num id="c-s" label="Товщина стінки" value={s} set={setS} step={0.5} suffix="мм" /><Num id="c-plen" label="Загальна довжина" value={len} set={setLen} step={10} suffix="м" /></>)}
          {k === "sheet" && (<><Num id="c-t" label="Товщина" value={t} set={setT} step={0.5} suffix="мм" /><Num id="c-n" label="Кількість листів" value={n} set={setN} suffix="шт" /><Num id="c-w" label="Ширина" value={w} set={setW} step={0.25} suffix="м" /><Num id="c-l" label="Довжина" value={l} set={setL} step={0.5} suffix="м" /></>)}
        </div>
        <p className="mt-5 text-[13.5px] text-graphite">Розрахунок за теоретичною вагою, густина сталі 7,85 т/м³. Точну вагу партії менеджер звірить за сертифікатом.</p>
      </div>
      <div className="flex flex-col justify-between bg-ink p-6 text-white md:p-9">
        <div>
          <div className="text-[14px] text-white/60">Вага</div>
          <div className="tnum mt-1 font-display text-[clamp(40px,5vw,60px)] font-semibold leading-none tracking-[-0.03em]">{tons.toFixed(3).replace(".", ",")} т</div>
          <div className="tnum mt-2 text-[15px] text-white/60">{fmt(Math.round(kg))} кг</div>
          <div className="mt-8 text-[14px] text-white/60">Вартість</div>
          <div className="tnum mt-1 font-display text-[32px] font-semibold tracking-[-0.02em]">{fmt(Math.round(user ? withDiscount(cost) : cost))} грн</div>
          {user ? (
            <div className="text-[14px] text-[#86EFAC]">з вашою знижкою 10%</div>
          ) : (
            <Link href="/register" className="text-[14px] text-[#86EFAC] underline underline-offset-4">з реєстрацією: {fmt(Math.round(withDiscount(cost)))} грн (−10%)</Link>
          )}
        </div>
        <div className="mt-8 grid gap-2">
          {user ? (
            <button onClick={() => openCallback(`Розрахунок: ${k === "rebar" ? "арматура" : k === "pipe" ? "труба" : "лист"}, ${tons.toFixed(2)} т`)} className="rounded-xl bg-white py-4 text-[16px] font-semibold text-ink">Замовити цей обсяг</button>
          ) : (
            <Link href="/register" className="rounded-xl bg-white py-4 text-center text-[16px] font-semibold text-ink">Отримати −10% і замовити</Link>
          )}
          <button onClick={() => openCallback("Розрахунок металу")} className="rounded-xl border border-white/30 py-3.5 text-[15px] font-medium hover:bg-white/10">Порахувати з менеджером</button>
        </div>
      </div>
    </div>
  );
}
