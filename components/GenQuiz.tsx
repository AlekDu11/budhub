"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useItems, useMedia, lineOf, type Item } from "@/components/RealCatalog";
import { useAuth } from "@/components/auth";
import { openCallback } from "@/lib/leadStore";
import { Ico, I } from "@/components/Icons";
import { fmt } from "@/lib/data";
import { itemHref } from "@/lib/seo";
import { searchTitle } from "@/lib/title";

/** Appliances: running watts and the start-up surge multiplier (motors draw 2–3× for a few seconds). */
const LOADS = [
  { id: "light", t: "Світло, роутер, телефони", w: 100, k: 1 },
  { id: "tv", t: "Телевізор, ноутбук", w: 200, k: 1 },
  { id: "fridge", t: "Холодильник", w: 250, k: 3 },
  { id: "boiler", t: "Газовий котел", w: 150, k: 1.5 },
  { id: "pump", t: "Насос або насосна станція", w: 900, k: 3 },
  { id: "kettle", t: "Чайник або мікрохвильовка", w: 2000, k: 1 },
  { id: "heater", t: "Обігрівач", w: 2000, k: 1 },
  { id: "bwater", t: "Бойлер", w: 1500, k: 1 },
  { id: "tool", t: "Електроінструмент", w: 1500, k: 2 },
] as const;

const PLACES = [
  { id: "flat", t: "Квартира", d: "генератор у квартирі ставити не можна" },
  { id: "house", t: "Приватний будинок", d: "генератор стоятиме на вулиці" },
  { id: "dacha", t: "Дача", d: "час від часу" },
  { id: "biz", t: "Бізнес, майстерня", d: "довго і щодня" },
] as const;
const HOURS = [{ id: "s", t: "До 4 годин" }, { id: "m", t: "4–10 годин" }, { id: "l", t: "Понад 10 годин" }] as const;
const BUDGET = [{ id: 20000, t: "До 20 000 грн" }, { id: 40000, t: "До 40 000 грн" }, { id: 80000, t: "До 80 000 грн" }, { id: 1e9, t: "Не важливо" }] as const;

type Kind = "petrol" | "inverter" | "diesel" | "station";
const KIND: Record<Kind, string> = { petrol: "бензиновий генератор", inverter: "інверторний генератор", diesel: "дизельний генератор", station: "зарядна станція" };

/** Rated kW of a generator / inverter watts of a station, from its name and description. */
function powerKw(it: Item): number {
  const t = `${it.n} ${it.d}`;
  const kw = t.match(/(\d+(?:[.,]\d+)?)\s*[кК][Вв]т(?![\s·*]*год)/);
  if (kw) return Number(kw[1].replace(",", "."));
  const w = t.match(/(\d{3,5})\s*W(?!h)/);
  return w ? Number(w[1]) / 1000 : 0;
}
const kindOf = (it: Item): Kind | null =>
  /зарядна станц/i.test(it.n) ? "station" : /інвертор/i.test(it.n) && /електростанц|генератор/i.test(it.n) ? "inverter" : /дизель/i.test(it.n) && /електростанц|генератор/i.test(it.n) ? "diesel" : /електростанц|генератор/i.test(it.n) && /бензин/i.test(it.n) ? "petrol" : null;

/** Anonymous funnel counters (see /api/ev); never blocks the UI. */
const track = (e: string) => { try { navigator.sendBeacon?.("/api/ev", new Blob([JSON.stringify({ e })], { type: "application/json" })); } catch {} };

