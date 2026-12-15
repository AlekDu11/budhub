"use client";
import { Pill } from "@/components/AdminShell";
import { send } from "@/lib/crm";

export const clientStatus = (c: { blocked: boolean; archived: boolean; role?: string | null }) =>
  c.archived ? <Pill tone="bg-[#e5e7eb] text-[#374151]">архів</Pill> : c.blocked ? <Pill tone="bg-[#fde8e8] text-[#c81e1e]">заблокований</Pill>
    : <span className="flex flex-wrap gap-1"><Pill tone="bg-[#dcfce7] text-[#15803d]">активний</Pill>{c.role && <Pill tone="bg-[#dbeafe] text-[#1d4ed8]">{c.role === "owner" ? "власник" : "менеджер"}</Pill>}</span>;

/** «Новий пароль»: makes one and shows it once, to pass on to the client. */
export async function newPassword(id: number, name: string) {
  if (!confirm(`Створити новий пароль для «${name}»? Старий перестане діяти.`)) return;
  const r = await send(`/api/admin/customers/${id}`, { password: true }).catch(() => null) as { password?: string } | null;
  if (r?.password) window.prompt("Новий пароль (скопіюйте і передайте клієнту — більше він не показується):", r.password);
  else alert("Не вдалося створити пароль");
}

