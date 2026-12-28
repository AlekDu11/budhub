"use client";
// Імпорт, as in optbudtorg: is the price list fresh, «Оновити зараз», the history of price updates.
import { useState } from "react";
import { AdminShell, Panel, Stats, Table, Toast, useStaff, btn, inp, th, td } from "@/components/AdminShell";
import { techCats } from "@/lib/tech";
import { useApi, send } from "@/lib/crm";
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
      <Markup owner={staff?.role === "owner"} say={setMsg} />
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

type Rule = { d: string; sub?: string; base: "opt" | "rrc"; pct: number };
const catName = (d: string) => techCats.find((c) => c.id === d)?.name ?? d;

/** Націнка: per section or subcategory, site price = OPT or RRC + %. Saving re-runs the import, so prices change at once. */
function Markup({ owner, say }: { owner: boolean; say: (m: string) => void }) {
  const { data, reload } = useApi<{ rules: Rule[] }>("/api/admin/markup", 0);
  const [d, setD] = useState(techCats[0].id as string);
  const [sub, setSub] = useState("");
  const [base, setBase] = useState<"opt" | "rrc">("opt");
  const [pct, setPct] = useState("10");
  const [busy, setBusy] = useState(false);
  const subs = techCats.find((c) => c.id === d)?.subs ?? [];
  const rules = data?.rules ?? [];
  const apply = async (next: Rule[], done: string) => {
    setBusy(true); say("Зберігаю націнку й оновлюю ціни — до хвилини…");
    try {
      await send("/api/admin/markup", { rules: next }, "PUT"); await reload();
      const r = await fetch("/api/cron/prices?force=1").then((x) => x.json()).catch(() => null);
      say(r?.ok ? `${done}. Ціни оновлено: змінилось у ${r.price} товарів` : `${done}. Ціни оновляться під час наступної загрузки`);
    } catch { say("Не вдалося зберегти націнку"); }
    setBusy(false);
  };
  const add = () => {
    const v = Number(pct.replace(",", "."));
    if (!Number.isFinite(v) || v <= -50 || v > 300) { say("Вкажіть націнку від −49 до 300 %"); return; }
    const r: Rule = { d, ...(sub ? { sub } : {}), base, pct: v };
    apply([...rules.filter((x) => !(x.d === r.d && (x.sub ?? "") === (r.sub ?? ""))), r], "Націнку збережено");
  };
  return (
    <Panel title="Націнка" className="mt-3">
      <p className="text-[13.5px] text-[#6b7280]">Ціна на сайті = ціна постачальника (ОПТ або РРЦ) + ваш відсоток. Правило на підкатегорію важливіше за правило на весь розділ. Без правила ціна дорівнює ОПТ без націнки.</p>
      {rules.length > 0 && (
        <div className="mt-3">
          <Table head={<><th className={th}>Розділ</th><th className={th}>Підкатегорія</th><th className={th}>Від ціни</th><th className={`${th} text-right`}>Націнка</th><th className={th} /></>}>
            {rules.map((r) => (
              <tr key={`${r.d}|${r.sub ?? ""}`}>
                <td className={td}>{catName(r.d)}</td><td className={td}>{r.sub || "усі"}</td><td className={td}>{r.base === "opt" ? "ОПТ" : "РРЦ"}</td>
                <td className={`${td} text-right font-bold tabular-nums`}>{r.pct > 0 ? "+" : ""}{r.pct} %</td>
                <td className={td}>{owner && <button disabled={busy} onClick={() => apply(rules.filter((x) => x !== r), "Правило прибрано")} className="text-[13px] font-semibold text-[#dc2626] hover:underline">Прибрати</button>}</td>
              </tr>
            ))}
          </Table>
        </div>
      )}
      {owner ? (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-[12.5px] text-[#6b7280]">Розділ
            <select value={d} onChange={(e) => { setD(e.target.value); setSub(""); }} className={inp}>{techCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="grid gap-1 text-[12.5px] text-[#6b7280]">Підкатегорія
            <select value={sub} onChange={(e) => setSub(e.target.value)} className={`${inp} max-w-[260px]`}><option value="">Увесь розділ</option>{subs.map((s) => <option key={s.n} value={s.n}>{s.n}</option>)}</select></label>
          <label className="grid gap-1 text-[12.5px] text-[#6b7280]">Від ціни
            <select value={base} onChange={(e) => setBase(e.target.value as "opt" | "rrc")} className={inp}><option value="opt">ОПТ</option><option value="rrc">РРЦ</option></select></label>
          <label className="grid gap-1 text-[12.5px] text-[#6b7280]">Націнка, %
            <input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" className={`${inp} w-24 tabular-nums`} /></label>
          <button onClick={add} disabled={busy} className={btn}>{busy ? "Оновлюю…" : "Застосувати"}</button>
        </div>
      ) : <p className="mt-3 text-[13px] text-[#6b7280]">Змінювати націнку може власник.</p>}
    </Panel>
  );
}