export function GenQuiz() {
  const { items } = useItems("gen");
  const { get, url } = useMedia();
  const { addToCart } = useAuth();
  const [step, setStep] = useState(0);
  const [place, setPlace] = useState<string>("");
  const [loads, setLoads] = useState<string[]>(["light", "fridge", "boiler"]);
  const [hours, setHours] = useState<string>("");
  const [budget, setBudget] = useState<number>(0);
  const [added, setAdded] = useState<number[]>([]);
  useEffect(() => { track("quiz_open"); }, []);
  useEffect(() => { if (step === 1) track("quiz_start"); if (step === 4) track("quiz_done"); }, [step]);

  // need = everything running together + the biggest start-up surge, with 25% headroom
  const need = useMemo(() => {
    const sel = LOADS.filter((l) => loads.includes(l.id));
    const run = sel.reduce((s, l) => s + l.w, 0);
    const surge = Math.max(0, ...sel.map((l) => l.w * (l.k - 1)));
    return Math.max(1, Math.ceil(((run + surge) * 1.25) / 100) / 10);
  }, [loads]);

  const kinds: Kind[] = useMemo(() => {
    if (place === "flat") return need <= 2.4 ? ["station"] : ["station", "inverter"];
    if (hours === "l" || place === "biz") return need >= 4 ? ["diesel", "petrol"] : ["petrol", "diesel", "inverter"];
    if (loads.includes("boiler") || loads.includes("tv")) return ["inverter", "petrol"];
    return ["petrol", "inverter"];
  }, [place, hours, need, loads]);

  const picks = useMemo(() => {
    if (!items) return [];
    const ok = items.filter((it) => it.q > 0 && (it.sp || it.p) > 0).map((it) => ({ it, k: kindOf(it), kw: powerKw(it) })).filter((x) => x.k && kinds.includes(x.k) && x.kw > 0);
    const fits = ok.filter((x) => x.kw >= need && (x.it.sp || x.it.p) <= budget).sort((a, b) => kinds.indexOf(a.k!) - kinds.indexOf(b.k!) || (a.it.sp || a.it.p) - (b.it.sp || b.it.p));
    // one per kind first, then the cheapest others
    const out: typeof ok = [];
    for (const k of kinds) { const x = fits.find((f) => f.k === k); if (x) out.push(x); }
    for (const x of fits) if (out.length < 3 && !out.includes(x)) out.push(x);
    return out.slice(0, 3);
  }, [items, kinds, need, budget]);

  const nearest = useMemo(() => {
    if (!items || picks.length) return [];
    return items.filter((it) => it.q > 0 && (it.sp || it.p) > 0 && kindOf(it) && powerKw(it) >= need).sort((a, b) => (a.sp || a.p) - (b.sp || b.p)).slice(0, 3);
  }, [items, picks, need]);

  const summary = `Підбір генератора: ${PLACES.find((p) => p.id === place)?.t ?? ""}; ${LOADS.filter((l) => loads.includes(l.id)).map((l) => l.t.toLowerCase()).join(", ")}; ${HOURS.find((h) => h.id === hours)?.t ?? ""}; потрібно ≈${need} кВт`;
  const Opt = ({ on, onClick, t, d }: { on: boolean; onClick: () => void; t: string; d?: string }) => (
    <button type="button" onClick={onClick} aria-pressed={on} className={`flex w-full items-start gap-3 rounded-2xl p-4 text-left transition-shadow ${on ? "bg-temper-soft shadow-[inset_0_0_0_2px_var(--color-temper)]" : "bg-card shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1.5px_var(--color-temper)]"}`}>
      <span className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-md ${on ? "bg-temper text-white" : "shadow-[inset_0_0_0_1.5px_var(--color-rule)]"}`}>{on && <Ico d="M5 12l5 5 9-10" className="h-3.5 w-3.5" />}</span>
      <span><span className="block text-[16px] font-semibold">{t}</span>{d && <span className="mt-0.5 block text-[13.5px] text-graphite">{d}</span>}</span>
    </button>
  );
  const next = () => setStep((s) => s + 1);
  const steps = ["Де", "Що живити", "Як довго", "Бюджет"];

  return (
    <div className="rounded-[28px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] md:p-8">
      {step < 4 && (
        <>
          <ol className="flex gap-2" aria-label="Кроки">{steps.map((s, i) => <li key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-temper" : "bg-rule-soft"}`}><span className="sr-only">{s}</span></li>)}</ol>
          <p className="mt-4 text-[13.5px] font-semibold text-temper">Крок {step + 1} з 4</p>
        </>
      )}

      {step === 0 && (
        <section>
          <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em]">Де потрібне світло?</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{PLACES.map((p) => <Opt key={p.id} on={place === p.id} onClick={() => { setPlace(p.id); next(); }} t={p.t} d={p.d} />)}</div>
        </section>
      )}

      {step === 1 && (
        <section>
          <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em]">Що має працювати одночасно?</h2>
          <p className="mt-1 text-[15px] text-graphite">Позначте все, що вмикатимете разом під час відключення.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{LOADS.map((l) => <Opt key={l.id} on={loads.includes(l.id)} onClick={() => setLoads((v) => (v.includes(l.id) ? v.filter((x) => x !== l.id) : [...v, l.id]))} t={l.t} d={`≈ ${l.w >= 1000 ? `${l.w / 1000} кВт` : `${l.w} Вт`}${l.k > 1 ? `, на старті до ×${l.k}` : ""}`} />)}</div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[15px]">Потрібна потужність: <b className="tnum text-[18px]">≈ {need} кВт</b> <span className="text-graphite">(з запасом 25% і пусковими струмами)</span></p>
            <button disabled={!loads.length} onClick={next} className="h-12 rounded-xl bg-temper px-6 text-[16px] font-semibold text-white disabled:opacity-40">Далі</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em]">Як довго зазвичай немає світла?</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">{HOURS.map((h) => <Opt key={h.id} on={hours === h.id} onClick={() => { setHours(h.id); next(); }} t={h.t} />)}</div>
        </section>
      )}

      {step === 3 && (
        <section>
          <h2 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em]">На яку суму розраховуєте?</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{BUDGET.map((b) => <Opt key={b.id} on={budget === b.id} onClick={() => { setBudget(b.id); next(); }} t={b.t} />)}</div>
        </section>
      )}

      {step === 4 && (
        <section>
          <p className="text-[13.5px] font-semibold text-temper">Ваш підбір</p>
          <h2 className="mt-1 font-display text-[clamp(24px,2.6vw,32px)] font-semibold leading-tight tracking-[-0.02em]">Вам підійде {KIND[kinds[0]]} від {need} кВт</h2>
          <p className="mt-2 max-w-[70ch] text-[15.5px] leading-relaxed text-graphite">
            {kinds[0] === "station" ? "У квартирі генератор ставити не можна, тож зарядна станція — тиха, без пального, працює просто в кімнаті і живить котел, роутер і світло без перерви."
              : kinds[0] === "diesel" ? "Для довгих щоденних відключень дизель економніший на пальному і має більший ресурс двигуна."
              : kinds[0] === "inverter" ? "Інвертор дає стабільну напругу — безпечно для котла, телевізора і зарядок, і тихіший за звичайний генератор."
              : "Бензиновий генератор — найкраще співвідношення ціни і потужності для будинку і дачі."}
            {" "}Ставте генератор лише на вулиці й підключайте через перекидний рубильник.
          </p>

          {!items && <p className="mt-6 text-graphite">Підбираємо моделі…</p>}
          {(picks.length ? picks.map((x) => x.it) : nearest).length > 0 && (
            <>
              {!picks.length && <p className="mt-6 rounded-xl bg-paper p-3 text-[14.5px]">У вашому бюджеті потрібної потужності немає. Ось найближчі варіанти — або менеджер підбере альтернативу.</p>}
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {(picks.length ? picks.map((x) => x.it) : nearest).map((it) => {
                  const md = get(it.c);
                  const price = it.sp || it.p;
                  return (
                    <div key={it.c} className="flex flex-col rounded-[22px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]">
                      <Link href={itemHref("gen", it)} className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-white">{md ? <img src={url(md.i[0])} alt="" className="h-[85%] w-[85%] object-contain" loading="lazy" /> : null}</Link>
                      <p className="mt-3 text-[13px] font-semibold text-temper">{KIND[kindOf(it)!]} · {powerKw(it)} кВт</p>
                      <Link href={itemHref("gen", it)} className="mt-1 line-clamp-2 text-[15.5px] font-semibold leading-snug hover:text-temper">{searchTitle(it.n, it.b)}</Link>
                      <p className="tnum mt-2 text-[22px] font-bold">{fmt(price)} <span className="text-[14px] font-medium">грн</span></p>
                      <div className="mt-auto flex gap-2 pt-3">
                        <button onClick={() => { addToCart(lineOf(it, "gen", md ? url(md.i[0]) : undefined)); setAdded((v) => [...v, it.c]); track("quiz_cart"); }} className={`h-11 flex-1 rounded-xl text-[15px] font-semibold text-white ${added.includes(it.c) ? "bg-leaf" : "bg-temper hover:bg-temper-deep"}`}>{added.includes(it.c) ? "У кошику" : "В кошик"}</button>
                        <Link href={itemHref("gen", it)} className="grid h-11 place-items-center rounded-xl px-3 text-[14px] font-semibold shadow-[inset_0_0_0_1px_var(--color-rule)] hover:bg-paper">Деталі</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[22px] bg-ink p-5 text-white">
            <p className="min-w-[220px] flex-1 text-[16px] font-semibold">Сумніваєтесь? Менеджер перевірить розрахунок і порадить модель під ваш будинок.</p>
            <button onClick={() => { openCallback(summary); track("quiz_call"); }} className="h-12 rounded-xl bg-temper px-5 text-[15.5px] font-semibold">Передзвоніть мені</button>
            <a href={`https://t.me/diyatorg_bot`} target="_blank" rel="noopener" className="grid h-12 place-items-center rounded-xl bg-[#229ED9] px-5 text-[15.5px] font-semibold">Telegram</a>
          </div>
          <button onClick={() => setStep(0)} className="mt-4 text-[14.5px] font-semibold text-temper hover:underline">Пройти ще раз</button>
        </section>
      )}

      {step > 0 && step < 4 && <button onClick={() => setStep((s) => s - 1)} className="mt-6 inline-flex items-center gap-1 text-[14.5px] font-semibold text-graphite hover:text-ink"><Ico d="M15 18l-6-6 6-6" className="h-4 w-4" />Назад</button>}
    </div>
  );
}
