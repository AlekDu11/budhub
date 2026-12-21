"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi, send, when } from "@/lib/crm";
import { useStaff } from "./AdminShell";

export type Task = {
  id: number; title: string; body: string; status: string; assignee: number; created_by: number; due: string | null; order_id: number | null;
  at: number; done_at: number | null; assignee_name: string; assignee_title: string; author_name: string; comments?: number;
};
type Member = { id: number; name: string; title: string; role: string };

export const TASK_STATUS = [
  { k: "new", t: "Нова", tone: "bg-warn-soft text-warn" },
  { k: "work", t: "В роботі", tone: "bg-temper-soft text-temper-deep" },
  { k: "done", t: "Готово", tone: "bg-leaf-soft text-leaf" },
];
export const taskOf = (k: string) => TASK_STATUS.find((s) => s.k === k) ?? TASK_STATUS[0];

/** Round badge with initials. */
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const ini = (name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const hue = [...(name || "?")].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  const tone = ["bg-temper text-white", "bg-leaf text-white", "bg-ink text-white", "bg-straw text-white"][hue];
  return <span className={`grid flex-none place-items-center rounded-full font-semibold ${tone}`} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{ini}</span>;
}

/** Task deadlines are switched off for now (the partners asked): dates stay in the database, the CRM just doesn't show or ask for them. */
export const DUE_ON = false;

/** «до 15 груд.», red when overdue, «сьогодні» / «завтра». */
export function Due({ due, done }: { due: string | null; done?: boolean }) {
  if (!DUE_ON || !due) return null;
  const d = new Date(`${due}T00:00:00`);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  const label = diff === 0 ? "сьогодні" : diff === 1 ? "завтра" : d.toLocaleDateString("uk-UA", { day: "numeric", month: "short" });
  const late = !done && diff < 0;
  return <span className={`whitespace-nowrap text-[13px] ${late ? "font-semibold text-[#B42318]" : diff <= 1 && !done ? "font-semibold text-warn" : "text-graphite"}`}>{late ? `прострочено, ${label}` : `до ${label}`}</span>;
}

/** One task line: a round checkbox to mark it done, title, who, due date. */
export function TaskRow({ t, onChange, showWho = true }: { t: Task; onChange: () => void; showWho?: boolean }) {
  const [busy, setBusy] = useState(false);
  const done = t.status === "done";
  const toggle = async () => {
    setBusy(true);
    await send(`/api/admin/tasks/${t.id}`, { status: done ? "work" : "done" }).catch(() => {});
    await onChange();
    setBusy(false);
  };
  return (
    <li className="flex items-start gap-3 py-3">
      <button onClick={toggle} disabled={busy} aria-label={done ? "Позначити як невиконану" : "Позначити як виконану"} aria-pressed={done}
        className={`mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full border-2 transition ${done ? "border-leaf bg-leaf text-white" : "border-rule hover:border-leaf"} ${busy ? "opacity-50" : ""}`}>
        {done && <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg>}
      </button>
      <Link href={`/admin/tasks/${t.id}`} className="min-w-0 flex-1 hover:text-temper">
        <span className={`block text-[15px] leading-snug ${done ? "text-graphite" : "font-medium"}`}>{t.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px] text-mist">
          {showWho && <span>{t.assignee_name || "—"}</span>}
          {t.status === "work" && <span className="font-semibold text-temper-deep">в роботі</span>}
          <Due due={t.due} done={done} />
          {t.order_id && <span>замовлення №{t.order_id}</span>}
          {!!t.comments && <span>💬 {t.comments}</span>}
          {done && t.done_at && <span>виконано {when(t.done_at)}</span>}
        </span>
      </Link>
    </li>
  );
}

/** Form for a new task. `to` preselects who does it, `order` ties it to an order. */
export function NewTask({ to, order, onDone, onCancel }: { to?: number; order?: number; onDone: (id: number) => void; onCancel?: () => void }) {
  const { staff } = useStaff();
  const { data } = useApi<{ members: Member[] }>("/api/admin/team", 0);
  const [title, setTitle] = useState(order ? `Замовлення №${order}: ` : "");
  const [body, setBody] = useState("");
  const [who, setWho] = useState(String(to ?? staff?.id ?? ""));
  const [due, setDue] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const field = "w-full rounded-lg border border-[#d5dbe3] bg-white px-3.5 text-[15px] outline-none focus:border-[#2563eb]";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || title.trim() === `Замовлення №${order}:`) return setErr("Напишіть, що треба зробити");
    setBusy(true);
    try { const r = await send("/api/admin/tasks", { title, body, assignee: Number(who), due, order_id: order }, "POST"); onDone(r.id); }
    catch { setErr("Не вдалося створити задачу"); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <div>
        <label htmlFor="nt-title" className="mb-1 block text-[14px] text-graphite">Що зробити</label>
        <input id="nt-title" value={title} onChange={(e) => { setTitle(e.target.value); setErr(""); }} autoFocus placeholder="Наприклад: передзвонити клієнту щодо доставки" className={`${field} h-12`} />
      </div>
      <div>
        <label htmlFor="nt-body" className="mb-1 block text-[14px] text-graphite">Подробиці <span className="text-mist">— необов'язково</span></label>
        <textarea id="nt-body" value={body} onChange={(e) => setBody(e.target.value)} rows={3} className={`${field} resize-y py-3`} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="nt-who" className="mb-1 block text-[14px] text-graphite">Кому</label>
          <select id="nt-who" value={who} onChange={(e) => setWho(e.target.value)} className={`${field} h-12`}>
            {(data?.members ?? []).map((m) => <option key={m.id} value={m.id}>{m.name || "Без імені"}{m.id === staff?.id ? " (я)" : ""}{m.title ? ` — ${m.title}` : ""}</option>)}
          </select>
        </div>
{DUE_ON && (
        <div>
          <label htmlFor="nt-due" className="mb-1 block text-[14px] text-graphite">Термін <span className="text-mist">— необов'язково</span></label>
          <input id="nt-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className={`${field} h-12`} />
        </div>
        )}
      </div>
      {err && <p role="alert" className="text-[14px] text-[#B42318]">{err}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="h-10 rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60">Поставити задачу</button>
        {onCancel && <button type="button" onClick={onCancel} className="h-12 rounded-xl px-5 text-[15px] font-semibold text-graphite hover:bg-paper">Скасувати</button>}
      </div>
    </form>
  );
}
