"use client";
// Імпорт, as in optbudtorg: is the price list fresh, «Оновити зараз», the history of price updates.
import { useState } from "react";
import { AdminShell, Panel, Stats, Table, Toast, useStaff, btn, th, td } from "@/components/AdminShell";
import { useApi } from "@/lib/crm";
import { short } from "@/components/OrderDocs";

type Run = { id: number; at: number; trigger: string; ok: boolean; result: string; items: number | null; ms: number };

export default function Import() {
  const { staff } = useStaff();
  const { data, reload } = useApi<{ runs: Run[]; at: string | null }>("/api/admin/import", 60000);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const last = data?.runs.find((r) => r.ok);
  const fresh = data?.at ? Date.now() - Date.parse(data.at) < 30 * 3600e3 : false;
  const now = async () => {
    setBusy(true); setMsg("Оновлюю ціни — це займає до хвилини…");
    const r = await fetch("/api/cron/prices?force=1").then((x) => x.json()).catch(() => null);
    setMsg(r?.ok ? `Готово: ${r.items} товарів, ціна змінилась у ${r.price}` : `Не вдалося: ${r?.error ?? "немає зв'язку"}`);
    await reload(); setBusy(false);
  };
  return (
    <AdminShell>
      <Panel>
        <h2 className="flex items-center gap-2 text-[16px] font-bold"><span className={`h-3 w-3 rounded-full ${fresh ? "bg-[#16a34a]" : "bg-[#dc2626]"}`} />{fresh ? "Прайс актуальний" : "Прайс давно не оновлювався"}</h2>
        <div className="mt-3"><Stats items={[[data?.at ? short(Date.parse(data.at)) : "—", "остання успішна загрузка"], [last?.items ? String(last.items) : "—", "товарів у каталозі"], ["щодня 9:20", "автоматичне оновлення (за Києвом)"], ["optbudtorg.org", "джерело цін і залишків"]]} /></div>
        {staff?.role === "owner" && <button onClick={now} disabled={busy} className={`${btn} mt-3`}>{busy ? "Оновлюю…" : "Оновити зараз"}</button>}
        <p className="mt-2 text-[13px] text-[#6b7280]">Ціни й залишки щоранку забираються з optbudtorg і одразу з'являються на сайті та в Google Покупках. Змінені сторінки товарів оновлюються самі.</p>
      </Panel>
      <Panel title="Історія загрузок" className="mt-3">
        {!data?.runs.length ? <p className="text-[13.5px] text-[#6b7280]">Історія почне записуватись з наступного оновлення.</p> : (
          <Table head={<><th className={th}>Початок</th><th className={th}>Запуск</th><th className={th}>Результат</th><th className={`${th} text-right`}>Тривалість</th></>}>
            {data.runs.map((r) => (
              <tr key={r.id}><td className={`${td} whitespace-nowrap tabular-nums`}>{short(Number(r.at))}</td><td className={td}>{r.trigger}</td>
                <td className={`${td} ${r.ok ? "" : "text-[#c81e1e]"}`}>{r.result}</td><td className={`${td} text-right tabular-nums`}>{Math.round(r.ms / 1000)} с</td></tr>
            ))}
          </Table>
        )}
      </Panel>
      <Toast msg={msg} onDone={() => setMsg("")} />
    </AdminShell>
  );
}
