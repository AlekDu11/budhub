"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { AdminShell, Panel, Pill, Toast, useStaff, btn, btnOut, inp } from "@/components/AdminShell";
import { TaskRow, NewTask, type Task } from "@/components/TaskParts";
import { useApi, when, statusOf, ORDER_STATUS, send } from "@/lib/crm";
import { GoodsEditor, DocsPanel, DocButtons, short } from "@/components/OrderDocs";
import { fmt2 } from "@/lib/docs";
import type { Buyer } from "@/lib/docs";

type Line = { c: string; name: string; price: number; qty: number; disc?: number; img?: string };
type Order = { id: number; name: string; phone: string; delivery: string; city: string; pay: string; note: string; lines: Line[]; total: number; status: string; ttn: string; manager_note: string; at: number; paid_at: string | null; purchase: number | null; supplier_paid_at: string | null; buyer?: Buyer; inv_no: number | null; wb_no: number | null };
type Customer = { id: number; name: string; phone: string; tg_user: string; tg: boolean; company: string; b2b: boolean; discount: number; orders: string; spent: string } | null;
type Ev = { actor: string; kind: string; text: string; at: number };
type Res = { order: Order; customer: Customer; events: Ev[] };

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error, reload } = useApi<Res>(`/api/admin/orders/${id}`, 30000);
  const { refresh } = useStaff();
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const clear = useCallback(() => setMsg(""), []);
  const [ttn, setTtn] = useState("");
  const [note, setNote] = useState("");
  const o = data?.order;
  useEffect(() => { if (o) { setTtn(o.ttn); setNote(o.manager_note); } }, [o?.id, o?.ttn, o?.manager_note]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (body: Record<string, unknown>, what: string, done: string) => {
    setBusy(what); setMsg("");
    try { await send(`/api/admin/orders/${id}`, body); await reload(); refresh(); setMsg(done); }
    catch { setMsg("Не вдалося зберегти. Перевірте інтернет і спробуйте ще раз."); }
    setBusy("");
  };

  if (error && !data) return <AdminShell title={`Замовлення №${id}`} back={{ href: "/admin/orders", label: "Усі замовлення" }}><p className="text-graphite">Замовлення не знайдено.</p></AdminShell>;
  const c = data?.customer;
  const st = o ? statusOf(o.status) : null;

  const repeat = async () => {
    if (!confirm("Створити нове замовлення з тими самими товарами?")) return;
    const r = await fetch(`/api/admin/orders/${id}/repeat`, { method: "POST" }).then((x) => x.json()).catch(() => null);
    if (r?.id) window.location.href = `/admin/orders/${r.id}`; else setMsg("Не вдалося повторити замовлення");
  };

  return (
    <AdminShell title={`Замовлення №${id}`} back={{ href: "/admin/orders", label: "Замовлення" }}
      sub={o ? short(o.at) : undefined}
      actions={o && <span className="flex flex-wrap items-center gap-2">{st && <Pill tone={st.tone}>{st.t}</Pill>}<DocButtons id={o.id} big /><button onClick={repeat} className={btnOut}>Повторити замовлення</button></span>}>
      {!o ? <div className="h-64 animate-pulse rounded-lg bg-white" /> : (
        <div className="space-y-3">
          <Panel title="Клієнт">
            {c ? <Link href={`/admin/customers/${c.id}`} className="font-bold text-[#2563eb] hover:underline">{c.company || c.name}</Link> : <b>{o.name}</b>}
            <p className="text-[13.5px] text-[#6b7280]">{[c?.company ? c.name || o.name : "", o.phone, c?.tg_user ? `@${c.tg_user}` : ""].filter(Boolean).join(" · ")}</p>
            <p className="mt-1 text-[13.5px] text-[#6b7280]">{[o.delivery, o.city, o.pay].filter(Boolean).join(" · ")}{o.note ? ` · «${o.note}»` : ""}</p>
          </Panel>

          <GoodsEditor id={o.id} lines={o.lines} onSaved={async () => { await reload(); refresh(); }} say={setMsg} />

          <div className="grid gap-3 lg:grid-cols-2">
            <Panel title="Статус">
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUS.map((s) => (
                  <button key={s.k} disabled={!!busy} onClick={() => s.k !== st?.k && save({ status: s.k }, s.k, `Статус: ${s.t}`)} aria-pressed={s.k === st?.k}
                    className={`h-9 rounded-lg px-3 text-[13.5px] font-medium ${s.k === st?.k ? "bg-[#2563eb] text-white" : "border border-[#d5dbe3] bg-white hover:border-[#2563eb]"}`}>{s.t}</button>
                ))}
              </div>
              <p className="mt-2 text-[13px] text-[#6b7280]">{c?.tg ? "Клієнт отримає новий статус у Telegram." : "Клієнт без Telegram — повідомте телефоном."}</p>
              <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); save({ ttn }, "ttn", ttn ? "ТТН збережено" : "ТТН прибрано"); }}>
                <input value={ttn} onChange={(e) => setTtn(e.target.value)} inputMode="numeric" placeholder="ТТН Нової Пошти" aria-label="Номер ТТН" className={`${inp} flex-1 tabular-nums`} />
                <button disabled={!!busy || ttn.replace(/\s/g, "") === o.ttn} className={btn}>Зберегти ТТН</button>
              </form>
            </Panel>
            <DocsPanel id={o.id} o={o} onSaved={reload} say={setMsg} />
          </div>

          <Panel title="Гроші по замовленню">
            {(() => {
              const profit = o.purchase != null ? Number(o.total) - o.purchase : null;
              return (
                <div className="grid gap-3 md:grid-cols-3">
                  <div>
                    <p className="text-[12.5px] text-[#6b7280]">Клієнт заплатив</p>
                    {o.paid_at ? <p className="mt-1 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#dcfce7] px-3 py-1 text-[13.5px] font-semibold text-[#15803d]">Оплачено {new Date(o.paid_at).toLocaleDateString("uk-UA")}</span><button onClick={() => save({ paid: false }, "paid", "Оплату скасовано")} className="text-[13px] text-[#2563eb] hover:underline">скасувати</button></p>
                      : <button onClick={() => { const v = window.prompt("Скільки заплатив клієнт, ₴", String(o.total)); if (v !== null) save({ paid: true, amount: Number(v.replace(",", ".")) || o.total }, "paid", "Оплату клієнта записано в касу"); }} className={`${btn} mt-1`}>Оплачено клієнтом</button>}
                  </div>
                  <div>
                    <p className="text-[12.5px] text-[#6b7280]">Закупка в постачальника, ₴</p>
                    <form className="mt-1 flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get("p") ?? "").replace(",", ".").trim(); save({ purchase: v === "" ? null : Number(v) }, "purchase", "Закупку збережено"); }}>
                      <input name="p" key={String(o.purchase)} defaultValue={o.purchase ?? ""} inputMode="decimal" placeholder="сума з рахунку постачальника" aria-label="Закупка в постачальника" className={`${inp} w-full`} />
                      <button className={btnOut + " h-10"}>Зберегти</button>
                    </form>
                    {o.purchase != null && (o.supplier_paid_at
                      ? <p className="mt-1 text-[13px] text-[#15803d]">Постачальнику оплачено {new Date(o.supplier_paid_at).toLocaleDateString("uk-UA")} <button onClick={() => save({ supplierPaid: false }, "sp", "Скасовано")} className="text-[#2563eb] hover:underline">скасувати</button></p>
                      : <button onClick={() => save({ supplierPaid: true }, "sp", "Оплату постачальнику записано в касу")} className="mt-1 text-[13px] text-[#2563eb] hover:underline">Оплачено постачальнику →  записати в касу</button>)}
                  </div>
                  <div>
                    <p className="text-[12.5px] text-[#6b7280]">Прибуток</p>
                    {profit == null ? <p className="mt-1 text-[13.5px] text-[#6b7280]">Впишіть суму закупки — і прибуток порахується.</p>
                      : <p className={`mt-1 text-[20px] font-bold tabular-nums ${profit >= 0 ? "text-[#15803d]" : "text-[#c81e1e]"}`}>{fmt2(profit)} ₴ <span className="text-[14px] font-medium">{Number(o.total) ? `(${Math.round((profit / Number(o.total)) * 100)}%)` : ""}</span></p>}
                  </div>
                </div>
              );
            })()}
          </Panel>

          <div className="grid gap-3 lg:grid-cols-3">
            <Panel title="Внутрішня нотатка (клієнт не бачить)">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={`${inp} h-auto w-full resize-y py-2`} />
              <button disabled={!!busy || note === o.manager_note} onClick={() => save({ note }, "note", "Нотатку збережено")} className={`${btn} mt-2`}>Зберегти</button>
            </Panel>
            <OrderTasks id={Number(id)} />
            <Panel title="Історія">
              {data.events.length ? (
                <ol className="space-y-2">
                  {data.events.map((e, i) => (
                    <li key={i} className="text-[13.5px] leading-snug">
                      <span className="font-medium">{e.kind === "note" ? "Нотатка" : e.kind === "created" ? "Створено" : e.text}</span>
                      {e.kind === "note" && <span className="block text-[#6b7280]">«{e.text}»</span>}
                      <span className="block text-[12px] text-[#9ca3af]">{e.actor} · {when(e.at)}</span>
                    </li>
                  ))}
                </ol>
              ) : <p className="text-[13.5px] text-[#6b7280]">Змін ще не було.</p>}
            </Panel>
          </div>
        </div>
      )}
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}

/** Tasks about this order: «передзвонити», «виставити рахунок»… */
function OrderTasks({ id }: { id: number }) {
  const { refresh } = useStaff();
  const { data, reload } = useApi<{ tasks: Task[] }>(`/api/admin/tasks?order=${id}`, 30000);
  const [adding, setAdding] = useState(false);
  const changed = async () => { await reload(); refresh(); };
  return (
    <Panel title="Задачі по замовленню" action={!adding && <button onClick={() => setAdding(true)} className="text-[13.5px] font-semibold text-[#2563eb] hover:underline">+ Задача</button>}>
      {adding ? <NewTask order={id} onDone={async () => { setAdding(false); await changed(); }} onCancel={() => setAdding(false)} />
        : data?.tasks.length ? <ul className="-my-3 divide-y divide-rule-soft">{data.tasks.map((t) => <TaskRow key={t.id} t={t} onChange={changed} />)}</ul>
        : <p className="text-[13.5px] text-[#6b7280]">Наприклад: «передзвонити щодо доставки» — з відповідальним і терміном.</p>}
    </Panel>
  );
}
