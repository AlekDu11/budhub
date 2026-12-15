"use client";
// CRM order: goods editor (quantity, price, discount, add by code, remove), buyer's details for the papers,
// and the documents — Excel, рахунок на оплату, видаткова накладна (PDF with the company stamp).
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Panel, useStaff } from "@/components/AdminShell";
import { money, send, useApi } from "@/lib/crm";
import { itemHref } from "@/lib/seo";
import { docRows, fmt2, linesTotal, unitWithDisc, emptyBuyer, type Buyer } from "@/lib/docs";

export type ELine = { c: string; name: string; price: number; qty: number; disc?: number; img?: string };
const input = "h-10 rounded-lg bg-paper px-2 text-right text-[14.5px] tabular-nums outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]";

export function GoodsEditor({ id, lines, onSaved, say }: { id: number; lines: ELine[]; onSaved: () => Promise<void>; say: (m: string) => void }) {
  const [ls, setLs] = useState<ELine[]>(lines);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [all, setAll] = useState("");
  const key = JSON.stringify(lines);
  useEffect(() => setLs(lines), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = JSON.stringify(ls) !== key;
  const set = (i: number, k: "qty" | "price" | "disc", v: string) => setLs((x) => x.map((l, j) => (j === i ? { ...l, [k]: v === "" ? 0 : Number(v.replace(",", ".")) } : l)));

  const add = async () => {
    const c = Number(code.replace(/\D/g, ""));
    if (!c) return;
    const s = (await fetch("/data/search.json").then((r) => r.json()).catch(() => [])) as [number, string, string, string, number][];
    const hit = s.find((x) => x[0] === c);
    if (!hit) { say(`Товар з кодом ${c} не знайдено в каталозі`); return; }
    const k = `${hit[1]}:${hit[0]}`;
    setLs((x) => (x.some((l) => l.c === k) ? x.map((l) => (l.c === k ? { ...l, qty: l.qty + 1 } : l)) : [...x, { c: k, name: hit[2], price: hit[4], qty: 1 }]));
    setCode("");
  };
  const save = async () => {
    if (ls.some((l) => !(l.qty > 0))) { say("Кількість має бути більше нуля"); return; }
    setBusy(true);
    try { await send(`/api/admin/orders/${id}`, { lines: ls }); await onSaved(); say("Товари збережено"); }
    catch { say("Не вдалося зберегти. Перевірте поля і спробуйте ще раз."); }
    setBusy(false);
  };

  return (
    <Panel title={`Товари · ${ls.reduce((n, l) => n + (l.qty || 0), 0)} шт`}>
      <div className="-mx-2 overflow-x-auto">
        <table className="w-full min-w-[640px] text-[14px]">
          <thead><tr className="text-left text-[12.5px] text-mist">
            <th className="px-2 pb-2 font-medium">Товар</th><th className="px-1 pb-2 text-right font-medium">К-сть</th><th className="px-1 pb-2 text-right font-medium">Ціна</th>
            <th className="px-1 pb-2 text-right font-medium">Знижка %</th><th className="px-2 pb-2 text-right font-medium">Сума</th><th />
          </tr></thead>
          <tbody className="divide-y divide-rule-soft">
            {ls.map((l, i) => {
              const [d, c] = l.c.split(":");
              return (
                <tr key={l.c}>
                  <td className="px-2 py-2">
                    <Link href={itemHref(d, { c: Number(c), n: l.name })} target="_blank" className="block font-medium leading-snug hover:text-temper">{l.name}</Link>
                    <span className="text-[12.5px] text-mist">код {c}</span>
                  </td>
                  <td className="px-1 py-2"><input aria-label="Кількість" inputMode="numeric" value={l.qty || ""} onChange={(e) => set(i, "qty", e.target.value)} className={`${input} w-16`} /></td>
                  <td className="px-1 py-2"><input aria-label="Ціна з ПДВ" inputMode="decimal" value={l.price} onChange={(e) => set(i, "price", e.target.value)} className={`${input} w-24`} /></td>
                  <td className="px-1 py-2"><input aria-label="Знижка, %" inputMode="decimal" value={l.disc || ""} placeholder="0" onChange={(e) => set(i, "disc", e.target.value)} className={`${input} w-16`} /></td>
                  <td className="px-2 py-2 text-right tabular-nums"><b>{fmt2(unitWithDisc(l) * (l.qty || 0))}</b>{l.disc ? <span className="block text-[12px] text-mist">{fmt2(unitWithDisc(l))} / шт</span> : null}</td>
                  <td className="py-2 pl-1"><button onClick={() => setLs((x) => x.filter((_, j) => j !== i))} disabled={ls.length < 2} aria-label={`Прибрати ${l.name}`} className="grid h-9 w-9 place-items-center rounded-lg text-graphite hover:bg-paper hover:text-warn disabled:opacity-30">✕</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-rule pt-3">
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" placeholder="Код товару" aria-label="Додати товар за кодом" className="h-10 w-32 rounded-lg bg-paper px-3 text-[14.5px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
          <button className="h-10 rounded-lg bg-paper px-3 text-[14px] font-semibold hover:bg-rule-soft">Додати</button>
        </form>
        <form onSubmit={(e) => { e.preventDefault(); const v = Number(all.replace(",", ".")); if (v >= 0 && v <= 100) setLs((x) => x.map((l) => ({ ...l, disc: v }))); }} className="flex gap-2">
          <input value={all} onChange={(e) => setAll(e.target.value)} inputMode="decimal" placeholder="%" aria-label="Знижка на всі товари" className="h-10 w-16 rounded-lg bg-paper px-3 text-[14.5px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
          <button className="h-10 rounded-lg bg-paper px-3 text-[14px] font-semibold hover:bg-rule-soft">Знижка на все</button>
        </form>
        <span className="ml-auto font-display text-[18px] font-semibold tabular-nums">Разом {fmt2(linesTotal(ls))} грн</span>
      </div>
      {dirty && (
        <div className="mt-3 flex gap-2">
          <button onClick={save} disabled={busy} className="h-11 rounded-xl bg-ink px-5 text-[15px] font-semibold text-white disabled:opacity-50">Зберегти товари</button>
          <button onClick={() => setLs(lines)} className="h-11 rounded-xl px-4 text-[15px] font-semibold text-graphite hover:bg-paper">Скасувати</button>
        </div>
      )}
    </Panel>
  );
}

type DocInfo = { inv_no: number | null; wb_no: number | null; buyer?: Buyer; lines: ELine[] };

export function DocsPanel({ id, o, onSaved, say }: { id: number; o: DocInfo; onSaved: () => Promise<void>; say: (m: string) => void }) {
  const { staff } = useStaff();
  const owner = staff?.role === "owner";
  const st = useApi<{ has: boolean; img: string | null }>("/api/admin/stamp");
  const [stamp, setStamp] = useState(true);
  const [b, setB] = useState<Buyer>(o.buyer ?? emptyBuyer);
  const key = JSON.stringify(o.buyer ?? emptyBuyer);
  useEffect(() => setB(o.buyer ?? emptyBuyer), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = JSON.stringify(b) !== key;
  const sums = useMemo(() => docRows(o.lines), [o.lines]);
  const hasStamp = !!st.data?.has;
  const q = (kind: string) => `/api/admin/orders/${id}/doc?kind=${kind}${hasStamp && stamp ? "" : "&stamp=0"}`;

  const saveBuyer = async () => {
    try { await send(`/api/admin/orders/${id}`, { buyer: b }); await onSaved(); say("Реквізити збережено"); }
    catch { say("Не вдалося зберегти реквізити"); }
  };
  const open = async (kind: "invoice" | "waybill") => {
    if (dirty) await saveBuyer();
    window.open(q(kind), "_blank");
    setTimeout(() => { onSaved(); }, 1500); // the number appears on the page once the PDF is made
  };
  const renumber = async (kind: "invoice" | "waybill") => {
    const cur = kind === "invoice" ? o.inv_no : o.wb_no;
    const v = window.prompt(`Номер ${kind === "invoice" ? "рахунку" : "видаткової"} (0 — прибрати номер)`, String(cur ?? ""));
    if (v === null) return;
    try { await send(`/api/admin/orders/${id}`, { [kind === "invoice" ? "inv_no" : "wb_no"]: Number(v) || 0 }); await onSaved(); say("Номер змінено"); }
    catch { say("Не вдалося змінити номер"); }
  };
  const upload = async (f: File) => {
    if (f.type !== "image/png") { say("Потрібен PNG з прозорим фоном"); return; }
    const img = await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(f); });
    try { await send("/api/admin/stamp", { img }, "PUT"); await st.reload(); say("Печатку збережено"); } catch { say("Не вдалося зберегти печатку"); }
  };

  const field = (k: keyof Buyer, label: string, ph = "") => (
    <label className="block"><span className="text-[12.5px] text-mist">{label}</span>
      <input value={b[k]} onChange={(e) => setB({ ...b, [k]: e.target.value })} placeholder={ph} className="mt-0.5 h-10 w-full rounded-lg bg-paper px-3 text-[14.5px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-temper)]" />
    </label>
  );

  return (
    <Panel title="Документи">
      <div className="grid grid-cols-3 gap-2">
        <a href={`/api/admin/orders/${id}/xlsx`} className="flex h-11 items-center justify-center rounded-xl bg-leaf text-[15px] font-semibold text-white hover:brightness-110">Excel</a>
        <button onClick={() => open("invoice")} className="h-11 rounded-xl bg-temper text-[15px] font-semibold text-white hover:bg-temper-deep">Рахунок</button>
        <button onClick={() => open("waybill")} className="h-11 rounded-xl bg-ink text-[15px] font-semibold text-white hover:brightness-125">Видаткова</button>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-[13.5px]">
        <div className="rounded-lg bg-paper px-3 py-2"><dt className="text-mist">Рахунок</dt><dd className="font-semibold">{o.inv_no ? `№${o.inv_no}` : "ще не виставлено"} <button onClick={() => renumber("invoice")} className="ml-1 text-[12.5px] font-normal text-temper hover:underline">змінити</button></dd></div>
        <div className="rounded-lg bg-paper px-3 py-2"><dt className="text-mist">Видаткова</dt><dd className="font-semibold">{o.wb_no ? `№${o.wb_no}` : "ще не виписано"} <button onClick={() => renumber("waybill")} className="ml-1 text-[12.5px] font-normal text-temper hover:underline">змінити</button></dd></div>
      </dl>
      <p className="mt-2 text-[13px] text-graphite">Без ПДВ {fmt2(sums.net)} · ПДВ {fmt2(sums.vat)} · <b className="text-ink">з ПДВ {fmt2(sums.total)} грн</b></p>
      {hasStamp ? (
        <label className="mt-3 flex items-center gap-2 text-[14px]"><input type="checkbox" checked={stamp} onChange={(e) => setStamp(e.target.checked)} className="h-4 w-4 accent-temper" />З печаткою і підписом директора</label>
      ) : (
        <p className="mt-3 rounded-lg bg-straw-soft px-3 py-2 text-[13.5px]">Печатку ще не додано — документи вийдуть без неї.{owner ? " Додайте PNG нижче." : " Її додає власник CRM."}</p>
      )}
      {owner && (
        <details className="mt-2 text-[13.5px]">
          <summary className="cursor-pointer text-temper">Печатка з підписом {hasStamp ? "(додано)" : ""}</summary>
          {st.data?.img && <img src={st.data.img} alt="Печатка з підписом" className="mt-2 h-28 rounded-lg bg-white p-1 shadow-[inset_0_0_0_1px_var(--color-rule)]" />}
          <input type="file" accept="image/png" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="mt-2 block text-[13px]" />
          {hasStamp && <button onClick={async () => { await send("/api/admin/stamp", {}, "DELETE"); await st.reload(); say("Печатку прибрано"); }} className="mt-1 text-warn hover:underline">Прибрати печатку</button>}
        </details>
      )}

      <div className="mt-4 border-t border-rule pt-3">
        <p className="text-[14px] font-semibold">Покупець у документах</p>
        <div className="mt-2 space-y-2">
          {field("name", "Назва", "ТОВ «…», ФОП … або військова частина")}
          <div className="grid grid-cols-2 gap-2">{field("code", "Код ЄДРПОУ / ІПН")}{field("phone", "Телефон")}</div>
          {field("address", "Адреса")}
          {field("contract", "Договір", "Основний договір")}
        </div>
        {dirty && <button onClick={saveBuyer} className="mt-2 h-10 rounded-xl bg-ink px-4 text-[14.5px] font-semibold text-white">Зберегти реквізити</button>}
      </div>
    </Panel>
  );
}
