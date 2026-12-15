"use client";
// CRM order parts in the optbudtorg style: the goods table (quantity, price, discount, «Замінити», ✕),
// buyer's details for the papers, and the Excel · Рахунок · Видаткова buttons. The stamp goes on the PDFs by itself.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Panel, btn, btnOut, inp, th, td } from "@/components/AdminShell";
import { send } from "@/lib/crm";
import { itemHref } from "@/lib/seo";
import { docRows, fmt2, linesTotal, unitWithDisc, emptyBuyer, type Buyer } from "@/lib/docs";

export type ELine = { c: string; name: string; price: number; qty: number; disc?: number; img?: string };
const cell = "h-9 w-full rounded-md border border-[#d5dbe3] bg-white px-2 text-right text-[14px] tabular-nums outline-none focus:border-[#2563eb]";

export const short = (at: number | string) => new Date(Number(at)).toLocaleString("uk-UA", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" });

/** Excel · Рахунок · Видаткова buttons for one order. */
export function DocButtons({ id, big = false }: { id: number; big?: boolean }) {
  const cls = big ? btnOut : "inline-flex h-8 items-center rounded-md border border-[#d5dbe3] bg-white px-2.5 text-[13px] font-medium text-[#2563eb] underline-offset-2 hover:border-[#2563eb] hover:underline";
  return (
    <span className="flex flex-wrap justify-end gap-1.5">
      <a href={`/api/admin/orders/${id}/xlsx`} className={big ? btn : cls}>Excel</a>
      <a href={`/api/admin/orders/${id}/doc?kind=invoice`} target="_blank" rel="noreferrer" className={cls}>Рахунок</a>
      <a href={`/api/admin/orders/${id}/doc?kind=waybill`} target="_blank" rel="noreferrer" className={cls}>Видаткова</a>
    </span>
  );
}

type Hit = [number, string, string, string, number];
let catalog: Promise<Hit[]> | null = null;
const findCode = async (code: number) => (await (catalog ??= fetch("/data/search.json").then((r) => r.json()).catch(() => { catalog = null; return []; })) as Hit[]).find((x) => x[0] === code);

export function GoodsEditor({ id, lines, onSaved, say }: { id: number; lines: ELine[]; onSaved: () => Promise<void>; say: (m: string) => void }) {
  const [ls, setLs] = useState<ELine[]>(lines);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const key = JSON.stringify(lines);
  useEffect(() => setLs(lines), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = JSON.stringify(ls) !== key;
  const set = (i: number, k: "qty" | "price" | "disc", v: string) => setLs((x) => x.map((l, j) => (j === i ? { ...l, [k]: v === "" ? 0 : Number(v.replace(",", ".")) } : l)));
  const lineOf = (h: Hit, qty: number): ELine => ({ c: `${h[1]}:${h[0]}`, name: h[2], price: h[4], qty });

  const add = async () => {
    const c = Number(code.replace(/\D/g, ""));
    if (!c) return;
    const h = await findCode(c);
    if (!h) { say(`Товар з кодом ${c} не знайдено`); return; }
    const k = `${h[1]}:${h[0]}`;
    setLs((x) => (x.some((l) => l.c === k) ? x.map((l) => (l.c === k ? { ...l, qty: l.qty + 1 } : l)) : [...x, lineOf(h, 1)]));
    setCode("");
  };
  const replace = async (i: number) => {
    const v = window.prompt("Код товару на заміну");
    const c = Number((v ?? "").replace(/\D/g, ""));
    if (!c) return;
    const h = await findCode(c);
    if (!h) { say(`Товар з кодом ${c} не знайдено`); return; }
    setLs((x) => x.map((l, j) => (j === i ? { ...lineOf(h, l.qty), disc: l.disc } : l)));
  };
  const save = async () => {
    if (ls.some((l) => !(l.qty > 0))) { say("Кількість має бути більше нуля"); return; }
    setBusy(true);
    try { await send(`/api/admin/orders/${id}`, { lines: ls }); await onSaved(); say("Замовлення збережено"); }
    catch { say("Не вдалося зберегти. Перевірте поля."); }
    setBusy(false);
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-[#dde3ea] bg-white">
        <table className="w-full min-w-[900px] border-collapse text-[14px]">
          <thead><tr>
            <th className={`${th} w-8`}>№</th><th className={`${th} w-20`}>Код</th><th className={th}>Найменування</th>
            <th className={`${th} w-24 text-right`}>К-сть</th><th className={`${th} w-28 text-right`}>Ціна</th><th className={`${th} w-24 text-right`}>Знижка</th>
            <th className={`${th} w-28 text-right`}>Ціна зі знижкою</th><th className={`${th} w-28 text-right`}>Сума</th><th className={`${th} w-36`} />
          </tr></thead>
          <tbody>
            {ls.map((l, i) => {
              const [d, c] = l.c.split(":");
              return (
                <tr key={`${l.c}-${i}`}>
                  <td className={td}>{i + 1}</td>
                  <td className={`${td} text-[#6b7280] tabular-nums`}>{c}</td>
                  <td className={td}><Link href={itemHref(d, { c: Number(c), n: l.name })} target="_blank" className="hover:text-[#2563eb]">{l.name}</Link></td>
                  <td className={td}><input aria-label="Кількість" inputMode="numeric" value={l.qty || ""} onChange={(e) => set(i, "qty", e.target.value)} className={cell} /></td>
                  <td className={td}><input aria-label="Ціна" inputMode="decimal" value={l.price} onChange={(e) => set(i, "price", e.target.value)} className={cell} /></td>
                  <td className={td}><span className="flex items-center gap-1"><input aria-label="Знижка, %" inputMode="decimal" value={l.disc || ""} placeholder="0" onChange={(e) => set(i, "disc", e.target.value)} className={cell} />%</span></td>
                  <td className={`${td} text-right tabular-nums`}>{fmt2(unitWithDisc(l))}</td>
                  <td className={`${td} text-right font-bold tabular-nums`}>{fmt2(unitWithDisc(l) * (l.qty || 0))}</td>
                  <td className={td}><span className="flex justify-end gap-1.5">
                    <button onClick={() => replace(i)} className="h-8 rounded-md border border-[#d5dbe3] px-2.5 text-[13px] text-[#2563eb] hover:border-[#2563eb]">Замінити</button>
                    <button onClick={() => setLs((x) => x.filter((_, j) => j !== i))} disabled={ls.length < 2} aria-label={`Прибрати ${l.name}`} className="h-8 w-8 rounded-md border border-[#d5dbe3] text-[#2563eb] hover:border-[#2563eb] disabled:opacity-30">✕</button>
                  </span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" placeholder="Код товару" aria-label="Додати товар за кодом" className={`${inp} w-36`} />
          <button className={btnOut + " h-10"}>Додати товар</button>
        </form>
        <span className="ml-auto text-[16px] font-bold tabular-nums">Разом: {fmt2(linesTotal(ls))} ₴</span>
        {dirty && <>
          <button onClick={() => setLs(lines)} className={btnOut + " h-10"}>Скасувати</button>
          <button onClick={save} disabled={busy} className={btn}>Зберегти зміни</button>
        </>}
      </div>
    </div>
  );
}

type DocInfo = { inv_no: number | null; wb_no: number | null; buyer?: Buyer; lines: ELine[] };

/** Buyer's details for the invoice and the delivery note, and the documents' numbers. */
export function DocsPanel({ id, o, onSaved, say }: { id: number; o: DocInfo; onSaved: () => Promise<void>; say: (m: string) => void }) {
  const [b, setB] = useState<Buyer>(o.buyer ?? emptyBuyer);
  const key = JSON.stringify(o.buyer ?? emptyBuyer);
  useEffect(() => setB(o.buyer ?? emptyBuyer), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = JSON.stringify(b) !== key;
  const sums = docRows(o.lines);

  const saveBuyer = async () => {
    try { await send(`/api/admin/orders/${id}`, { buyer: b }); await onSaved(); say("Реквізити збережено"); }
    catch { say("Не вдалося зберегти реквізити"); }
  };
  const renumber = async (kind: "invoice" | "waybill") => {
    const cur = kind === "invoice" ? o.inv_no : o.wb_no;
    const v = window.prompt(`Номер ${kind === "invoice" ? "рахунку" : "видаткової"} (0 — прибрати номер)`, String(cur ?? ""));
    if (v === null) return;
    try { await send(`/api/admin/orders/${id}`, { [kind === "invoice" ? "inv_no" : "wb_no"]: Number(v) || 0 }); await onSaved(); say("Номер змінено"); }
    catch { say("Не вдалося змінити номер"); }
  };
  const field = (k: keyof Buyer, label: string, ph = "") => (
    <label className="block"><span className="text-[12.5px] text-[#6b7280]">{label}</span>
      <input value={b[k]} onChange={(e) => setB({ ...b, [k]: e.target.value })} placeholder={ph} className={`${inp} mt-1 w-full`} />
    </label>
  );

  return (
    <Panel title="Покупець у рахунку й видатковій">
      <div className="space-y-2">
        {field("name", "ФОП / компанія", "ТОВ «…», ФОП … або військова частина")}
        <div className="grid grid-cols-2 gap-2">{field("code", "ЄДРПОУ / ІПН")}{field("phone", "Телефон")}</div>
        {field("address", "Адреса")}
        {field("contract", "Договір", "Основний договір")}
      </div>
      {dirty && <button onClick={saveBuyer} className={`${btn} mt-3`}>Зберегти</button>}
      <p className="mt-3 text-[13px] text-[#6b7280]">
        Рахунок {o.inv_no ? <b className="text-[#1f2937]">№{o.inv_no}</b> : "ще без номера"} <button onClick={() => renumber("invoice")} className="text-[#2563eb] hover:underline">змінити</button>
        {" · "}Видаткова {o.wb_no ? <b className="text-[#1f2937]">№{o.wb_no}</b> : "ще без номера"} <button onClick={() => renumber("waybill")} className="text-[#2563eb] hover:underline">змінити</button>
      </p>
      <p className="mt-1 text-[13px] text-[#6b7280]">Без ПДВ {fmt2(sums.net)} · ПДВ {fmt2(sums.vat)} · з ПДВ <b className="text-[#1f2937]">{fmt2(sums.total)} ₴</b></p>
    </Panel>
  );
}
