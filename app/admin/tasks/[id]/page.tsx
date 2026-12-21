"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell, Panel, Pill, Toast, useStaff } from "@/components/AdminShell";
import { Avatar, Due, DUE_ON, TASK_STATUS, taskOf, type Task } from "@/components/TaskParts";
import { useApi, send, when } from "@/lib/crm";

type C = { id: number; text: string; author: number; author_name: string; author_title: string; at: number };
type Res = { task: Task; comments: C[]; me: number };
type Member = { id: number; name: string; title: string };

export default function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { staff, refresh } = useStaff();
  const { data, error, reload } = useApi<Res>(`/api/admin/tasks/${id}`, 20000);
  const team = useApi<{ members: Member[] }>("/api/admin/team", 0).data?.members ?? [];
  const [text, setText] = useState("");
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [cEdit, setCEdit] = useState<{ id: number; text: string } | null>(null);
  const cSave = async () => {
    if (!cEdit?.text.trim()) return;
    try { await send(`/api/admin/tasks/${id}/comments/${cEdit.id}`, { text: cEdit.text }); setCEdit(null); await reload(); setMsg("Коментар змінено"); } catch { setMsg("Не вдалося зберегти"); }
  };
  const cDel = async (cid: number) => {
    if (!confirm("Видалити коментар?")) return;
    try { await send(`/api/admin/tasks/${id}/comments/${cid}`, {}, "DELETE"); await reload(); setMsg("Коментар видалено"); } catch { setMsg("Не вдалося видалити"); }
  };
  const clear = useCallback(() => setMsg(""), []);
  const t = data?.task;
  useEffect(() => { if (t && !edit) { setTitle(t.title); setBody(t.body); } }, [t, edit]);

  const save = async (b: Record<string, unknown>, done: string) => {
    try { await send(`/api/admin/tasks/${id}`, b); await reload(); refresh(); setMsg(done); } catch { setMsg("Не вдалося зберегти"); }
  };
  const comment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    try { await send(`/api/admin/tasks/${id}/comments`, { text }, "POST"); setText(""); await reload(); } catch { setMsg("Не вдалося надіслати"); }
  };
  const remove = async () => {
    if (!confirm("Видалити задачу разом з коментарями?")) return;
    try { await send(`/api/admin/tasks/${id}`, {}, "DELETE"); refresh(); router.replace("/admin/tasks"); } catch { setMsg("Видалити може автор задачі або власник"); }
  };

  if (error && !data) return <AdminShell title="Задача" back={{ href: "/admin/tasks", label: "Усі задачі" }}><p className="text-graphite">Задачу не знайдено або її видалили.</p></AdminShell>;
  const st = t ? taskOf(t.status) : null;
  const canDelete = t && (t.created_by === staff?.id || staff?.role === "owner");

  return (
    <AdminShell title={t ? t.title : "Задача"} back={{ href: "/admin/tasks", label: "Усі задачі" }}
      sub={t ? `Поставив ${t.author_name || "—"} ${when(t.at)}` : undefined} actions={st && <Pill tone={`${st.tone} !text-[14px] !px-3.5 !py-1.5`}>{st.t}</Pill>}>
      {!t ? <div className="h-64 animate-pulse rounded-[20px] bg-rule-soft" /> : (
        <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            <Panel title="Опис" action={!edit && <button onClick={() => setEdit(true)} className="text-[14px] font-semibold text-temper hover:underline">Редагувати</button>}>
              {edit ? (
                <div className="space-y-3">
                  <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Назва задачі" className="h-12 w-full rounded-lg border border-[#d5dbe3] bg-white px-3.5 text-[16px] font-medium outline-none focus:border-[#2563eb]" />
                  <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} aria-label="Подробиці" className="w-full resize-y rounded-lg border border-[#d5dbe3] bg-white p-3.5 text-[15px] outline-none focus:border-[#2563eb]" />
                  <div className="flex gap-2">
                    <button onClick={async () => { await save({ title, body }, "Збережено"); setEdit(false); }} className="h-10 rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white hover:bg-[#1d4ed8]">Зберегти</button>
                    <button onClick={() => setEdit(false)} className="h-11 rounded-xl px-4 text-[15px] font-semibold text-graphite hover:bg-paper">Скасувати</button>
                  </div>
                </div>
              ) : t.body ? <p className="whitespace-pre-line text-[15.5px] leading-relaxed">{t.body}</p> : <p className="text-[15px] text-mist">Подробиць немає.</p>}
              {t.order_id && <Link href={`/admin/orders/${t.order_id}`} className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#d5dbe3] bg-white px-4 text-[14.5px] font-semibold hover:bg-rule-soft">Відкрити замовлення №{t.order_id}</Link>}
            </Panel>

            <Panel title={`Коментарі${data.comments.length ? ` · ${data.comments.length}` : ""}`}>
              {data.comments.length > 0 && (
                <ol className="mb-4 space-y-4">
                  {data.comments.map((c) => (
                    <li key={c.id} className="flex gap-3">
                      <Avatar name={c.author_name} size={34} />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-mist"><span><b className="font-semibold text-ink">{c.author_name || "—"}</b> · {when(c.at)}</span>
                          {(c.author === staff?.id || staff?.role === "owner") && cEdit?.id !== c.id && (
                            <span className="flex gap-3">
                              <button onClick={() => setCEdit({ id: c.id, text: c.text })} className="text-[#2563eb] hover:underline">Редагувати</button>
                              <button onClick={() => cDel(c.id)} className="text-[#c81e1e] hover:underline">Видалити</button>
                            </span>
                          )}
                        </p>
                        {cEdit?.id === c.id ? (
                          <div className="mt-1">
                            <textarea value={cEdit.text} onChange={(e) => setCEdit({ id: c.id, text: e.target.value })} rows={Math.min(14, cEdit.text.split("\n").length + 1)} aria-label="Текст коментаря"
                              className="w-full rounded-lg border border-[#d5dbe3] bg-white p-3 text-[15px] leading-relaxed" />
                            <div className="mt-2 flex gap-2">
                              <button onClick={cSave} className="h-10 rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white">Зберегти</button>
                              <button onClick={() => setCEdit(null)} className="h-10 rounded-lg border border-[#d5dbe3] px-4 text-[14px]">Скасувати</button>
                            </div>
                          </div>
                        ) : <p className="mt-0.5 whitespace-pre-line text-[15px] leading-relaxed">{c.text}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              <form onSubmit={comment} className="flex gap-2">
                <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Написати коментар…" aria-label="Коментар"
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) comment(e); }}
                  className="min-w-0 flex-1 resize-y rounded-lg border border-[#d5dbe3] bg-white p-3 text-[15px] outline-none focus:border-[#2563eb]" />
                <button disabled={!text.trim()} className="h-10 self-end rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-40">Надіслати</button>
              </form>
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel title="Статус">
              <div className="grid grid-cols-3 gap-2">
                {TASK_STATUS.map((s) => (
                  <button key={s.k} onClick={() => s.k !== t.status && save({ status: s.k }, s.k === "done" ? "Задачу виконано" : `Статус: ${s.t}`)} aria-pressed={s.k === t.status}
                    className={`h-11 rounded-xl text-[14.5px] ${s.k === t.status ? `${s.tone} font-semibold ring-2 ring-ink` : "bg-paper hover:bg-rule-soft"}`}>{s.t}</button>
                ))}
              </div>
              {t.done_at && t.status === "done" && <p className="mt-3 text-[13.5px] text-graphite">Виконано {when(t.done_at)}</p>}
            </Panel>
            <Panel title="Хто робить">
              <Link href={`/admin/customers/${t.assignee}`} className="flex items-center gap-3 hover:text-temper">
                <Avatar name={t.assignee_name} />
                <span><span className="block text-[15px] font-semibold">{t.assignee_name || "—"}</span><span className="text-[13px] text-graphite">{t.assignee_title}</span></span>
              </Link>
              <label htmlFor="tk-who" className="mt-4 block text-[13.5px] text-graphite">Передати іншому</label>
              <select id="tk-who" value={t.assignee} onChange={(e) => save({ assignee: Number(e.target.value) }, "Задачу передано")} className="mt-1 h-11 w-full rounded-lg border border-[#d5dbe3] bg-white px-3 text-[15px]">
                {team.map((m) => <option key={m.id} value={m.id}>{m.name || "Без імені"}{m.title ? ` — ${m.title}` : ""}</option>)}
              </select>
              {DUE_ON && (<>
              <label htmlFor="tk-due" className="mt-4 block text-[13.5px] text-graphite">Термін</label>
              <div className="mt-1 flex items-center gap-2">
                <input id="tk-due" type="date" value={t.due ?? ""} onChange={(e) => save({ due: e.target.value }, e.target.value ? "Термін змінено" : "Термін прибрано")} className="h-11 flex-1 rounded-lg border border-[#d5dbe3] bg-white px-3 text-[15px]" />
                <Due due={t.due} done={t.status === "done"} />
              </div>
              </>)}
            </Panel>
            {canDelete && <button onClick={remove} className="h-11 rounded-xl px-4 text-[14.5px] font-semibold text-graphite hover:bg-card hover:text-[#B42318]">Видалити задачу</button>}
          </div>
        </div>
      )}
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}
