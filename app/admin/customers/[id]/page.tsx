"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { AdminShell, Panel, Pill, Empty, Toast, useStaff } from "@/components/AdminShell";
import { useApi, money, when, statusOf, leadOf, telHref, send } from "@/lib/crm";

type Cust = { id: number; name: string; phone: string; email: string; tg_user: string; tg: boolean; company: string; edrpou: string; city: string; np: string; b2b: boolean; discount: number; role: string; at: number };
type Res = { customer: Cust; orders: { id: number; total: number; status: string; ttn: string; items: number; at: number }[]; leads: { id: number; topic: string; status: string; at: number }[] };

export default function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error, reload } = useApi<Res>(`/api/admin/customers/${id}`, 0);
  const { staff, refresh } = useStaff();
  const setRole = async (role: string) => {
    if (!role && !confirm("Забрати доступ до CRM?")) return;
    try { await send(`/api/admin/team/${id}`, { role }); await reload(); refresh(); setMsg(role ? "Роль у команді збережено" : "Доступ забрано"); } catch { setMsg("Не вдалося зберегти"); }
  };
  const [b2b, setB2b] = useState(false);
  const [disc, setDisc] = useState("0");
  const [msg, setMsg] = useState("");
  const clear = useCallback(() => setMsg(""), []);
  const c = data?.customer;
  useEffect(() => { if (c) { setB2b(c.b2b); setDisc(String(c.discount)); } }, [c]);

  const save = async () => {
    try { await send(`/api/admin/customers/${id}`, { b2b, discount: Number(disc) || 0 }); await reload(); setMsg("Збережено"); } catch { setMsg("Не вдалося зберегти"); }
  };
  const spent = data ? data.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total), 0) : 0;

  if (error && !data) return <AdminShell title="Клієнт" back={{ href: "/admin/customers", label: "Усі клієнти" }}><p className="text-graphite">Клієнта не знайдено.</p></AdminShell>;
  return (
    <AdminShell title={c ? c.name || "Без імені" : "Клієнт"} back={{ href: "/admin/customers", label: "Усі клієнти" }}
      sub={c ? `З нами з ${new Date(Number(c.at)).toLocaleDateString("uk-UA")} · ${data!.orders.length} замовл. на ${money(spent)}` : undefined}>
      {!c ? <div className="h-64 animate-pulse rounded-[20px] bg-rule-soft" /> : (
        <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Panel title="Замовлення">
              {data!.orders.length ? (
                <ul className="-my-2 divide-y divide-rule-soft">
                  {data!.orders.map((o) => (
                    <li key={o.id}>
                      <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 py-2.5 hover:text-temper">
                        <span className="w-[62px] font-semibold tabular-nums">№{o.id}</span>
                        <span className="flex-1 text-[13.5px] text-graphite">{when(o.at)}{o.ttn ? ` · ТТН ${o.ttn}` : ""}</span>
                        <span className="font-semibold tabular-nums">{money(o.total)}</span>
                        <Pill tone={statusOf(o.status).tone}>{statusOf(o.status).t}</Pill>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <Empty>Замовлень ще не було.</Empty>}
            </Panel>
            {data!.leads.length > 0 && (
              <Panel title="Заявки">
                <ul className="-my-2 divide-y divide-rule-soft">
                  {data!.leads.map((l) => (
                    <li key={l.id} className="flex items-center gap-3 py-2.5 text-[14.5px]">
                      <span className="flex-1">{l.topic || "Передзвоніть мені"}<span className="block text-[12.5px] text-mist">{when(l.at)}</span></span>
                      <Pill tone={leadOf(l.status).tone}>{leadOf(l.status).t}</Pill>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </div>
          <div className="space-y-4">
            <Panel title="Контакти">
              <div className="flex flex-wrap gap-2">
                {c.phone && <a href={telHref(c.phone)} className="inline-flex h-10 items-center rounded-xl bg-temper-soft px-4 text-[15px] font-semibold tabular-nums text-temper-deep">📞 {c.phone}</a>}
                {c.tg_user && <a href={`https://t.me/${c.tg_user}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center rounded-xl bg-paper px-4 text-[15px] font-semibold hover:bg-rule-soft">@{c.tg_user}</a>}
              </div>
              <dl className="mt-4 space-y-2.5 text-[14.5px]">
                {[["Email", c.email], ["Місто", c.city], ["Відділення НП", c.np], ["Компанія", c.company], ["ЄДРПОУ", c.edrpou]].map(([k, v]) => v ? <div key={k}><dt className="text-[12.5px] text-mist">{k}</dt><dd className="font-medium">{v}</dd></div> : null)}
              </dl>
              {c.role && <p className="mt-3"><Pill tone="bg-ink text-white">Команда: {c.role === "owner" ? "власник" : "менеджер"}</Pill></p>}
            </Panel>
            {staff?.role === "owner" && staff.id !== c.id && (
              <Panel title="Доступ до CRM">
                <p className="text-[14px] text-graphite">{c.role ? `Зараз: ${c.role === "owner" ? "власник" : "менеджер"}.` : "Не в команді."}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {c.role !== "owner" && <button onClick={() => setRole("owner")} className="h-10 rounded-xl bg-ink px-4 text-[14.5px] font-semibold text-white">Зробити власником</button>}
                  {c.role !== "manager" && <button onClick={() => setRole("manager")} className="h-10 rounded-xl bg-paper px-4 text-[14.5px] font-semibold hover:bg-rule-soft">Зробити менеджером</button>}
                  {c.role && <button onClick={() => setRole("")} className="h-10 rounded-xl px-3 text-[14.5px] font-semibold text-graphite hover:bg-paper">Забрати доступ</button>}
                </div>
              </Panel>
            )}
            <Panel title="Умови для клієнта">
              <label className="flex items-center gap-3 text-[15px]">
                <input type="checkbox" checked={b2b} onChange={(e) => setB2b(e.target.checked)} className="h-5 w-5 accent-[var(--color-temper)]" />
                Оптовий клієнт (B2B)
              </label>
              <label className="mt-3 block text-[14px] text-graphite" htmlFor="disc">Персональна знижка, %</label>
              <input id="disc" type="number" min={0} max={50} value={disc} onChange={(e) => setDisc(e.target.value)} className="mt-1 h-11 w-28 rounded-xl bg-paper px-3 text-[16px] tabular-nums outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
              <p className="mt-2 text-[13px] text-graphite">Поки що це позначка для менеджера: знижку враховуєте вручну, коли підтверджуєте замовлення.</p>
              <button onClick={save} disabled={b2b === c.b2b && Number(disc) === c.discount} className="mt-3 h-11 rounded-xl bg-ink px-5 text-[15px] font-semibold text-white disabled:opacity-40">Зберегти</button>
            </Panel>
          </div>
        </div>
      )}
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}
