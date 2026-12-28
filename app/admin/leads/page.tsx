"use client";
import Link from "next/link";
import { Suspense, useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell, Tabs, Pill, Empty, Toast, useStaff, btn, btnOut, inp } from "@/components/AdminShell";
import { useApi, when, leadOf, LEAD_STATUS, telHref, send } from "@/lib/crm";

type Msg = { by: "client" | "manager"; who?: string; text: string; at: number };
type Lead = { id: number; name: string; phone: string; topic: string; status: string; note: string; at: number; handler: string | null; tg_username: string | null; customer_id: number | null; source: string; thread: Msg[]; can_reply: boolean };
type Res = { leads: Lead[]; counts: Record<string, number> };

const SOURCE: Record<string, [string, string]> = {
  site: ["Сайт", "bg-[#eef2ff] text-[#3730a3]"],
  tg: ["Telegram", "bg-[#e0f2fe] text-[#0369a1]"],
  tg_ask: ["Telegram · товар", "bg-[#e0f2fe] text-[#0369a1]"],
  cart: ["Кинутий кошик", "bg-[#fef3c7] text-[#92400e]"],
};
const productUrl = (t: string) => t.match(/https?:\/\/\S+\/p\/\w+\/\d+/)?.[0];
const code = (t: string) => t.match(/артикул\s*(\d+)/i)?.[1];

