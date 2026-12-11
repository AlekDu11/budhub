"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { AdminShell, Panel, Pill, Empty, Toast, useStaff } from "@/components/AdminShell";
import { Avatar, TaskRow, NewTask, type Task } from "@/components/TaskParts";
import { useApi, send, when, telHref, plural } from "@/lib/crm";

type Member = { id: number; name: string; title: string; phone: string; email: string; tg_user: string; role: string; at: number };
type Feed = { type: string; ref: number; kind: string; text: string; at: number };
type Res = { member: Member; stats: Record<string, number>; feed: Feed[]; me: number; owner: boolean };

export default function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { refresh } = useStaff();
  const { data, error, reload } = useApi<Res>(`/api/admin/team/${id}`, 30000);
  const open = useApi<{ tasks: Task[] }>(`/api/admin/tasks?who=${id}`, 30000);
  const done = useApi<{ tasks: Task[] }>(`/api/admin/tasks?who=${id}&done=1`, 0);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  const clear = useCallback(() => setMsg(""), []);
  const m = data?.member;
  const mine = !!data && data.me === Number(id);
  useEffect(() => { if (m && !editing) { setName(m.name); setTitle(m.title); } }, [m, editing]);

  const changed = async () => { await Promise.all([open.reload(), done.reload(), reload()]); refresh(); };
  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await send("/api/admin/profile", { name, title }); setEditing(false); await reload(); refresh(); setMsg("Профіль оновлено"); } catch { setMsg("Не вдалося зберегти"); }
  };

  if (error && !data) return <AdminShell title="Профіль" back={{ href: "/admin/team", label: "Команда" }}><p className="text-graphite">Такого учасника команди немає.</p></AdminShell>;
  const s = data?.stats;
  return (
    <AdminShell title={m ? m.name || "Без імені" : "Профіль"} back={{ href: "/admin/team", label: "Команда" }}
      sub={m ? [m.title, m.role === "owner" ? "Власник" : "Менеджер"].filter(Boolean).join(" · ") : undefined}
      actions={m && !adding && <button onClick={() => setAdding(true)} className="h-12 rounded-xl bg-ink px-5 text-[15px] font-semibold text-white hover:bg-graphite">{mine ? "+ Задача собі" : `+ Поставити задачу`}</button>}>
      {!m || !s ? <div className="h-64 animate-pulse rounded-[20px] bg-rule-soft" /> : (
        <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {adding && (
              <Panel title={mine ? "Нова задача собі" : `Нова задача для ${m.name || "учасника"}`}>
                <NewTask to={m.id} onDone={async () => { setAdding(false); await changed(); setMsg("Задачу поставлено"); }} onCancel={() => setAdding(false)} />
              </Panel>
            )}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Відкриті задачі" value={s.tasks_open} />
              <Stat label="Задач виконано" value={s.tasks_done} note={`${s.tasks_7} за тиждень`} />
              <Stat label="Замовлень опрацьовано" value={s.orders_all} note={`${plural(s.orders_7, "зміна", "зміни", "змін")} за тиждень`} />
              <Stat label="Заявок закрито" value={s.leads_done} />
            </div>
            <Panel title="Відкриті задачі">
              {!open.data ? <div className="h-20 animate-pulse rounded-xl bg-rule-soft" /> : open.data.tasks.length ? (
                <ul className="-my-3 divide-y divide-rule-soft">{open.data.tasks.map((t) => <TaskRow key={t.id} t={t} onChange={changed} showWho={false} />)}</ul>
              ) : <Empty>Відкритих задач немає.</Empty>}
            </Panel>
            <Panel title={`Виконано${done.data?.tasks.length ? ` · ${done.data.tasks.length}` : ""}`}>
              {!done.data ? <div className="h-20 animate-pulse rounded-xl bg-rule-soft" /> : done.data.tasks.length ? (
                <ul className="-my-3 divide-y divide-rule-soft">{done.data.tasks.map((t) => <TaskRow key={t.id} t={t} onChange={changed} showWho={false} />)}</ul>
              ) : <p className="text-[14.5px] text-graphite">Тут з'являтимуться виконані задачі.</p>}
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel>
              <div className="flex items-center gap-4">
                <Avatar name={m.name} size={56} />
                <div className="min-w-0">
                  <p className="text-[18px] font-semibold leading-tight">{m.name || "Без імені"}</p>
                  <p className="text-[14px] text-graphite">{m.title || "Посаду не вказано"}</p>
                  <Pill tone="mt-1.5 bg-ink text-white">{m.role === "owner" ? "Власник" : "Менеджер"}</Pill>
                </div>
              </div>
              {editing ? (
                <form onSubmit={saveProfile} className="mt-4 space-y-3">
                  <div><label htmlFor="pf-name" className="mb-1 block text-[13.5px] text-graphite">Ім'я</label>
                    <input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 w-full rounded-xl bg-paper px-3.5 text-[15px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" /></div>
                  <div><label htmlFor="pf-title" className="mb-1 block text-[13.5px] text-graphite">Посада або чим займаюсь</label>
                    <input id="pf-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Наприклад: продажі, склад, IT" className="h-11 w-full rounded-xl bg-paper px-3.5 text-[15px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" /></div>
                  <div className="flex gap-2">
                    <button className="h-11 rounded-xl bg-ink px-5 text-[15px] font-semibold text-white">Зберегти</button>
                    <button type="button" onClick={() => setEditing(false)} className="h-11 rounded-xl px-4 text-[15px] font-semibold text-graphite hover:bg-paper">Скасувати</button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {m.phone && <a href={telHref(m.phone)} className="inline-flex h-10 items-center rounded-xl bg-temper-soft px-4 text-[14.5px] font-semibold tabular-nums text-temper-deep">📞 {m.phone}</a>}
                    {m.tg_user && <a href={`https://t.me/${m.tg_user}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center rounded-xl bg-paper px-4 text-[14.5px] font-semibold hover:bg-rule-soft">@{m.tg_user}</a>}
                  </div>
                  {mine && <button onClick={() => setEditing(true)} className="mt-4 text-[14px] font-semibold text-temper hover:underline">Змінити ім'я або посаду</button>}
                </>
              )}
            </Panel>
            <Panel title="Останні дії">
              {data.feed.length ? (
                <ol className="space-y-3">
                  {data.feed.slice(0, 12).map((f, i) => (
                    <li key={i} className="text-[14px] leading-snug">
                      <Link href={f.type === "order" ? `/admin/orders/${f.ref}` : `/admin/tasks/${f.ref}`} className="hover:text-temper">
                        <span className="font-medium">{label(f)}</span>
                        <span className="block text-[12.5px] text-mist">{when(f.at)}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : <p className="text-[14px] text-graphite">Дій ще не було.</p>}
            </Panel>
          </div>
        </div>
      )}
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}

function label(f: Feed) {
  if (f.type === "order") return f.kind === "note" ? `Коментар до №${f.ref}` : f.kind === "created" ? `Замовлення №${f.ref} створено` : `№${f.ref}: ${f.text}`;
  if (f.kind === "done") return `✓ ${f.text}`;
  if (f.kind === "created") return `Поставив задачу: ${f.text}`;
  return `Коментар: «${f.text.slice(0, 80)}${f.text.length > 80 ? "…" : ""}»`;
}

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-rule)]">
      <div className="text-[13.5px] text-graphite">{label}</div>
      <div className="mt-1 font-display text-[26px] font-semibold tabular-nums">{value}</div>
      {note && <div className="text-[12.5px] text-mist">{note}</div>}
    </div>
  );
}
