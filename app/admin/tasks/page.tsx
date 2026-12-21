"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell, Panel, Tabs, Empty, useStaff } from "@/components/AdminShell";
import { TaskRow, NewTask, type Task } from "@/components/TaskParts";
import { useApi } from "@/lib/crm";

type Res = { tasks: Task[]; counts: Record<string, number> };

function Tasks() {
  const sp = useSearchParams();
  const router = useRouter();
  const { refresh } = useStaff();
  const view = sp.get("view") ?? "mine";
  const done = sp.get("done") === "1";
  const [adding, setAdding] = useState(sp.get("new") === "1");
  const { data, reload } = useApi<Res>(`/api/admin/tasks?view=${view}&done=${done ? 1 : 0}`);
  const go = (v: string, d = done) => router.replace(`/admin/tasks?view=${v}${d ? "&done=1" : ""}`); // a new tab starts from page 1
  const changed = async () => { await reload(); refresh(); };
  // 10 tasks per page; the page lives in the address, so «back» from a task returns to the same page
  const PER = 10;
  const pages = Math.max(1, Math.ceil((data?.tasks.length ?? 0) / PER));
  const page = Math.min(pages, Math.max(1, Number(sp.get("p")) || 1));
  const toPage = (n: number) => { const q = new URLSearchParams(sp.toString()); if (n > 1) q.set("p", String(n)); else q.delete("p"); router.replace(`/admin/tasks?${q}`); window.scrollTo({ top: 0 }); };

  return (
    <AdminShell title="Задачі" sub="Ставте задачі собі й одне одному. Кружечок зліва — позначити виконаною."
      actions={!adding && <button onClick={() => setAdding(true)} className="h-10 rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white hover:bg-[#1d4ed8]">+ Нова задача</button>}>
      {adding && (
        <Panel title="Нова задача" className="mb-4 max-w-[720px]">
          <NewTask onDone={async () => { setAdding(false); await changed(); }} onCancel={() => setAdding(false)} />
        </Panel>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={view} onChange={(v) => go(v)} items={[
          { k: "mine", t: "Мої", n: data?.counts.mine },
          { k: "created", t: "Я поставив", n: data?.counts.created },
          { k: "all", t: "Усі", n: data?.counts.all },
        ]} />
        <Tabs value={done ? "done" : "open"} onChange={(v) => go(view, v === "done")} items={[{ k: "open", t: "Відкриті" }, { k: "done", t: "Виконані" }]} />
      </div>
      <div className="mt-4 max-w-[880px]">
        {!data ? <div className="h-48 animate-pulse rounded-[20px] bg-rule-soft" /> : !data.tasks.length ? (
          <Empty>{done ? "Виконаних задач тут ще немає." : view === "mine" ? "У вас немає відкритих задач. Можна видихнути — або поставити нову." : "Відкритих задач немає."}</Empty>
        ) : (
          <Panel>
            <ul className="-my-3 divide-y divide-rule-soft">
              {data.tasks.slice((page - 1) * PER, page * PER).map((t) => <TaskRow key={t.id} t={t} onChange={changed} showWho={view !== "mine"} />)}
            </ul>
            {pages > 1 && (
              <nav aria-label="Сторінки задач" className="mt-5 flex items-center justify-between border-t border-rule-soft pt-4 text-[14px]">
                <button disabled={page <= 1} onClick={() => toPage(page - 1)} className="h-9 rounded-lg px-3 font-semibold text-[#2563eb] hover:bg-[#eef2ff] disabled:text-mist disabled:hover:bg-transparent">← Попередні</button>
                <span className="text-graphite">{(page - 1) * PER + 1}–{Math.min(page * PER, data.tasks.length)} з {data.tasks.length}</span>
                <button disabled={page >= pages} onClick={() => toPage(page + 1)} className="h-9 rounded-lg px-3 font-semibold text-[#2563eb] hover:bg-[#eef2ff] disabled:text-mist disabled:hover:bg-transparent">Наступні →</button>
              </nav>
            )}
          </Panel>
        )}
      </div>
    </AdminShell>
  );
}

export default function Page() {
  return <Suspense><Tasks /></Suspense>;
}