function Leads() {
  const sp = useSearchParams();
  const router = useRouter();
  const tab = sp.get("tab") ?? "new";
  const { data, reload } = useApi<Res>(`/api/admin/leads?tab=${tab === "all" ? "" : tab}`, 10000);
  const { refresh } = useStaff();
  const [msg, setMsg] = useState("");
  const [src, setSrc] = useState("");
  const [find, setFind] = useState("");
  const f = find.trim().toLowerCase();
  const shown = (data?.leads ?? []).filter((l) => (!src || (src === "tg" ? l.source.startsWith("tg") : l.source === src)) &&
    (!f || `${l.name} ${l.phone} ${l.topic} ${l.note} ${l.tg_username ?? ""}`.toLowerCase().includes(f)));
  const bySrc = (k: string) => (data?.leads ?? []).filter((l) => (k === "tg" ? l.source.startsWith("tg") : l.source === k)).length;
  const clear = useCallback(() => setMsg(""), []);
  const act = async (fn: () => Promise<unknown>, done: string) => {
    try { await fn(); await reload(); refresh(); setMsg(done); } catch { setMsg("Не вдалося зберегти"); }
  };

  return (
    <AdminShell title="Звернення" sub="Питання з Telegram, «Передзвоніть мені», підбір генератора і кинуті кошики. На питання з Telegram можна відповісти прямо тут — відповідь прийде клієнту в бот.">
      <Tabs value={tab} onChange={(t) => router.replace(`/admin/leads?tab=${t}`)}
        items={[...LEAD_STATUS.filter((s) => s.k !== "hidden").map((s) => ({ k: s.k, t: s.k === "new" ? "Нові" : s.k === "work" ? "В роботі" : "Оброблені", n: data?.counts[s.k] ?? 0 })), { k: "all", t: "Усі", n: data?.counts.all ?? 0 }, { k: "hidden", t: "Сховані", n: data?.counts.hidden ?? 0 }]} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {[["", "Усі джерела", data?.leads.length ?? 0], ["tg", "Telegram", bySrc("tg")], ["site", "Сайт", bySrc("site")], ["cart", "Кинуті кошики", bySrc("cart")]].map(([k, t, n]) => (
          <button key={k} onClick={() => setSrc(String(k))} aria-pressed={src === k}
            className={`h-8 rounded-full px-3 text-[13px] font-semibold ${src === k ? "bg-[#111827] text-white" : "bg-white text-[#374151] shadow-[0_0_0_1px_#dde3ea] hover:bg-[#f5f7fa]"}`}>{t} <span className="opacity-60">{n}</span></button>
        ))}
        <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Пошук: ім'я, телефон, товар" aria-label="Пошук у зверненнях" className={`${inp} ml-auto h-8 w-full sm:w-64`} />
      </div>
      <div className="mt-4">
        {!data ? <div className="h-48 animate-pulse rounded-lg bg-[#eef1f5]" /> : !shown.length && (src || f) ? <Empty>Нічого не знайдено. Змініть фільтр або пошук.</Empty> : !data.leads.length ? (
          <Empty>{tab === "new" ? "Нових звернень немає. Коли покупець напише в бот або залишить номер на сайті, звернення з'явиться тут." : "Тут поки порожньо."}</Empty>
        ) : (
          <ul className="grid gap-3 xl:grid-cols-2">
            {shown.map((l) => <LeadCard key={l.id} l={l} act={act} />)}
          </ul>
        )}
      </div>
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}

function LeadCard({ l, act }: { l: Lead; act: (fn: () => Promise<unknown>, done: string) => Promise<void> }) {
  const [note, setNote] = useState(l.note);
  const [reply, setReply] = useState("");
  const st = leadOf(l.status);
  const src = SOURCE[l.source] ?? SOURCE.site;
  const url = productUrl(l.topic);
  const c = code(l.topic);
  const topic = l.topic.replace(/\s*·\s*https?:\/\/\S+/, "");
  const patch = (body: object, done: string) => act(() => send(`/api/admin/leads/${l.id}`, body), done);
  const router = useRouter();
  const toOrder = async () => {
    if (!confirm(`Створити замовлення для «${l.name || l.phone}» з цього звернення?`)) return;
    const r = await fetch(`/api/admin/leads/${l.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "order" }) }).then((x) => x.json()).catch(() => null);
    if (r?.order) router.push(`/admin/orders/${r.order}`); else await act(() => Promise.reject(), "");
  };
  const remove = () => { if (confirm("Видалити звернення назавжди? Повернути не вийде.")) act(() => send(`/api/admin/leads/${l.id}`, {}, "DELETE"), "Звернення видалено"); };

  return (
    <li className={`rounded-lg border bg-white p-4 ${l.status === "new" ? "border-[#f59e0b] shadow-[0_0_0_1px_#f59e0b]" : "border-[#dde3ea]"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><Pill tone={src[1]}>{src[0]}</Pill><span className="text-[12.5px] text-[#6b7280]">{when(l.at)}{l.handler ? ` · ${l.handler}` : ""}</span></div>
          <p className="mt-1.5 text-[15px] font-semibold leading-snug">{topic || "Передзвоніть мені"}</p>
        </div>
        <Pill tone={st.tone}>{st.t}</Pill>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[14.5px] font-medium">{l.name || "Без імені"}</span>
        {l.phone && <a href={telHref(l.phone)} className={btnOut}>📞 {l.phone}</a>}
        {l.tg_username && <a href={`https://t.me/${l.tg_username}`} target="_blank" rel="noreferrer" className={btnOut}>@{l.tg_username}</a>}
        {url && <a href={url} target="_blank" rel="noreferrer" className="text-[13.5px] font-semibold text-[#2563eb] hover:underline">Товар</a>}
        {c && <Link href={`/catalog?q=${c}`} target="_blank" className="text-[13.5px] font-semibold text-[#2563eb] hover:underline">Товар</Link>}
        {l.customer_id && <Link href={`/admin/customers/${l.customer_id}`} className="text-[13.5px] font-semibold text-[#2563eb] hover:underline">Картка клієнта</Link>}
      </div>

      {l.thread?.length > 0 && (
        <div className="mt-3 grid max-h-[320px] gap-2 overflow-y-auto rounded-lg bg-[#f5f7fa] p-3">
          {l.thread.map((m, i) => (
            <div key={i} className={`max-w-[85%] rounded-xl px-3 py-2 text-[14px] leading-snug ${m.by === "manager" ? "ml-auto bg-[#2563eb] text-white" : "bg-white shadow-[0_0_0_1px_#e5e9ef]"}`}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              <p className={`mt-1 text-[11.5px] ${m.by === "manager" ? "text-white/75" : "text-[#6b7280]"}`}>{m.by === "manager" ? m.who || "Менеджер" : "Клієнт"} · {when(m.at)}</p>
            </div>
          ))}
        </div>
      )}
      {l.can_reply && !l.thread?.length && <p className="mt-3 rounded-lg bg-[#f5f7fa] p-3 text-[13.5px] text-[#6b7280]">Клієнт відкрив чат, але ще нічого не написав. Можна написати йому першим.</p>}

      {l.can_reply && (
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!reply.trim()) return; act(() => send(`/api/admin/leads/${l.id}/reply`, { text: reply }, "POST"), "Відповідь надіслано клієнту в Telegram").then(() => setReply("")); }}>
          <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={2} placeholder="Відповідь клієнту в Telegram" aria-label="Відповідь клієнту"
            className={`${inp} h-auto min-w-0 flex-1 resize-y py-2`} />
          <button disabled={!reply.trim()} className={`${btn} self-end`}>Надіслати</button>
        </form>
      )}

      <div className="mt-3 flex gap-2">
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Нотатка для команди: що домовились" aria-label="Нотатка" className={`${inp} min-w-0 flex-1`} />
        {note !== l.note && <button onClick={() => patch({ note }, "Нотатку збережено")} className={btnOut}>Зберегти</button>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {l.status === "new" && <button onClick={() => patch({ status: "work" }, "Взято в роботу")} className={btnOut}>Взяти в роботу</button>}
        {l.status !== "done" && <button onClick={() => patch({ status: "done", note }, "Позначено обробленим")} className="inline-flex h-9 items-center rounded-lg bg-[#16a34a] px-3 text-[13.5px] font-semibold text-white hover:bg-[#15803d]">Оброблено</button>}
        {l.status === "done" && <button onClick={() => patch({ status: "work" }, "Повернуто в роботу")} className={btnOut}>Повернути в роботу</button>}
        <button onClick={toOrder} className={btnOut}>→ В замовлення</button>
        <span className="ml-auto flex gap-2">
          {l.status !== "hidden"
            ? <button onClick={() => patch({ status: "hidden" }, "Звернення сховано")} className={btnOut} title="Прибрати зі списків, без видалення">Сховати</button>
            : <button onClick={() => patch({ status: "new" }, "Звернення повернуто в нові")} className={btnOut}>Показати знову</button>}
          <button onClick={remove} className="inline-flex h-9 items-center rounded-lg px-3 text-[13.5px] font-semibold text-[#dc2626] shadow-[0_0_0_1px_#fecaca] hover:bg-[#fef2f2]">Видалити</button>
        </span>
      </div>
    </li>
  );
}

export default function Page() {
  return <Suspense><Leads /></Suspense>;
}
