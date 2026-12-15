"use client";
// Команда: who works in the CRM, invitation links for new members, adding a registered client to the team.
import Link from "next/link";
import { useState } from "react";
import { AdminShell, Panel, Pill, Table, Toast, useStaff, btn, btnOut, inp, th, td } from "@/components/AdminShell";
import { useApi, send } from "@/lib/crm";

type Member = { id: number; name: string; title: string; phone: string; tg_user: string | null; role: string; open: number; done: number };
type Invite = { code: string; role: string; at: number; by: string | null };
type Cust = { id: number; name: string; company: string; phone: string; email: string; role: string | null };

export default function Team() {
  const { staff, refresh } = useStaff();
  const owner = staff?.role === "owner";
  const { data, reload } = useApi<{ members: Member[]; invites: Invite[] }>("/api/admin/team");
  const [q, setQ] = useState("");
  const found = useApi<{ customers: Cust[] }>(owner && q.trim().length > 1 ? `/api/admin/customers?q=${encodeURIComponent(q.trim())}` : "");
  const [link, setLink] = useState("");
  const [msg, setMsg] = useState("");
  const invite = async (role: string) => {
    try { const r = await send("/api/admin/team", { role }, "POST") as { url: string }; setLink(r.url); await reload(); navigator.clipboard?.writeText(r.url).catch(() => {}); setMsg("Посилання скопійовано"); } catch { setMsg("Не вдалося створити запрошення"); }
  };
  const setRole = async (id: number, role: string) => {
    if (!role && !confirm("Забрати доступ до CRM?")) return;
    try { await send(`/api/admin/team/${id}`, { role }); await reload(); refresh(); setMsg(role ? "Додано в команду" : "Доступ забрано"); } catch { setMsg("Не вдалося"); }
  };

  return (
    <AdminShell title="Команда" back={{ href: "/admin/customers", label: "Клієнти" }}>
      <div className="space-y-3">
        <Table head={<><th className={th}>Учасник</th><th className={th}>Посада</th><th className={th}>Контакти</th><th className={th}>Роль</th><th className={`${th} text-right`}>Задачі</th><th className={th} /></>}>
          {(data?.members ?? []).map((m) => (
            <tr key={m.id}>
              <td className={td}><Link href={`/admin/customers/${m.id}`} className="font-bold text-[#2563eb] hover:underline">{m.name || "Без імені"}</Link></td>
              <td className={`${td} text-[13.5px]`}>{m.title || "—"}</td>
              <td className={`${td} text-[13.5px]`}>{m.phone}{m.tg_user && <span className="block text-[#6b7280]">@{m.tg_user}</span>}</td>
              <td className={td}><Pill tone="bg-[#dbeafe] text-[#1d4ed8]">{m.role === "owner" ? "власник" : "менеджер"}</Pill></td>
              <td className={`${td} text-right text-[13.5px]`}>{m.open} відкр. · {m.done} вик.</td>
              <td className={td}>{owner && m.id !== staff?.id && <button onClick={() => setRole(m.id, "")} className={btnOut}>Забрати доступ</button>}</td>
            </tr>
          ))}
        </Table>

        {owner && (
          <div className="grid gap-3 lg:grid-cols-2">
            <Panel title="Запросити за посиланням">
              <p className="text-[13.5px] text-[#6b7280]">Одноразове посилання діє 3 дні. Людина відкриває його, входить (Telegram, Google або телефон) — і одразу потрапляє в CRM.</p>
              <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => invite("manager")} className={btn}>Запросити менеджера</button><button onClick={() => invite("owner")} className={btnOut + " h-10"}>Запросити власника</button></div>
              {link && <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Посилання-запрошення" className={`${inp} mt-3 w-full`} />}
              {!!data?.invites.length && (
                <ul className="mt-3 space-y-1 text-[13.5px]">
                  {data.invites.map((i) => (
                    <li key={i.code} className="flex items-center justify-between gap-2"><span>{i.role === "owner" ? "Власник" : "Менеджер"} · {new Date(Number(i.at)).toLocaleString("uk-UA")}{i.by ? ` · ${i.by}` : ""}</span>
                      <button onClick={async () => { await send(`/api/admin/team/${i.code}`, {}, "DELETE"); await reload(); setMsg("Запрошення скасовано"); }} className="text-[#c81e1e] hover:underline">скасувати</button></li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel title="Додати з зареєстрованих">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ім'я, телефон або email" aria-label="Пошук зареєстрованого клієнта" className={`${inp} w-full`} />
              <ul className="mt-2 divide-y divide-[#edf1f5] text-[14px]">
                {(found.data?.customers ?? []).filter((c) => !c.role).slice(0, 8).map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-2 py-2"><span>{c.company || c.name}<span className="block text-[12.5px] text-[#6b7280]">{c.phone || c.email}</span></span>
                    <button onClick={() => setRole(c.id, "manager")} className={btnOut}>Зробити менеджером</button></li>
                ))}
              </ul>
            </Panel>
          </div>
        )}
      </div>
      <Toast msg={msg} onDone={() => setMsg("")} />
    </AdminShell>
  );
}
