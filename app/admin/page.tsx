"use client";
import Link from "next/link";
import { AdminShell, Panel, Pill, Empty, useStaff } from "@/components/AdminShell";
import { TaskRow, type Task } from "@/components/TaskParts";
import { useApi, money, when, statusOf, plural } from "@/lib/crm";

type Summary = {
  k: Record<string, number>;
  days: { d: string; n: number; s: number }[];
  recent: { id: number; name: string; total: number; status: string; at: number }[];
};

export default function Overview() {
  const { data } = useApi<Summary>("/api/admin/summary");
  return (
    <AdminShell title="Огляд" sub="Що відбувається в магазині. Суми — без скасованих замовлень, оновлюються самі.">
      <MyTasks />
      <Body data={data} />
    </AdminShell>
  );
}

/** «Мої задачі» on top of the overview: what is open for me, overdue first. */
function MyTasks() {
  const { refresh } = useStaff();
  const { data, reload } = useApi<{ tasks: Task[] }>("/api/admin/tasks?view=mine");
  if (!data?.tasks.length) return null;
  return (
    <Panel title="Мої задачі" className="mb-4" action={<Link href="/admin/tasks" className="text-[14px] font-semibold text-temper hover:underline">Усі задачі</Link>}>
      <ul className="-my-3 divide-y divide-rule-soft">{data.tasks.slice(0, 5).map((t) => <TaskRow key={t.id} t={t} showWho={false} onChange={async () => { await reload(); refresh(); }} />)}</ul>
      {data.tasks.length > 5 && <p className="mt-3 text-[13.5px] text-graphite">І ще {data.tasks.length - 5} — у розділі «Задачі».</p>}
    </Panel>
  );
}

function Body({ data }: { data: Summary | null }) {
  const k = data?.k;
  return (
    <>
      {!k ? <div className="h-40 animate-pulse rounded-[20px] bg-rule-soft" /> : (
        <>
          {(k.o_new > 0 || k.l_new > 0) && (
            <div className="mb-4 flex flex-wrap gap-3">
              {k.o_new > 0 && <Link href="/admin/orders?tab=new" className="flex items-center gap-3 rounded-2xl bg-warn-soft px-5 py-3.5 text-[15px] text-warn hover:brightness-95">{k.o_new === 1 ? "Нове замовлення чекає" : `${plural(k.o_new, "нове замовлення", "нові замовлення", "нових замовлень")} чекають`} підтвердження →</Link>}
              {k.l_new > 0 && <Link href="/admin/leads?tab=new" className="flex items-center gap-3 rounded-2xl bg-warn-soft px-5 py-3.5 text-[15px] text-warn hover:brightness-95">{plural(k.l_new, "заявка", "заявки", "заявок")} без відповіді →</Link>}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Stat label="Сьогодні" value={money(k.s_today)} note={plural(k.o_today, "замовлення", "замовлення", "замовлень")} />
            <Stat label="За 7 днів" value={money(k.s_week)} note={plural(k.o_week, "замовлення", "замовлення", "замовлень")} />
            <Stat label="Цей місяць" value={money(k.s_month)} note={`${plural(k.o_month, "замовлення", "замовлення", "замовлень")}${k.o_month ? `, середній чек ${money(Math.round(k.s_month / Math.max(1, k.o_month)))}` : ""}`} />
            <Stat label="В роботі" value={String(k.o_new + k.o_work)} note={`нових: ${k.o_new}, підтверджених чи оплачених: ${k.o_work}`} />
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
            <Panel title="Замовлення за 14 днів">
              <Bars days={data!.days} />
            </Panel>
            <Panel title="Останні замовлення" action={<Link href="/admin/orders" className="text-[14px] font-semibold text-temper hover:underline">Усі</Link>}>
              {data!.recent.length ? (
                <ul className="-my-2 divide-y divide-rule-soft">
                  {data!.recent.map((o) => (
                    <li key={o.id}>
                      <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 py-2.5 hover:text-temper">
                        <span className="w-[62px] flex-none font-semibold tabular-nums">№{o.id}</span>
                        <span className="min-w-0 flex-1"><span className="block truncate text-[14.5px]">{o.name}</span><span className="text-[12.5px] text-mist">{when(o.at)}</span></span>
                        <span className="text-right"><span className="block text-[14.5px] font-semibold tabular-nums">{money(o.total)}</span><Pill tone={statusOf(o.status).tone}>{statusOf(o.status).t}</Pill></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <Empty>Замовлень ще не було. Щойно хтось оформить замовлення на сайті — воно з'явиться тут і в Telegram-групі.</Empty>}
            </Panel>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat small label="Заявки сьогодні" value={String(k.l_today)} note={`без відповіді: ${k.l_new}`} href="/admin/leads" />
            <Stat small label="Клієнтів у базі" value={String(k.c_all)} note={`+${k.c_week} за тиждень`} href="/admin/customers" />
            <Stat small label="Відгуки за тиждень" value={String(k.r_week)} href="/admin/reviews" />
          </div>
        </>
      )}
    </>
  );
}

function Stat({ label, value, note, small, href }: { label: string; value: string; note?: string; small?: boolean; href?: string }) {
  const body = (
    <>
      <div className="text-[14px] text-graphite">{label}</div>
      <div className={`mt-1.5 font-display font-semibold tracking-[-0.02em] tabular-nums ${small ? "text-[22px]" : "text-[26px] md:text-[30px]"}`}>{value}</div>
      {note && <div className="mt-1 text-[13px] leading-snug text-graphite">{note}</div>}
    </>
  );
  const cls = "block rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)] md:p-5";
  return href ? <Link href={href} className={`${cls} hover:shadow-[inset_0_0_0_1px_var(--color-graphite)]`}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** Orders per day: bar height = sum, number above = count. */
function Bars({ days }: { days: Summary["days"] }) {
  const max = Math.max(1, ...days.map((d) => d.s));
  if (!days.some((d) => d.n)) return <Empty>За останні 14 днів замовлень не було — тут з'явиться графік.</Empty>;
  return (
    <div>
      <div className="flex h-[200px] items-end gap-1.5 border-b border-rule">
        {days.map((d) => (
          <div key={d.d} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            {d.n > 0 && <span className="mb-1 text-[11.5px] font-semibold tabular-nums text-graphite">{d.n}</span>}
            <div className="w-full max-w-[28px] rounded-t-[5px] bg-temper" style={{ height: `${Math.max(d.n ? 3 : 0, (d.s / max) * 85)}%` }} />
            <div className="pointer-events-none absolute -top-8 z-10 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[12px] text-white group-hover:block">{d.d}: {plural(d.n, "замовлення", "замовлення", "замовлень")}, {money(d.s)}</div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5">{days.map((d, i) => <div key={d.d} className="flex-1 text-center text-[11px] tabular-nums text-mist">{i % 2 ? "" : d.d}</div>)}</div>
      <p className="mt-3 text-[13px] text-graphite">Висота стовпчика — сума замовлень за день, число над ним — кількість.</p>
    </div>
  );
}
