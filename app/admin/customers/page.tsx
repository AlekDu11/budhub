"use client";
// Clients, as in the team's optbudtorg admin: company / contact person, contacts, status, «Заблокувати», «Новий пароль».
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShell, Empty, Table, Toast, btnOut, btnRed, inp, th, td } from "@/components/AdminShell";
import { useApi, send } from "@/lib/crm";
import { clientStatus, newPassword } from "@/components/CrmClients";

type Row = { id: number; name: string; phone: string; email: string; tg_user: string | null; company: string; role: string | null; blocked: boolean; archived: boolean; orders: number };

export default function Customers() {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [arch, setArch] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { const t = setTimeout(() => setTerm(q.trim()), 350); return () => clearTimeout(t); }, [q]);
  const { data, reload } = useApi<{ customers: Row[] }>(`/api/admin/customers?q=${encodeURIComponent(term)}${arch ? "&archived=1" : ""}`);
  const block = async (c: Row) => {
    if (!c.blocked && !confirm(`Заблокувати «${c.company || c.name}»? Клієнт не зможе увійти.`)) return;
    try { await send(`/api/admin/customers/${c.id}`, { blocked: !c.blocked }); await reload(); setMsg(c.blocked ? "Розблоковано" : "Заблоковано"); } catch { setMsg("Не вдалося"); }
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук: назва, ім'я, телефон, email" aria-label="Пошук клієнта" className={`${inp} w-72`} />
        <button onClick={() => setArch(!arch)} className={btnOut + " h-10"}>{arch ? "← Активні клієнти" : "Архів"}</button>
        <Link href="/admin/team" className={btnOut + " h-10 ml-auto"}>Команда</Link>
      </div>
      <div className="mt-3">
        {!data ? <div className="h-48 animate-pulse rounded-lg bg-white" /> : !data.customers.length ? <Empty>{term ? `Нічого не знайдено за «${term}».` : arch ? "Архів порожній." : "Клієнтів ще немає."}</Empty> : (
          <Table head={<><th className={th}>Клієнт</th><th className={th}>Контакти</th><th className={th}>Статус</th><th className={`${th} text-right`}>Замовлень</th><th className={th} /></>}>
            {data.customers.map((c) => (
              <tr key={c.id} className="hover:bg-[#f8fafc]">
                <td className={td}><Link href={`/admin/customers/${c.id}`} className="font-bold text-[#2563eb] hover:underline">{c.company || c.name || "Без імені"}</Link>{c.company && <span className="block text-[13px] text-[#6b7280]">{c.name}</span>}</td>
                <td className={`${td} text-[13.5px]`}>{c.email || (c.tg_user ? `@${c.tg_user}` : "—")}<span className="block tabular-nums text-[#6b7280]">{c.phone}</span></td>
                <td className={td}>{clientStatus(c)}</td>
                <td className={`${td} text-right tabular-nums`}>{c.orders}</td>
                <td className={td}><span className="flex justify-end gap-1.5">
                  <button onClick={() => block(c)} className={c.blocked ? btnOut : btnRed}>{c.blocked ? "Розблокувати" : "Заблокувати"}</button>
                  <button onClick={() => newPassword(c.id, c.company || c.name)} className={btnOut}>Новий пароль</button>
                </span></td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <Toast msg={msg} onDone={() => setMsg("")} />
    </AdminShell>
  );
}
