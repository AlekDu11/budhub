"use client";
// Рахунки: every invoice and delivery note made in the CRM, by client, as in optbudtorg.
import Link from "next/link";
import { useState } from "react";
import { AdminShell, Empty, Table, th, td } from "@/components/AdminShell";
import { useApi } from "@/lib/crm";
import { fmt2 } from "@/lib/docs";
import { short } from "@/components/OrderDocs";

type Doc = { kind: "invoice" | "waybill"; no: number; at: number; order_id: number; total: number; customer_id: number | null; client: string };

export default function Invoices() {
  const [cust, setCust] = useState(0);
  const { data } = useApi<{ docs: Doc[]; clients: { id: number; name: string }[] }>(`/api/admin/invoices?customer=${cust}`);
  return (
    <AdminShell>
      <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
        <aside className="self-start rounded-lg border border-[#dde3ea] bg-white p-2">
          {[{ id: 0, name: "Усі рахунки" }, ...(data?.clients ?? [])].map((c) => (
            <button key={c.id} onClick={() => setCust(c.id)} className={`block w-full rounded-md px-3 py-2 text-left text-[14px] ${cust === c.id ? "bg-[#2563eb] font-semibold text-white" : "hover:bg-[#f1f5f9]"}`}>{c.name}</button>
          ))}
        </aside>
        <div>
          {!data ? <div className="h-48 animate-pulse rounded-lg bg-white" /> : !data.docs.length ? (
            <Empty>Документів ще немає. Рахунок і видаткова з'являються тут, щойно їх відкрити із замовлення.</Empty>
          ) : (
            <Table head={<><th className={th}>Документ</th><th className={th}>Дата</th><th className={th}>Клієнт</th><th className={th}>Замовлення</th><th className={`${th} text-right`}>Сума</th></>}>
              {data.docs.map((d) => (
                <tr key={`${d.kind}${d.no}`} className="hover:bg-[#f8fafc]">
                  <td className={td}><a href={`/api/admin/orders/${d.order_id}/doc?kind=${d.kind}`} target="_blank" rel="noreferrer" className="text-[#2563eb] hover:underline">{d.kind === "invoice" ? "Рахунок" : "Видаткова накладна"} № {d.no}</a></td>
                  <td className={`${td} tabular-nums`}>{d.at ? short(Number(d.at)) : "—"}</td>
                  <td className={td}>{d.client}</td>
                  <td className={td}><Link href={`/admin/orders/${d.order_id}`} className="hover:text-[#2563eb]">№{d.order_id}</Link></td>
                  <td className={`${td} text-right font-bold tabular-nums`}>{fmt2(Number(d.total)).replace(/,00$/, "")} ₴</td>
                </tr>
              ))}
            </Table>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
