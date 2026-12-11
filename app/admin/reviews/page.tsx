"use client";
import { useCallback, useState } from "react";
import { AdminShell, Pill, Empty, Toast } from "@/components/AdminShell";
import { useApi, when, send } from "@/lib/crm";

type R = { id: number; code: number; section: string; product: string; name: string; rating: number; text: string; hidden: boolean; verified: boolean; at: number };

export default function Reviews() {
  const { data, reload } = useApi<{ reviews: R[] }>("/api/admin/reviews", 60000);
  const [msg, setMsg] = useState("");
  const clear = useCallback(() => setMsg(""), []);
  const toggle = async (r: R) => {
    try { await send(`/api/admin/reviews/${r.id}`, { hidden: !r.hidden }); await reload(); setMsg(r.hidden ? "Відгук знову видно на сайті" : "Відгук приховано з сайту"); } catch { setMsg("Не вдалося зберегти"); }
  };
  return (
    <AdminShell title="Відгуки" sub="Відгуки покупців з карток товарів. Образливий чи спам-відгук можна приховати — на сайті його не буде видно.">
      {!data ? <div className="h-48 animate-pulse rounded-[20px] bg-rule-soft" /> : !data.reviews.length ? (
        <Empty>Відгуків ще немає. Їх можуть залишати покупці, які увійшли на сайт.</Empty>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {data.reviews.map((r) => (
            <li key={r.id} className={`rounded-[20px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] ${r.hidden ? "opacity-60" : ""}`}>
              <a href={`/catalog?q=${r.code}`} target="_blank" rel="noreferrer" className="line-clamp-2 text-[14px] font-medium text-temper hover:underline">{r.product}</a>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-[17px] tracking-[2px] text-straw" aria-label={`${r.rating} з 5`}>{"★".repeat(r.rating)}<span className="text-rule">{"★".repeat(5 - r.rating)}</span></span>
                <span className="text-[14.5px] font-semibold">{r.name}</span>
                {r.verified && <Pill tone="bg-leaf-soft text-leaf">Купив у нас</Pill>}
                {r.hidden && <Pill tone="bg-rule-soft text-graphite">Приховано</Pill>}
              </div>
              {r.text && <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed">{r.text}</p>}
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-[12.5px] text-mist">{when(r.at)}</span>
                <button onClick={() => toggle(r)} className="h-9 rounded-xl bg-paper px-3.5 text-[14px] font-semibold hover:bg-rule-soft">{r.hidden ? "Показати на сайті" : "Приховати"}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Toast msg={msg} onDone={clear} />
    </AdminShell>
  );
}
