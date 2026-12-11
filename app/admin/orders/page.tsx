"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell, Tabs, Pill, Empty } from "@/components/AdminShell";
import { useApi, money, when, statusOf, plural } from "@/lib/crm";

type Row = { id: number; name: string; phone: string; city: string; delivery: string; pay: string; total: number; status: string; ttn: string; items: number; at: number; tg_user: string | null };
type Res = { orders: Row[]; more: boolean; counts: Record<string, number> };

const TABS = [
  { k: "", t: "Усі" },
  { k: "new", t: "Нові" },
  { k: "work", t: "В роботі" },
  { k: "shipped", t: "Відправлені" },
  { k: "done", t: "Отримані" },
  { k: "cancelled", t: "Скасовані" },
];

function Orders() {
  const sp = useSearchParams();
  const router = useRouter();
  const tab = sp.get("tab") ?? "";
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [term, setTerm] = useState(q);
  useEffect(() => { const t = setTimeout(() => setTerm(q.trim()), 350); return () => clearTimeout(t); }, [q]);
  const { data } = useApi<Res>(`/api/admin/orders?tab=${tab}&q=${encodeURIComponent(term)}`);
  const go = (t: string) => router.replace(t ? `/admin/orders?tab=${t}` : "/admin/orders");

  return (
    <AdminShell title="Замовлення" sub="Натисніть на замовлення, щоб змінити статус, додати ТТН чи коментар.">
      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={tab} onChange={go} items={TABS.map((t) => ({ ...t, n: data?.counts[t.k || "all"] ?? 0 }))} />
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Пошук замовлення</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Номер, телефон, ім'я або місто" className="h-12 w-full rounded-2xl bg-card px-4 text-[15px] shadow-[inset_0_0_0_1px_var(--color-rule)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
        </label>
      </div>

      <div className="mt-4">
        {!data ? <div className="h-48 animate-pulse rounded-[20px] bg-rule-soft" /> : !data.orders.length ? (
          <Empty>{term ? `Нічого не знайдено за «${term}».` : tab ? "Тут поки порожньо." : "Замовлень ще не було. Нові замовлення з сайту з'являтимуться тут самі."}</Empty>
        ) : (
          <div className="overflow-hidden rounded-[20px] bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <div className="hidden grid-cols-[90px_1.3fr_1fr_120px_170px] gap-4 border-b border-rule px-5 py-3 text-[13px] font-medium text-graphite md:grid">
              <span>Номер</span><span>Покупець</span><span>Доставка</span><span className="text-right">Сума</span><span>Статус</span>
            </div>
            <ul className="divide-y divide-rule-soft">
              {data.orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className={`grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-5 py-3.5 hover:bg-paper md:grid-cols-[90px_1.3fr_1fr_120px_170px] md:items-center ${o.status === "new" ? "bg-warn-soft/40" : ""}`}>
                    <span className="font-semibold tabular-nums">№{o.id}<span className="block text-[12.5px] font-normal text-mist">{when(o.at)}</span></span>
                    <span className="order-3 col-span-2 min-w-0 md:order-none md:col-span-1"><span className="block truncate text-[15px] font-medium">{o.name}</span><span className="text-[13px] tabular-nums text-graphite">{o.phone}{o.tg_user ? ` · @${o.tg_user}` : ""}</span></span>
                    <span className="order-4 col-span-2 min-w-0 truncate text-[13.5px] text-graphite md:order-none md:col-span-1">{[o.city, o.delivery].filter(Boolean).join(", ") || "—"}{o.ttn && <span className="block text-temper">ТТН {o.ttn}</span>}</span>
                    <span className="text-right font-semibold tabular-nums">{money(o.total)}<span className="block text-[12.5px] font-normal text-mist">{plural(o.items, "товар", "товари", "товарів")}</span></span>
                    <span className="order-5 col-span-2 pt-1 md:order-none md:col-span-1 md:pt-0"><Pill tone={statusOf(o.status).tone}>{statusOf(o.status).t}</Pill></span>
                  </Link>
                </li>
              ))}
            </ul>
            {data.more && <p className="border-t border-rule px-5 py-3 text-[13.5px] text-graphite">Показано останні 50. Уточніть пошук, щоб знайти старіші.</p>}
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function Page() {
  return <Suspense><Orders /></Suspense>;
}
