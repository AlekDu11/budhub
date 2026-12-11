"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { AdminShell, Panel, Pill, Toast, useStaff } from "@/components/AdminShell";
import { TaskRow, NewTask, type Task } from "@/components/TaskParts";
import { useApi, money, when, statusOf, ORDER_STATUS, telHref, send } from "@/lib/crm";
import { itemHref } from "@/lib/seo";

type Line = { c: string; name: string; price: number; qty: number; img?: string };
type Order = { id: number; name: string; phone: string; delivery: string; city: string; pay: string; note: string; lines: Line[]; total: number; status: string; ttn: string; manager_note: string; at: number };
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

  const save = async (body: Record<string, string>, what: string, done: string) => {
    setBusy(what); setMsg("");
    try { await send(`/api/admin/orders/${id}`, body); await reload(); refresh(); setMsg(done); }
    catch { setMsg("Не вдалося зберегти. Перевірте інтернет і спробуйте ще раз."); }
    setBusy("");
  };

  if (error && !data) return <AdminShell title={`Замовлення №${id}`} back={{ href: "/admin/orders", label: "Усі замовлення" }}><p className="text-graphite">Замовлення не знайдено.</p></AdminShell>;
  const c = data?.customer;
  const st = o ? statusOf(o.status) : null;

  return (
    <AdminShell title={`Замовлення №${id}`} back={{ href: "/admin/orders", label: "Усі замовлення" }}
      sub={o ? `${when(o.at)} · ${money(o.total)}` : undefined}
      actions={st && <Pill tone={`${st.tone} !text-[14px] !px-3.5 !py-1.5`}>{st.t}</Pill>}>
      {!o ? <div className="h-64 animate-pulse rounded-[20px] bg-rule-soft" /> : (
        <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <Panel title="Статус замовлення">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ORDER_STATUS.map((s) => (
                  <button key={s.k} disabled={!!busy} onClick={() => s.k !== o.status && save({ status: s.k }, s.k, `Статус: ${s.t}`)} aria-pressed={s.k === o.status}
                    className={`rounded-xl px-3 py-2.5 text-left text-[14px] leading-tight transition ${s.k === o.status ? `${s.tone} font-semibold ring-2 ring-ink` : "bg-paper text-ink hover:bg-rule-soft"} ${busy === s.k ? "opacity-60" : ""}`}>
                    {s.t}<span className={`mt-0.5 block text-[12px] font-normal ${s.k === o.status ? "opacity-80" : "text-mist"}`}>{s.hint}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[13.5px] text-graphite">
                {c?.tg ? "Покупець отримає повідомлення про новий статус у Telegram." : "Покупець оформив замовлення без Telegram — повідомте його телефоном."}
                {" "}Зміну видно і в Telegram-групі замовлень.
              </p>
            </Panel>

            <Panel title="ТТН Нової Пошти">
              <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); save({ ttn }, "ttn", ttn ? "ТТН збережено" : "ТТН прибрано"); }}>
                <input value={ttn} onChange={(e) => setTtn(e.target.value)} inputMode="numeric" placeholder="20450000000000" aria-label="Номер ТТН"
                  className="h-12 min-w-[200px] flex-1 rounded-xl bg-paper px-4 text-[16px] tabular-nums outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
                <button disabled={!!busy || ttn.replace(/\s/g, "") === o.ttn} className="h-12 rounded-xl bg-ink px-5 text-[15px] font-semibold text-white disabled:opacity-40">Зберегти ТТН</button>
              </form>
              <p className="mt-2 text-[13px] text-graphite">Після збереження ТТН статус сам стане «Відправлено», а покупець отримає номер.</p>
            </Panel>

            <Panel title={`Товари · ${o.lines.reduce((n, l) => n + l.qty, 0)} шт`}>
              <ul className="-my-2 divide-y divide-rule-soft">
                {o.lines.map((l) => {
                  const [d, code] = l.c.split(":");
                  return (
                    <li key={l.c} className="flex items-center gap-3 py-2.5">
                      <span className="grid h-14 w-14 flex-none place-items-center overflow-hidden rounded-xl bg-white shadow-[inset_0_0_0_1px_var(--color-rule-soft)]">{l.img ? <img src={l.img} alt="" className="h-full w-full object-contain p-1" /> : null}</span>
                      <span className="min-w-0 flex-1">
                        <Link href={itemHref(d, { c: Number(code), n: l.name })} target="_blank" className="block text-[14.5px] font-medium leading-snug hover:text-temper">{l.name}</Link>
                        <span className="text-[12.5px] text-mist">арт. {code}</span>
                      </span>
                      <span className="text-right text-[14px] tabular-nums"><span className="text-graphite">{l.qty} × {money(l.price)}</span><b className="block">{money(l.qty * l.price)}</b></span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex justify-between border-t border-rule pt-3 font-display text-[18px] font-semibold"><span>Разом</span><span className="tabular-nums">{money(o.total)}</span></div>
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel title="Покупець">
              <p className="text-[16px] font-semibold">{o.name}</p>
              <a href={telHref(o.phone)} className="mt-1 inline-flex h-10 items-center gap-2 rounded-xl bg-temper-soft px-4 text-[15px] font-semibold tabular-nums text-temper-deep hover:brightness-95">📞 {o.phone}</a>
              {c?.tg_user && <a href={`https://t.me/${c.tg_user}`} target="_blank" rel="noreferrer" className="ml-2 inline-flex h-10 items-center rounded-xl bg-paper px-4 text-[15px] font-semibold hover:bg-rule-soft">@{c.tg_user}</a>}
              <dl className="mt-4 space-y-2.5 text-[14.5px]">
                <Row k="Доставка" v={[o.delivery, o.city].filter(Boolean).join(", ")} />
                <Row k="Оплата" v={o.pay} />
                {o.note && <Row k="Коментар покупця" v={o.note} />}
                {c && <Row k="Історія" v={`${c.orders} замовл. на ${money(c.spent)}${c.b2b ? " · B2B" : ""}${c.discount ? ` · знижка ${c.discount}%` : ""}`} />}
              </dl>
              {c ? <Link href={`/admin/customers/${c.id}`} className="mt-4 inline-block text-[14px] font-semibold text-temper hover:underline">Картка клієнта</Link>
                : <p className="mt-4 text-[13px] text-mist">Замовлення без входу на сайт.</p>}
            </Panel>

            <OrderTasks id={Number(id)} />

            <Panel title="Коментар для команди">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Видно тільки команді. Наприклад: домовились про доставку в п'ятницю"
                className="w-full resize-y rounded-xl bg-paper p-3 text-[15px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
              <button disabled={!!busy || note === o.manager_note} onClick={() => save({ note }, "note", "Коментар збережено")} className="mt-2 h-11 rounded-xl bg-ink px-5 text-[15px] font-semibold text-white disabled:opacity-40">Зберегти коментар</button>
            </Panel>

            <Panel title="Історія">
              {data.events.length ? (
                <ol className="space-y-3">
                  {data.events.map((e, i) => (
                    <li key={i} className="text-[14px] leading-snug">
                      <span className="font-medium">{e.kind === "note" ? "Коментар" : e.kind === "created" ? "Створено" : e.text}</span>
                      {e.kind === "note" && <span className="block text-graphite">«{e.text}»</span>}
                      <span className="block text-[12.5px] text-mist">{e.actor} · {when(e.at)}</span>
                    </li>
                  ))}
                </ol>
              ) : <p className="text-[14px] text-graphite">Змін ще не було.</p>}
            </Panel>
          </div>
        </div>
      )}
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div><dt className="text-[12.5px] text-mist">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>;
}

/** Tasks about this order: «передзвонити», «виставити рахунок»… */
function OrderTasks({ id }: { id: number }) {
  const { refresh } = useStaff();
  const { data, reload } = useApi<{ tasks: Task[] }>(`/api/admin/tasks?order=${id}`, 30000);
  const [adding, setAdding] = useState(false);
  const changed = async () => { await reload(); refresh(); };
  return (
    <Panel title="Задачі по замовленню" action={!adding && <button onClick={() => setAdding(true)} className="text-[14px] font-semibold text-temper hover:underline">+ Задача</button>}>
      {adding ? <NewTask order={id} onDone={async () => { setAdding(false); await changed(); }} onCancel={() => setAdding(false)} />
        : data?.tasks.length ? <ul className="-my-3 divide-y divide-rule-soft">{data.tasks.map((t) => <TaskRow key={t.id} t={t} onChange={changed} />)}</ul>
        : <p className="text-[14px] text-graphite">Наприклад: «передзвонити щодо доставки» або «виставити рахунок» — з відповідальним і терміном.</p>}
    </Panel>
  );
}
