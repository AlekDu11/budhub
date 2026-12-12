"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminShell, Panel, Pill, Toast, useStaff } from "@/components/AdminShell";
import { Avatar } from "@/components/TaskParts";
import { useApi, when, send } from "@/lib/crm";

type M = { id: number; name: string; title: string; phone: string; tg_user: string; role: "owner" | "manager"; open: number; done: number };
type Inv = { code: string; role: string; at: number; by: string | null };
type Res = { members: M[]; invites: Inv[]; me: number; owner: boolean };

export default function Team() {
  const { staff } = useStaff();
  const { data, reload } = useApi<Res>(staff ? "/api/admin/team" : null, 0);
  const owner = staff?.role === "owner";
  const [link, setLink] = useState<{ url: string; role: string } | null>(null);
  const [msg, setMsg] = useState("");
  const clear = useCallback(() => setMsg(""), []);

  const invite = async (role: "owner" | "manager") => {
    try { const r = await send("/api/admin/team", { role }, "POST"); setLink({ url: r.url, role }); await reload(); } catch { setMsg("Не вдалося створити запрошення"); }
  };
  const copy = async () => {
    if (!link) return;
    try { await navigator.clipboard.writeText(link.url); setMsg("Посилання скопійовано"); }
    catch { (document.getElementById("invite-url") as HTMLInputElement | null)?.select(); setMsg("Виділіть посилання і скопіюйте вручну"); }
  };
  const setRole = async (m: M, role: string) => {
    if (!role && !confirm(`Забрати доступ до CRM у ${m.name || "цього учасника"}?`)) return;
    try { await send(`/api/admin/team/${m.id}`, { role }); await reload(); setMsg(role ? "Роль змінено" : "Доступ забрано"); } catch { setMsg("Не вдалося зберегти"); }
  };
  const revoke = async (code: string) => {
    try { await send(`/api/admin/team/${code}`, {}, "DELETE"); await reload(); setMsg("Запрошення скасовано"); } catch { setMsg("Не вдалося скасувати"); }
  };

  return (
    <AdminShell title="Команда" sub="Хто працює в CRM. Натисніть на людину, щоб побачити її задачі й що вона вже зробила, або поставити їй задачу.">
      <div className={`grid gap-4 ${owner ? "xl:grid-cols-[1fr_400px]" : "max-w-[760px]"}`}>
        <Panel title="Учасники">
          {!data ? <div className="h-32 animate-pulse rounded-xl bg-rule-soft" /> : (
            <ul className="-my-2 divide-y divide-rule-soft">
              {data.members.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
                  <Link href={`/admin/team/${m.id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:text-temper">
                    <Avatar name={m.name} size={42} />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold">{m.name || "Без імені"}{m.id === data.me && <span className="font-normal text-mist"> (ви)</span>}</span>
                      <span className="block text-[13px] text-graphite">{m.title || (m.role === "owner" ? "Власник" : "Менеджер")}</span>
                      <span className="text-[12.5px] text-mist">відкритих задач: {m.open} · виконано: {m.done}</span>
                    </span>
                  </Link>
                  {m.id === data.me || !owner ? <Pill tone="bg-ink text-white">{m.role === "owner" ? "Власник" : "Менеджер"}</Pill> : (
                    <>
                      <select value={m.role} onChange={(e) => setRole(m, e.target.value)} aria-label="Роль" className="h-10 rounded-xl bg-paper px-3 text-[14.5px] font-medium">
                        <option value="owner">Власник</option>
                        <option value="manager">Менеджер</option>
                      </select>
                      <button onClick={() => setRole(m, "")} className="h-10 rounded-xl px-3 text-[14px] font-semibold text-graphite hover:bg-paper hover:text-ink">Забрати доступ</button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {owner && <div className="space-y-4">
          <AddFromCustomers onAdded={async (t) => { await reload(); setMsg(t); }} />
          <Panel title="Або надіслати запрошення">
            <p className="text-[14.5px] leading-relaxed text-graphite">Якщо людина ще не зареєстрована на сайті: створіть посилання і надішліть їй. Вона відкриває його, входить і отримує доступ. Кожне посилання одноразове і діє 3 дні.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => invite("owner")} className="h-11 rounded-xl bg-ink px-4 text-[15px] font-semibold text-white">Запросити власника</button>
              <button onClick={() => invite("manager")} className="h-11 rounded-xl bg-paper px-4 text-[15px] font-semibold hover:bg-rule-soft">Запросити менеджера</button>
            </div>
            {link && (
              <div className="mt-4 rounded-2xl bg-temper-soft p-4">
                <p className="text-[14px] font-semibold text-temper-deep">Посилання для {link.role === "owner" ? "власника" : "менеджера"}:</p>
                <input id="invite-url" readOnly value={link.url} onFocus={(e) => e.target.select()} className="mt-2 h-11 w-full rounded-xl bg-white px-3 text-[14px]" />
                <div className="mt-2 flex gap-2">
                  <button onClick={copy} className="h-10 rounded-xl bg-temper px-4 text-[14.5px] font-semibold text-white">Скопіювати</button>
                  <a href={`https://t.me/share/url?url=${encodeURIComponent(link.url)}&text=${encodeURIComponent("Запрошення в CRM DIYA TORG")}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center rounded-xl bg-white px-4 text-[14.5px] font-semibold">Надіслати в Telegram</a>
                </div>
              </div>
            )}
          </Panel>
          {!!data?.invites.length && (
            <Panel title="Невикористані запрошення">
              <ul className="-my-2 divide-y divide-rule-soft">
                {data.invites.map((i) => (
                  <li key={i.code} className="flex items-center gap-3 py-2.5 text-[14px]">
                    <span className="flex-1">{i.role === "owner" ? "Власник" : "Менеджер"}<span className="block text-[12.5px] text-mist">{when(i.at)}{i.by ? ` · ${i.by}` : " · з Telegram-групи"}</span></span>
                    <button onClick={() => revoke(i.code)} className="h-9 rounded-xl px-3 font-semibold text-graphite hover:bg-paper hover:text-ink">Скасувати</button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>}
      </div>
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}

type Cust = { id: number; name: string; phone: string; tg_user: string; role: string; at: number };

/** Owners pick anyone who already registered on the site and give them a role — no invitation needed. */
function AddFromCustomers({ onAdded }: { onAdded: (msg: string) => void }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => { const t = setTimeout(() => setTerm(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const { data, reload } = useApi<{ customers: Cust[] }>(`/api/admin/customers?q=${encodeURIComponent(term)}`, 0);
  const people = (data?.customers ?? []).filter((c) => !c.role).sort((a, b) => b.at - a.at).slice(0, 8);
  const add = async (c: Cust, role: "owner" | "manager") => {
    try { await send(`/api/admin/team/${c.id}`, { role }); await reload(); onAdded(`${c.name || "Користувача"} додано в команду`); } catch { onAdded("Не вдалося додати"); }
  };
  return (
    <Panel title="Додати з зареєстрованих">
      <p className="text-[14.5px] leading-relaxed text-graphite">Людина вже зареєструвалась на сайті? Знайдіть її і призначте роль — доступ з'явиться одразу.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ім'я, телефон, email або @telegram" aria-label="Пошук користувача"
        className="mt-3 h-11 w-full rounded-xl bg-paper px-3.5 text-[15px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
      <ul className="mt-2 divide-y divide-rule-soft">
        {!data ? <li className="py-3 text-[14px] text-mist">Завантажуємо…</li> : !people.length ? <li className="py-3 text-[14px] text-graphite">{term ? "Нікого не знайдено." : "Поки немає зареєстрованих поза командою."}</li> : people.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-2 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px] font-semibold">{c.name || "Без імені"}</span>
              <span className="text-[12.5px] tabular-nums text-graphite">{[c.phone, c.tg_user && `@${c.tg_user}`].filter(Boolean).join(" · ") || "без контактів"} · {when(c.at)}</span>
            </span>
            <button onClick={() => add(c, "owner")} className="h-9 rounded-lg bg-ink px-3 text-[13.5px] font-semibold text-white">Власник</button>
            <button onClick={() => add(c, "manager")} className="h-9 rounded-lg bg-paper px-3 text-[13.5px] font-semibold hover:bg-rule-soft">Менеджер</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
