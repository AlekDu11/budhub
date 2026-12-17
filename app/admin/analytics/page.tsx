"use client";
// Аналітика, as in optbudtorg: period, client filter, turnover tiles, months chart, clients (sortable), top products.
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell, Panel, Stats, Table, inp, th, td } from "@/components/AdminShell";
import { useApi } from "@/lib/crm";
import { fmt2 } from "@/lib/docs";

type Res = {
  events: Record<string, number>;
  kpi: { turnover: number; orders: number; buyers: number; avg: number; regs: number; profit: number; sold: number };
  months: { m: string; turnover: number; orders: number }[];
  clients: { id: number; company: string; name: string; orders: number; sum: number; last: string | null }[];
  top: { c: string; name: string; qty: number; sum: number; clients: number }[];
  all: { id: number; name: string }[];
};
const m2 = (n: number) => `${fmt2(n).replace(/,00$/, "")} ₴`;
const PERIODS = [[30, "30 днів"], [90, "90 днів"], [180, "180 днів"], [365, "Рік"], [0, "Весь час"]] as const;
const MONTH = ["січ.", "лют.", "бер.", "квіт.", "трав.", "черв.", "лип.", "серп.", "вер.", "жовт.", "лист.", "груд."];
const short = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} млн` : n >= 1e3 ? `${Math.round(n / 1e3)} тис` : String(Math.round(n)));

export default function Analytics() {
  const [days, setDays] = useState(90);
  const [cust, setCust] = useState(0);
  const [metric, setMetric] = useState<"turnover" | "orders">("turnover");
  const [sort, setSort] = useState<"orders" | "sum" | "avg" | "last">("sum");
  const { data } = useApi<Res>(`/api/admin/analytics?days=${days}&customer=${cust}`);

  // the last six months, empty ones included
  const months = useMemo(() => {
    const out: { m: string; v: number }[] = [];
    const d = new Date(); d.setDate(1);
    for (let i = 5; i >= 0; i--) {
      const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const k = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`;
      const r = data?.months.find((y) => y.m === k);
      out.push({ m: `${MONTH[x.getMonth()]} ${String(x.getFullYear()).slice(2)} р.`, v: r ? r[metric] : 0 });
    }
    return out;
  }, [data, metric]);
  const max = Math.max(1, ...months.map((x) => x.v));
  const total = data?.kpi.turnover || 0;
  const clients = useMemo(() => [...(data?.clients ?? [])].sort((a, b) => {
    const v = (x: typeof a) => (sort === "avg" ? (x.orders ? x.sum / x.orders : 0) : sort === "last" ? (x.last ? Date.parse(x.last) : 0) : x[sort]);
    return v(b) - v(a);
  }), [data, sort]);
  const H = ({ k, t }: { k: typeof sort; t: string }) => <th className={`${th} cursor-pointer text-right`} onClick={() => setSort(k)}>{t}{sort === k ? " ▼" : ""}</th>;

  return (
    <AdminShell>
      <div className="flex flex-wrap gap-2">
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Період" className={inp}>{PERIODS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        <select value={cust} onChange={(e) => setCust(Number(e.target.value))} aria-label="Клієнт" className={`${inp} font-semibold text-[#2563eb]`}>
          <option value={0}>Клієнти: усі ▾</option>{data?.all.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {!data ? <div className="mt-3 h-64 animate-pulse rounded-lg bg-white" /> : (
        <div className="mt-3 space-y-3">
          <Stats items={[[m2(data.kpi.turnover), "оборот (без скасованих)"], [String(data.kpi.orders), "замовлень"], [m2(data.kpi.avg), "середній чек"], [String(data.kpi.buyers), "клієнтів купували"], [String(data.kpi.regs), "нових реєстрацій"], [m2(data.kpi.profit), `прибуток з відвантажень${data.kpi.sold ? ` · маржа ${Math.round((data.kpi.profit / data.kpi.sold) * 100)}%` : ""}`]]} />
          <Panel title="Підбір генератора (квіз)">
            <Stats items={[[String(data.events?.quiz_open ?? 0), "відкрили"], [String(data.events?.quiz_start ?? 0), "почали"], [String(data.events?.quiz_done ?? 0), "дійшли до результату"], [String(data.events?.quiz_cart ?? 0), "додали в кошик"], [String(data.events?.quiz_call ?? 0), "попросили дзвінок"]]} />
          </Panel>
          <Panel title="По місяцях" action={<span className="flex gap-2">{(["turnover", "orders"] as const).map((k) => <button key={k} onClick={() => setMetric(k)} className={`h-9 rounded-lg px-3 text-[13.5px] font-medium ${metric === k ? "bg-[#2563eb] text-white" : "border border-[#d5dbe3]"}`}>{k === "turnover" ? "Оборот, ₴" : "Замовлення"}</button>)}</span>}>
            <div className="flex h-56 items-end gap-3 px-2">
              {months.map((x) => (
                <div key={x.m} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  {x.v > 0 && <span className="text-[11.5px] font-semibold">{metric === "turnover" ? short(x.v) : x.v}</span>}
                  <div className="w-full max-w-[64px] rounded-t bg-[#2563eb]" style={{ height: `${(x.v / max) * 85}%` }} />
                  <span className="text-[11.5px] text-[#6b7280]">{x.m}</span>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Клієнти (клік по заголовку — сортування)">
            <Table head={<><th className={th}>Клієнт</th><H k="orders" t="Замовлень" /><H k="sum" t="Сума" /><H k="avg" t="Сер. чек" /><th className={`${th} text-right`}>Частка</th><H k="last" t="Остання покупка" /></>}>
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className={td}><Link href={`/admin/customers/${c.id}`} className="font-semibold hover:text-[#2563eb]">{c.company || c.name}</Link>{c.company && <span className="block text-[13px] text-[#6b7280]">{c.name}</span>}</td>
                  <td className={`${td} text-right`}>{c.orders}</td>
                  <td className={`${td} text-right font-bold tabular-nums`}>{m2(c.sum)}</td>
                  <td className={`${td} text-right tabular-nums`}>{c.orders ? fmt2(c.sum / c.orders) : "—"}</td>
                  <td className={`${td} text-right`}>{total ? Math.round((c.sum / total) * 100) : 0}%</td>
                  <td className={`${td} text-right`}>{c.last ? <>{new Date(c.last).toLocaleDateString("uk-UA")} <span className="text-[#6b7280]">({Math.floor((Date.now() - Date.parse(c.last)) / 864e5)} дн.)</span></> : <span className="text-[#6b7280]">не замовляв</span>}</td>
                </tr>
              ))}
            </Table>
          </Panel>
          <Panel title="Топ товарів за сумою">
            {!data.top.length ? <p className="text-[13.5px] text-[#6b7280]">Продажів за цей період немає.</p> : (
              <Table head={<><th className={th}>Код</th><th className={th}>Найменування</th><th className={`${th} text-right`}>К-сть</th><th className={`${th} text-right`}>Сума ▼</th><th className={`${th} text-right`}>Клієнтів</th></>}>
                {data.top.map((t) => (
                  <tr key={t.c}><td className={`${td} text-[#6b7280]`}>{t.c.split(":").pop()}</td><td className={td}>{t.name}</td><td className={`${td} text-right tabular-nums`}>{t.qty.toLocaleString("uk-UA")}</td><td className={`${td} text-right font-bold tabular-nums`}>{m2(t.sum)}</td><td className={`${td} text-right`}>{t.clients}</td></tr>
                ))}
              </Table>
            )}
          </Panel>
        </div>
      )}
    </AdminShell>
  );
}
