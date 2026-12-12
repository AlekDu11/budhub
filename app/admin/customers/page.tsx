"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShell, Pill, Empty } from "@/components/AdminShell";
import { useApi, money, when } from "@/lib/crm";

type C = { id: number; name: string; phone: string; tg_user: string; company: string; city: string; b2b: boolean; discount: number; role: string; at: number; orders: number; spent: number; last: number | null };

export default function Customers() {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => { const t = setTimeout(() => setTerm(q.trim()), 350); return () => clearTimeout(t); }, [q]);
  const { data } = useApi<{ customers: C[] }>(`/api/admin/customers?q=${encodeURIComponent(term)}`, 60000);

  return (
    <AdminShell title="Клієнти" sub="Усі, хто увійшов на сайт через Telegram або оформив замовлення після входу.">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ім'я, телефон, компанія, місто або @telegram" aria-label="Пошук клієнта"
        className="h-12 w-full max-w-[520px] rounded-2xl bg-card px-4 text-[15px] shadow-[inset_0_0_0_1px_var(--color-rule)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
      <div className="mt-4">
        {!data ? <div className="h-48 animate-pulse rounded-[20px] bg-rule-soft" /> : !data.customers.length ? (
          <Empty>{term ? `Нікого не знайдено за «${term}».` : "Клієнтів ще немає. Вони з'являються, коли входять на сайт через Telegram."}</Empty>
        ) : (
          <div className="overflow-hidden rounded-[20px] bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
            <div className="hidden grid-cols-[1.4fr_1fr_90px_130px_150px] gap-4 border-b border-rule px-5 py-3 text-[13px] font-medium text-graphite md:grid">
              <span>Клієнт</span><span>Контакти</span><span className="text-right">Замовл.</span><span className="text-right">Сума</span><span>Останнє</span>
            </div>
            <ul className="divide-y divide-rule-soft">
              {data.customers.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/customers/${c.id}`} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-5 py-3.5 hover:bg-paper md:grid-cols-[1.4fr_1fr_90px_130px_150px] md:items-center">
                    <span className="min-w-0">
                      <span className="flex items-center gap-2"><span className="truncate text-[15px] font-medium">{c.name || "Без імені"}</span>{c.b2b && <Pill tone="bg-temper-soft text-temper-deep">B2B</Pill>}{c.role && <Pill tone="bg-ink text-white">Команда</Pill>}</span>
                      <span className="text-[13px] text-graphite">{[c.company, c.city].filter(Boolean).join(", ") || `з нами з ${new Date(Number(c.at)).toLocaleDateString("uk-UA")}`}</span>
                    </span>
                    <span className="order-3 min-w-0 text-[13.5px] tabular-nums text-graphite md:order-none">{c.phone || "—"}{c.tg_user && <span className="block">@{c.tg_user}</span>}</span>
                    <span className="text-right font-semibold tabular-nums">{c.orders}<span className="text-[13px] font-normal text-mist md:hidden"> замовл.</span></span>
                    <span className="order-4 text-right font-semibold tabular-nums md:order-none">{c.spent ? money(c.spent) : "—"}</span>
                    <span className="order-5 text-[13px] text-graphite md:order-none">{c.last ? when(c.last) : "ще не купував"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
