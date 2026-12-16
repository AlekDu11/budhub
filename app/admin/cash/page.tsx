"use client";
// Каса: money in and out by category (management accounting). Clients' payments come from «Оплачено» on the order.
import Link from "next/link";
import { useState } from "react";
import { AdminShell, Panel, Stats, Table, Toast, Empty, useStaff, btn, btnRed, inp, th, td } from "@/components/AdminShell";
import { useApi, send } from "@/lib/crm";
import { fmt2 } from "@/lib/docs";
import { short } from "@/components/OrderDocs";

type E = { id: number; dir: "in" | "out"; amount: number; category: string; note: string; order_id: number | null; receipt_id: number | null; at: number; by: string | null };
type Res = { entries: E[]; balance: number; cats: { dir: string; category: string; sum: number }[]; in: string[]; out: string[] };
const m2 = (n: number) => `${fmt2(n)} ₴`;

export default function Cash() {
  const { staff } = useStaff();
  const [days, setDays] = useState(30);
  const { data, reload } = useApi<Res>(`/api/admin/cash?days=${days}`);
  const [f, setF] = useState({ dir: "out", amount: "", category: "", note: "" });
  const [msg, setMsg] = useState("");
  const tin = (data?.cats ?? []).filter((c) => c.dir === "in").reduce((s, c) => s + c.sum, 0);
  const tout = (data?.cats ?? []).filter((c) => c.dir === "out").reduce((s, c) => s + c.sum, 0);
  const cats = f.dir === "in" ? data?.in ?? [] : data?.out ?? [];

  const add = async () => {
    const amount = Number(f.amount.replace(",", "."));
    if (!(amount > 0)) { setMsg("Вкажіть суму"); return; }
    try { await send("/api/admin/cash", { ...f, amount, category: f.category || cats[0] }, "POST"); setF({ ...f, amount: "", note: "" }); await reload(); setMsg("Записано"); } catch { setMsg("Не вдалося"); }
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap gap-2">
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Період" className={inp}>
          {[[7, "7 днів"], [30, "30 днів"], [90, "90 днів"], [365, "Рік"], [0, "Весь час"]].map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </div>
      <div className="mt-3"><Stats items={[[m2(data?.balance ?? 0), "залишок у касі"], [m2(tin), "прихід за період"], [m2(tout), "розхід за період"], [m2(tin - tout), "різниця за період"]]} /></div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_320px]">
        <Panel title="Новий запис">
          <div className="flex flex-wrap gap-2">
            {(["in", "out"] as const).map((d) => <button key={d} onClick={() => setF({ ...f, dir: d, category: "" })} className={`h-10 rounded-lg px-4 text-[14px] font-semibold ${f.dir === d ? (d === "in" ? "bg-[#16a34a] text-white" : "bg-[#dc2626] text-white") : "border border-[#d5dbe3] bg-white"}`}>{d === "in" ? "Прихід" : "Розхід"}</button>)}
            <input value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} inputMode="decimal" placeholder="Сума, ₴" aria-label="Сума" className={`${inp} w-32`} />
            <select value={f.category || cats[0] || ""} onChange={(e) => setF({ ...f, category: e.target.value })} aria-label="Стаття" className={inp}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
            <input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Коментар" aria-label="Коментар" className={`${inp} min-w-[200px] flex-1`} />
            <button onClick={add} className={btn}>Записати</button>
          </div>
          <p className="mt-2 text-[13px] text-[#6b7280]">Оплати клієнтів і постачальнику записуються самі — кнопками в замовленні («Оплачено клієнтом», «Оплачено постачальнику»). Тут — решта: доставка, реклама, зарплата, оренда тощо.</p>
        </Panel>
        <Panel title="За статтями">
          {!(data?.cats.length) ? <p className="text-[13.5px] text-[#6b7280]">Записів за період немає.</p> : (
            <ul className="space-y-1 text-[14px]">{data.cats.map((c) => <li key={c.dir + c.category} className="flex justify-between gap-2"><span>{c.category || "Без статті"}</span><b className={`tabular-nums ${c.dir === "in" ? "text-[#15803d]" : "text-[#c81e1e]"}`}>{c.dir === "in" ? "+" : "−"}{fmt2(c.sum)}</b></li>)}</ul>
          )}
        </Panel>
      </div>

      <div className="mt-3">
        {!data ? <div className="h-40 animate-pulse rounded-lg bg-white" /> : !data.entries.length ? <Empty>Записів у касі за цей період немає.</Empty> : (
          <Table head={<><th className={th}>Дата</th><th className={th}>Стаття</th><th className={th}>Коментар</th><th className={`${th} text-right`}>Сума</th><th className={th}>Хто</th><th className={th} /></>}>
            {data.entries.map((e) => (
              <tr key={e.id}>
                <td className={`${td} whitespace-nowrap tabular-nums`}>{short(e.at)}</td><td className={td}>{e.category}</td>
                <td className={`${td} text-[13.5px]`}>{e.order_id ? <Link href={`/admin/orders/${e.order_id}`} className="text-[#2563eb] hover:underline">{e.note}</Link> : e.note}</td>
                <td className={`${td} whitespace-nowrap text-right font-bold tabular-nums ${e.dir === "in" ? "text-[#15803d]" : "text-[#c81e1e]"}`}>{e.dir === "in" ? "+" : "−"}{fmt2(e.amount)}</td>
                <td className={`${td} text-[13px]`}>{e.by}</td>
                <td className={td}>{staff?.role === "owner" && <button onClick={async () => { if (!confirm("Видалити запис з каси?")) return; await send(`/api/admin/cash/${e.id}`, {}, "DELETE"); await reload(); setMsg("Видалено"); }} className={btnRed}>✕</button>}</td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <Toast msg={msg} onDone={() => setMsg("")} />
    </AdminShell>
  );
}
