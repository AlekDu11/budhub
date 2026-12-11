"use client";
import Link from "next/link";
import { Suspense, useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell, Tabs, Pill, Empty, Toast, useStaff } from "@/components/AdminShell";
import { useApi, when, leadOf, LEAD_STATUS, telHref, send } from "@/lib/crm";

type Lead = { id: number; name: string; phone: string; topic: string; status: string; note: string; at: number; handler: string | null; tg_user: string | null; customer_id: number | null };
type Res = { leads: Lead[]; counts: Record<string, number> };

/** «Уточнити ціну … артикул 123» → a link to the product search. */
const code = (t: string) => t.match(/артикул\s*(\d+)/i)?.[1];

function Leads() {
  const sp = useSearchParams();
  const router = useRouter();
  const tab = sp.get("tab") ?? "";
  const { data, reload } = useApi<Res>(`/api/admin/leads?tab=${tab}`);
  const { refresh } = useStaff();
  const [msg, setMsg] = useState("");
  const clear = useCallback(() => setMsg(""), []);
  const set = async (l: Lead, body: { status?: string; note?: string }, done: string) => {
    try { await send(`/api/admin/leads/${l.id}`, body); await reload(); refresh(); setMsg(done); } catch { setMsg("Не вдалося зберегти"); }
  };

  return (
    <AdminShell title="Заявки" sub="«Уточнити ціну» і «Передзвоніть мені» з сайту. Подзвоніть клієнту і позначте, що заявку оброблено.">
      <Tabs value={tab} onChange={(t) => router.replace(t ? `/admin/leads?tab=${t}` : "/admin/leads")}
        items={[{ k: "", t: "Усі", n: data?.counts.all ?? 0 }, ...LEAD_STATUS.map((s) => ({ k: s.k, t: s.k === "new" ? "Нові" : s.k === "work" ? "В роботі" : "Оброблені", n: data?.counts[s.k] ?? 0 }))]} />
      <div className="mt-4">
        {!data ? <div className="h-48 animate-pulse rounded-[20px] bg-rule-soft" /> : !data.leads.length ? (
          <Empty>{tab ? "Тут поки порожньо." : "Заявок ще не було. Коли покупець натисне «Уточнити ціну» або «Передзвоніть мені», заявка з'явиться тут і в Telegram-групі."}</Empty>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {data.leads.map((l) => <LeadCard key={l.id} l={l} onSet={set} />)}
          </ul>
        )}
      </div>
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}

function LeadCard({ l, onSet }: { l: Lead; onSet: (l: Lead, b: { status?: string; note?: string }, done: string) => void }) {
  const [note, setNote] = useState(l.note);
  const c = code(l.topic);
  const st = leadOf(l.status);
  return (
    <li className={`rounded-[20px] bg-card p-5 ${l.status === "new" ? "shadow-[inset_0_0_0_2px_var(--color-warn)]" : "shadow-[inset_0_0_0_1px_var(--color-rule)]"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15.5px] font-semibold leading-snug">{l.topic || "Передзвоніть мені"}</p>
          <p className="mt-0.5 text-[13px] text-mist">{when(l.at)}{l.handler ? ` · ${l.handler}` : ""}</p>
        </div>
        <Pill tone={st.tone}>{st.t}</Pill>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[15px] font-medium">{l.name || "Без імені"}</span>
        <a href={telHref(l.phone)} className="inline-flex h-9 items-center rounded-xl bg-temper-soft px-3.5 text-[14.5px] font-semibold tabular-nums text-temper-deep hover:brightness-95">📞 {l.phone}</a>
        {l.tg_user && <a href={`https://t.me/${l.tg_user}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center rounded-xl bg-paper px-3.5 text-[14.5px] font-semibold hover:bg-rule-soft">@{l.tg_user}</a>}
        {c && <Link href={`/catalog?q=${c}`} target="_blank" className="text-[14px] font-semibold text-temper hover:underline">Товар</Link>}
        {l.customer_id && <Link href={`/admin/customers/${l.customer_id}`} className="text-[14px] font-semibold text-temper hover:underline">Клієнт</Link>}
      </div>
      <div className="mt-3 flex gap-2">
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Нотатка: що домовились" aria-label="Нотатка до заявки"
          className="h-10 min-w-0 flex-1 rounded-xl bg-paper px-3 text-[14.5px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
        {note !== l.note && <button onClick={() => onSet(l, { note }, "Нотатку збережено")} className="h-10 rounded-xl bg-ink px-4 text-[14px] font-semibold text-white">Зберегти</button>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {l.status !== "work" && l.status !== "done" && <button onClick={() => onSet(l, { status: "work" }, "Заявку взято в роботу")} className="h-10 rounded-xl bg-ink px-4 text-[14.5px] font-semibold text-white">Взяти в роботу</button>}
        {l.status !== "done" && <button onClick={() => onSet(l, { status: "done", note }, "Заявку оброблено")} className="h-10 rounded-xl bg-leaf px-4 text-[14.5px] font-semibold text-white">Оброблено</button>}
        {l.status === "done" && <button onClick={() => onSet(l, { status: "work" }, "Заявку повернуто в роботу")} className="h-10 rounded-xl bg-paper px-4 text-[14.5px] font-semibold hover:bg-rule-soft">Повернути в роботу</button>}
      </div>
    </li>
  );
}

export default function Page() {
  return <Suspense><Leads /></Suspense>;
}
