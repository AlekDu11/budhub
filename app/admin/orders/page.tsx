"use client";
// Orders, as in the team's optbudtorg admin: status filter with counts, client filter, ticks for bulk status change or delete,
// and Excel · Рахунок · Видаткова next to every order.
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell, Pill, Empty, Table, Toast, btn, btnRed, inp, th, td, useStaff } from "@/components/AdminShell";
import { useApi, statusOf, ORDER_STATUS, NEXT_STEP, nextStep, send } from "@/lib/crm";
import { fmt2 } from "@/lib/docs";
import { DocButtons, short } from "@/components/OrderDocs";

type Row = { id: number; name: string; phone: string; total: number; status: string; note: string; items: number; at: number; customer_id: number | null; company: string | null; cname: string | null; inv_no: number | null; wb_no: number | null };
type Res = { orders: Row[]; more: boolean; counts: Record<string, number>; clients: { id: number; name: string; n: number }[] };

function Orders() {
  const sp = useSearchParams();
  const router = useRouter();
  const { staff, refresh } = useStaff();
  const status = sp.get("status") ?? "";
  const customer = sp.get("customer") ?? "";
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => { const t = setTimeout(() => setTerm(q.trim()), 350); return () => clearTimeout(t); }, [q]);
  const { data, reload } = useApi<Res>(`/api/admin/orders?status=${status}&customer=${customer}&q=${encodeURIComponent(term)}`, 30000);
  const [sel, setSel] = useState<number[]>([]);
  const [bulk, setBulk] = useState("new");
  const [msg, setMsg] = useState("");
  const go = (k: string, v: string) => { const p = new URLSearchParams(sp.toString()); if (v) p.set(k, v); else p.delete(k); router.replace(`/admin/orders${p.size ? `?${p}` : ""}`); setSel([]); };
  const ids = useMemo(() => data?.orders.map((o) => o.id) ?? [], [data]);
  const all = ids.length > 0 && ids.every((i) => sel.includes(i));

  const run = async (body: Record<string, unknown>, done: string) => {
    try {
      const r = (await send("/api/admin/orders", { ids: sel, ...body }, "POST")) as { kept?: number };
      setSel([]); await reload(); refresh();
      setMsg(r.kept ? `${done}. ${r.kept} замовл. з відгуками покупців залишено` : done);
    } catch (e) { setMsg(e === 400 && body.delete ? "Ці замовлення мають відгуки покупців — їх не можна видалити" : "Не вдалося. Спробуйте ще раз."); }
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center gap-2">
        <select value={customer} onChange={(e) => go("customer", e.target.value)} aria-label="Клієнт" className={`${inp} font-semibold text-[#2563eb]`}>
          <option value="">Клієнти: усі ▾</option>
          {data?.clients.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.n})</option>)}
        </select>
        <select value={status} onChange={(e) => go("status", e.target.value)} aria-label="Статус" className={inp}>
          <option value="">Всі статуси ({data?.counts.all ?? 0})</option>
          {ORDER_STATUS.map((s) => <option key={s.k} value={s.k}>{s.t} ({data?.counts[s.k] ?? 0})</option>)}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук: №, телефон, клієнт" aria-label="Пошук замовлення" className={`${inp} w-56`} />
        <span className="ml-auto hidden text-[13.5px] text-[#6b7280] lg:inline">Позначте замовлення галочками для масових дій</span>
        <select value={bulk} onChange={(e) => setBulk(e.target.value)} aria-label="Новий статус" className={inp}>
          {ORDER_STATUS.map((s) => <option key={s.k} value={s.k}>{s.t}</option>)}
        </select>
        <button disabled={!sel.length} onClick={() => run({ status: bulk }, `Статус змінено: ${sel.length}`)} className={btn}>Змінити статус</button>
        {staff?.role === "owner" && <button disabled={!sel.length} onClick={() => confirm(`Видалити ${sel.length} замовл. назавжди?`) && run({ delete: true }, "Видалено")} className={`${btnRed} h-10`}>Видалити</button>}
      </div>

      <div className="mt-3">
        {!data ? <div className="h-48 animate-pulse rounded-lg bg-white" /> : !data.orders.length ? (
          <Empty>{term ? `Нічого не знайдено за «${term}».` : "Замовлень тут немає."}</Empty>
        ) : (
          <Table head={<>
            <th className={`${th} w-10`}><input type="checkbox" checked={all} onChange={() => setSel(all ? [] : ids)} aria-label="Позначити всі" className="h-4 w-4" /></th>
            <th className={th}>№</th><th className={th}>Дата</th><th className={th}>Клієнт</th><th className={th}>Статус</th>
            <th className={`${th} text-right`}>Позицій</th><th className={`${th} text-right`}>Сума</th><th className={th}>Коментар</th><th className={th} />
          </>}>
            {data.orders.map((o) => {
              const st = statusOf(o.status);
              return (
                <tr key={o.id} className="hover:bg-[#f8fafc]">
                  <td className={td}><input type="checkbox" checked={sel.includes(o.id)} onChange={() => setSel((x) => (x.includes(o.id) ? x.filter((i) => i !== o.id) : [...x, o.id]))} aria-label={`Позначити №${o.id}`} className="h-4 w-4" /></td>
                  <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-bold tabular-nums hover:text-[#2563eb]">{o.id}</Link></td>
                  <td className={`${td} whitespace-nowrap tabular-nums`}>{short(o.at)}</td>
                  <td className={td}><Link href={`/admin/orders/${o.id}`} className="hover:text-[#2563eb]">{o.company || o.cname || o.name}<span className="block text-[13px] text-[#6b7280]">{o.company ? o.cname || o.name : o.phone}</span></Link></td>
                  <td className={td}><Pill tone={st.tone}>{st.t}</Pill>
                    {NEXT_STEP[o.status] && <button onClick={async () => { try { const t = await nextStep(o.id, o.status); if (t) { await reload(); refresh(); setMsg(`№${o.id} · ${t}`); } } catch { setMsg("Не вдалося. Спробуйте ще раз."); } }}
                      className="mt-1 block text-[12.5px] font-semibold text-[#2563eb] hover:underline">{NEXT_STEP[o.status].t} →</button>}</td>
                  <td className={`${td} text-right tabular-nums`}>{o.items}</td>
                  <td className={`${td} whitespace-nowrap text-right font-bold tabular-nums`}>{fmt2(o.total).replace(/,00$/, "")} ₴</td>
                  <td className={`${td} max-w-[360px] text-[13.5px]`}>{o.note}</td>
                  <td className={td}><DocButtons id={o.id} /></td>
                </tr>
              );
            })}
          </Table>
        )}
        {data?.more && <p className="mt-2 text-[13px] text-[#6b7280]">Показано останні 100. Скористайтесь фільтром або пошуком.</p>}
      </div>
      <Toast msg={msg} onDone={() => setMsg("")} />
    </AdminShell>
  );
}

export default function Page() {
  return <Suspense><Orders /></Suspense>;
}
