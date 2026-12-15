"use client";
// Client card, as in optbudtorg: numbers, «Дані клієнта» with an internal note, archive / anonymize / delete, the client's orders.
// Owners also give a person a role in the CRM here.
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell, Panel, Pill, Stats, Table, Toast, useStaff, btn, btnOut, btnRed, inp, th, td } from "@/components/AdminShell";
import { useApi, send, statusOf } from "@/lib/crm";
import { fmt2 } from "@/lib/docs";
import { DocButtons, short } from "@/components/OrderDocs";
import { clientStatus, newPassword } from "@/components/CrmClients";

type Cust = { id: number; name: string; phone: string; email: string; tg_user: string | null; tg: boolean; company: string; edrpou: string; address: string; note: string; role: string | null; blocked: boolean; archived: boolean; has_pass: boolean; at: number };
type Ord = { id: number; total: number; status: string; note: string; items: number; at: number };
const FIELDS: [keyof Cust, string][] = [["company", "ФОП / компанія"], ["name", "Контактна особа"], ["phone", "Телефон"], ["email", "Email"], ["edrpou", "ЄДРПОУ / ІПН"], ["address", "Адреса"]];
const money = (n: number) => `${fmt2(n).replace(/,00$/, "")} ₴`;

export default function Client({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { staff, refresh } = useStaff();
  const { data, reload } = useApi<{ customer: Cust; orders: Ord[] }>(`/api/admin/customers/${id}`);
  const [f, setF] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const c = data?.customer;
  useEffect(() => { if (c) setF(Object.fromEntries([...FIELDS.map(([k]) => [k, String(c[k] ?? "")]), ["note", c.note ?? ""]])); }, [c?.id, data]); // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (body: Record<string, unknown>, done: string, method = "PATCH") => {
    try { await send(`/api/admin/customers/${id}`, body, method); await reload(); setMsg(done); } catch { setMsg("Не вдалося"); }
  };
  const setRole = async (role: string) => {
    if (!role && !confirm("Забрати доступ до CRM?")) return;
    try { await send(`/api/admin/team/${id}`, { role }); await reload(); refresh(); setMsg(role ? "Роль збережено" : "Доступ забрано"); } catch { setMsg("Не вдалося зберегти роль"); }
  };

  const ok = (data?.orders ?? []).filter((o) => o.status !== "cancelled");
  const sum = ok.reduce((s, o) => s + Number(o.total), 0);
  const owner = staff?.role === "owner";

  return (
    <AdminShell back={{ href: "/admin/customers", label: "Клієнти" }}>
      {!c ? <div className="h-64 animate-pulse rounded-lg bg-white" /> : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-[22px] font-bold">{c.company || c.name || "Без імені"}</h1>{clientStatus(c)}
            <span className="text-[13.5px] text-[#6b7280]">логін: {c.email || c.phone || (c.tg_user ? `@${c.tg_user}` : "—")} · реєстрація {new Date(Number(c.at)).toLocaleDateString("uk-UA")}</span>
          </div>
          <Stats items={[[String(data.orders.length), "замовлень"], [money(sum), "сума замовлень"], [ok.length ? money(sum / ok.length) : "—", "середній чек"], [data.orders[0] ? new Date(data.orders[0].at).toLocaleDateString("uk-UA") : "—", "остання покупка"]]} />

          <Panel title="Дані клієнта">
            <div className="grid gap-3 md:grid-cols-2">
              {FIELDS.map(([k, t]) => <label key={k} className="block"><span className="text-[12.5px] text-[#6b7280]">{t}</span><input value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={`${inp} mt-1 w-full`} /></label>)}
              <label className="block md:col-span-2"><span className="text-[12.5px] text-[#6b7280]">Внутрішня нотатка (клієнт не бачить)</span><textarea value={f.note ?? ""} onChange={(e) => setF({ ...f, note: e.target.value })} rows={2} className={`${inp} mt-1 h-auto w-full py-2`} /></label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => act(f, "Збережено")} className={btn}>Зберегти</button>
              <button onClick={() => act({ blocked: !c.blocked }, c.blocked ? "Розблоковано" : "Заблоковано")} className={c.blocked ? btnOut + " h-10" : btnRed + " h-10"}>{c.blocked ? "Розблокувати" : "Заблокувати"}</button>
              <button onClick={() => newPassword(c.id, c.company || c.name)} className={btnOut + " h-10"}>Новий пароль</button>
              {c.tg_user && <a href={`https://t.me/${c.tg_user}`} target="_blank" rel="noreferrer" className={btnOut + " h-10"}>Написати в Telegram</a>}
            </div>
          </Panel>

          {owner && staff.id !== c.id && (
            <Panel title="Доступ до CRM">
              <p className="text-[13.5px] text-[#6b7280]">{c.role ? `Зараз: ${c.role === "owner" ? "власник" : "менеджер"}.` : "Звичайний клієнт, без доступу до CRM."}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {c.role !== "manager" && <button onClick={() => setRole("manager")} className={btnOut + " h-10"}>Зробити менеджером</button>}
                {c.role !== "owner" && <button onClick={() => setRole("owner")} className={btnOut + " h-10"}>Зробити власником</button>}
                {c.role && <button onClick={() => setRole("")} className={btnOut + " h-10"}>Забрати доступ</button>}
              </div>
            </Panel>
          )}

          {owner && (
            <Panel title="Видалення">
              <p className="text-[13.5px] text-[#6b7280]">Історія замовлень і продажів зберігається при архіві й анонімізації.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button onClick={() => act({ archived: !c.archived }, c.archived ? "Повернуто з архіву" : "Перенесено в архів")} className={btnOut + " h-10"}>{c.archived ? "Повернути з архіву" : "Перенести в архів"}</button>
                <button onClick={() => confirm("Стерти ім'я, телефон, email і реквізити клієнта? Це не можна скасувати.") && act({ anonymize: true }, "Дані стерто")} className={btnOut + " h-10"}>Анонімізувати (стерти дані)</button>
                <button onClick={async () => { if (!confirm("Видалити клієнта остаточно? Його замовлення залишаться без прив'язки.")) return; try { await send(`/api/admin/customers/${id}`, {}, "DELETE"); router.push("/admin/customers"); } catch { setMsg("Не вдалося видалити"); } }} className={btnRed + " h-10"}>Видалити остаточно</button>
              </div>
            </Panel>
          )}

          <Panel title="Замовлення клієнта">
            {!data.orders.length ? <p className="text-[13.5px] text-[#6b7280]">Замовлень ще не було.</p> : (
              <Table head={<><th className={th}>№</th><th className={th}>Дата</th><th className={th}>Статус</th><th className={`${th} text-right`}>Позицій</th><th className={`${th} text-right`}>Сума</th><th className={th}>Коментар</th><th className={th} /></>}>
                {data.orders.map((o) => (
                  <tr key={o.id}>
                    <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-bold hover:text-[#2563eb]">{o.id}</Link></td>
                    <td className={`${td} tabular-nums`}>{short(Number(o.at))}</td>
                    <td className={td}><Pill tone={statusOf(o.status).tone}>{statusOf(o.status).t}</Pill></td>
                    <td className={`${td} text-right`}>{o.items}</td>
                    <td className={`${td} text-right font-bold tabular-nums`}>{money(Number(o.total))}</td>
                    <td className={`${td} text-[13.5px]`}>{o.note}</td>
                    <td className={td}><DocButtons id={o.id} /></td>
                  </tr>
                ))}
              </Table>
            )}
          </Panel>
        </div>
      )}
      <Toast msg={msg} onDone={() => setMsg("")} />
    </AdminShell>
  );
}
