"use client";
// Склади: our own warehouse (management accounting). Supplier delivery notes put goods on it — from their Excel or by hand;
// our delivery notes (видаткова) take them off. Shows what is on hand, the average cost and the value.
import { useMemo, useState } from "react";
import { AdminShell, Panel, Stats, Table, Tabs, Toast, Empty, useStaff, btn, btnOut, btnRed, inp, th, td } from "@/components/AdminShell";
import { useApi, send } from "@/lib/crm";
import { fmt2 } from "@/lib/docs";
import { short } from "@/components/OrderDocs";

type St = { code: number; name: string; qty: number; cost: number; last: string };
type Rc = { id: number; supplier: string; doc_no: string; doc_date: string | null; total: number; note: string; at: number; lines: number; by: string | null };
type Ln = { code: string; name: string; qty: string; cost: string };
type Hit = [number, string, string, string, number];
const m2 = (n: number) => `${fmt2(n)} ₴`;
const num = (v: unknown) => Number(String(v ?? "").replace(/\s/g, "").replace(",", ".")) || 0;

let catalog: Promise<Hit[]> | null = null;
const loadCatalog = (): Promise<Hit[]> => (catalog ??= fetch("/data/search.json").then((r) => r.json() as Promise<Hit[]>).catch(() => { catalog = null; return [] as Hit[]; }));

/** Find the columns in a supplier's Excel: code, name, quantity, price. Works with 1C/BAS and optbudtorg exports. */
function parseRows(rows: unknown[][]): Ln[] {
  const norm = (x: unknown) => String(x ?? "").toLowerCase().replace(/\s+/g, " ").trim();
  let hi = -1, col = { code: -1, name: -1, qty: -1, cost: -1 };
  for (let i = 0; i < Math.min(rows.length, 40); i++) {
    const r = rows[i].map(norm);
    const f = (re: RegExp) => r.findIndex((c) => re.test(c));
    const c = { code: f(/^(код|артикул|код товару)/), name: f(/(найменування|назва|товар)/), qty: f(/^(к-сть|к-ть|кіл|кол|кількість)/), cost: f(/^(ціна|цена)/) };
    if (c.name >= 0 && c.qty >= 0 && c.cost >= 0) { hi = i; col = c; break; }
  }
  if (hi < 0) return [];
  const out: Ln[] = [];
  for (const r of rows.slice(hi + 1)) {
    const name = String(r[col.name] ?? "").trim();
    const qty = num(r[col.qty]), cost = num(r[col.cost]);
    if (!name || !(qty > 0)) continue;
    let code = col.code >= 0 ? String(r[col.code] ?? "").replace(/\D/g, "") : "";
    if (!code) code = (name.match(/^\(?(\d{4,7})\)?\b/) ?? [])[1] ?? "";
    out.push({ code, name, qty: String(qty), cost: String(cost) });
  }
  return out;
}

const MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];

/** Document heading of a 1C/BAS file: kind, number, date and the supplier's name (not ours). */
function parseHead(rows: unknown[][]) {
  const cells = rows.slice(0, 25).flat().map((x) => String(x ?? "").trim()).filter(Boolean);
  const out: { kind?: "invoice" | "note"; doc_no?: string; doc_date?: string; supplier?: string } = {};
  for (const c of cells) {
    const m = c.match(/(Видаткова накладна|Рахунок на оплату|Рахунок-фактура|Накладна)\s*№\s*([\w/-]+)\s*від\s*(\d{1,2})\s+(\S+)\s+(\d{4})/i);
    if (m && !out.doc_no) {
      out.kind = /рахунок/i.test(m[1]) ? "invoice" : "note";
      out.doc_no = m[2];
      const mo = MONTHS.indexOf(m[4].toLowerCase());
      if (mo >= 0) out.doc_date = `${m[5]}-${String(mo + 1).padStart(2, "0")}-${m[3].padStart(2, "0")}`;
    }
    const sup = c.match(/^(Приватне Підприємство|Товариство з обмеженою відповідальністю|ТОВ|ПП|ФОП)\s*["«](.+?)["»]/i);
    if (sup && !out.supplier && !/3Д БУДТОРГ/i.test(c)) out.supplier = `${/^прив|^пп/i.test(sup[1]) ? "ПП" : /^фоп/i.test(sup[1]) ? "ФОП" : "ТОВ"} «${sup[2]}»`;
  }
  return out;
}

function NewReceipt({ done, say }: { done: () => Promise<void>; say: (m: string) => void }) {
  const [h, setH] = useState({ supplier: "", doc_no: "", doc_date: new Date().toISOString().slice(0, 10), note: "" });
  const [ls, setLs] = useState<Ln[]>([]);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const total = ls.reduce((s, l) => s + num(l.qty) * num(l.cost), 0);
  const bad = ls.filter((l) => !(Number(l.code) > 0) || !(num(l.qty) > 0));

  const file = async (f: File) => {
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await f.arrayBuffer(), { type: "array" });
      const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: "" });
      const got = parseRows(rows);
      if (!got.length) { say("Не знайшов у файлі колонок «Найменування», «Кількість», «Ціна». Додайте товари вручну."); return; }
      // fill missing codes and names from our catalog
      const cat = await loadCatalog();
      for (const l of got) {
        const hit = l.code ? cat.find((x) => x[0] === Number(l.code)) : cat.find((x) => x[2].toLowerCase() === l.name.toLowerCase());
        if (hit) { l.code = String(hit[0]); }
      }
      setLs(got);
      const head = parseHead(rows);
      setH((x) => ({ ...x, supplier: head.supplier || x.supplier, doc_no: head.doc_no || (f.name.match(/№\s*([\w-]+)/) ?? [])[1] || x.doc_no, doc_date: head.doc_date || x.doc_date }));
      const miss = got.filter((l) => !cat.some((x) => x[0] === Number(l.code))).length;
      say(head.kind === "invoice"
        ? "Це рахунок на оплату, а не накладна. Оприходуйте товар за видатковою накладною, коли товар відвантажено."
        : `З файлу взято рядків: ${got.length}${miss ? `, ${miss} не знайдено в каталозі — вкажіть код` : ""}. Перевірте і натисніть «Оприходувати».`);
    } catch { say("Не вдалося прочитати файл. Потрібен Excel (.xls або .xlsx)."); }
  };
  const add = async () => {
    const c = Number(code.replace(/\D/g, ""));
    const hit = (await loadCatalog()).find((x) => x[0] === c);
    if (!hit) { say(`Товар з кодом ${c} не знайдено`); return; }
    setLs((x) => [...x, { code: String(c), name: hit[2], qty: "1", cost: "" }]); setCode("");
  };
  const post = async () => {
    if (bad.length) { say(`Перевірте ${bad.length} рядк.: потрібні код товару і кількість`); return; }
    setBusy(true);
    try {
      await send("/api/admin/stock", { ...h, lines: ls.map((l) => ({ code: Number(l.code), name: l.name, qty: num(l.qty), cost: num(l.cost) })) }, "POST");
      setLs([]); setH({ supplier: h.supplier, doc_no: "", doc_date: new Date().toISOString().slice(0, 10), note: "" }); await done(); say("Накладну оприходувано, товар на складі");
    } catch { say("Не вдалося оприходувати. Перевірте рядки."); }
    setBusy(false);
  };
  const set = (i: number, k: keyof Ln, v: string) => setLs((x) => x.map((l, j) => (j === i ? { ...l, [k]: v } : l)));

  return (
    <Panel title="Прихід товару від постачальника">
      <div className="grid gap-2 md:grid-cols-4">
        <input value={h.supplier} onChange={(e) => setH({ ...h, supplier: e.target.value })} placeholder="Постачальник" aria-label="Постачальник" className={inp} />
        <input value={h.doc_no} onChange={(e) => setH({ ...h, doc_no: e.target.value })} placeholder="№ накладної" aria-label="Номер накладної" className={inp} />
        <input type="date" value={h.doc_date} onChange={(e) => setH({ ...h, doc_date: e.target.value })} aria-label="Дата накладної" className={inp} />
        <input value={h.note} onChange={(e) => setH({ ...h, note: e.target.value })} placeholder="Коментар" aria-label="Коментар" className={inp} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className={`${btn} cursor-pointer`}>Завантажити Excel накладної<input type="file" accept=".xls,.xlsx" className="hidden" onChange={(e) => e.target.files?.[0] && file(e.target.files[0])} /></label>
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" placeholder="Код товару" aria-label="Додати товар за кодом" className={`${inp} w-36`} />
          <button className={btnOut + " h-10"}>Додати вручну</button>
        </form>
      </div>
      {ls.length > 0 && (
        <>
          <div className="mt-3 overflow-x-auto rounded-lg border border-[#dde3ea]">
            <table className="w-full min-w-[720px] border-collapse text-[14px]">
              <thead><tr><th className={`${th} w-28`}>Код</th><th className={th}>Найменування</th><th className={`${th} w-24 text-right`}>К-сть</th><th className={`${th} w-32 text-right`}>Ціна закупки</th><th className={`${th} w-28 text-right`}>Сума</th><th className={`${th} w-10`} /></tr></thead>
              <tbody>{ls.map((l, i) => (
                <tr key={i} className={!(Number(l.code) > 0) ? "bg-[#fff7ed]" : ""}>
                  <td className={td}><input value={l.code} onChange={(e) => set(i, "code", e.target.value)} aria-label="Код" className="h-9 w-full rounded-md border border-[#d5dbe3] px-2 tabular-nums" /></td>
                  <td className={`${td} text-[13.5px]`}>{l.name}</td>
                  <td className={td}><input value={l.qty} onChange={(e) => set(i, "qty", e.target.value)} aria-label="Кількість" className="h-9 w-full rounded-md border border-[#d5dbe3] px-2 text-right tabular-nums" /></td>
                  <td className={td}><input value={l.cost} onChange={(e) => set(i, "cost", e.target.value)} aria-label="Ціна закупки" className="h-9 w-full rounded-md border border-[#d5dbe3] px-2 text-right tabular-nums" /></td>
                  <td className={`${td} text-right tabular-nums`}>{fmt2(num(l.qty) * num(l.cost))}</td>
                  <td className={td}><button onClick={() => setLs((x) => x.filter((_, j) => j !== i))} aria-label="Прибрати рядок" className="h-8 w-8 rounded-md border border-[#d5dbe3] text-[#2563eb]">✕</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {bad.length > 0 && <p className="mt-2 text-[13px] text-[#b45309]">Рядки, підсвічені жовтим, без коду нашого каталогу — впишіть код, інакше товар не прив'яжеться до продажів.</p>}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-[15px] font-bold tabular-nums">Разом: {m2(total)}</span>
            <button onClick={post} disabled={busy} className={btn}>Оприходувати {ls.length} поз.</button>
            <button onClick={() => setLs([])} className={btnOut + " h-10"}>Очистити</button>
          </div>
        </>
      )}
    </Panel>
  );
}

export default function Warehouses() {
  const { staff } = useStaff();
  const { data, reload } = useApi<{ stock: St[]; receipts: Rc[] }>("/api/admin/stock");
  const [tab, setTab] = useState("stock");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const detail = useApi<{ receipt: Rc; lines: { code: number; name: string; qty: number; cost: number }[] }>(open ? `/api/admin/stock/${open}` : "");
  const [msg, setMsg] = useState("");
  const list = useMemo(() => (data?.stock ?? []).filter((x) => !q || x.name.toLowerCase().includes(q.toLowerCase()) || String(x.code).includes(q)), [data, q]);
  const onHand = (data?.stock ?? []).filter((x) => x.qty > 0);
  const value = onHand.reduce((s, x) => s + x.qty * x.cost, 0);

  const pay = async (r: Rc) => {
    if (!confirm(`Записати в касу оплату постачальнику ${m2(r.total)}?`)) return;
    try { await send("/api/admin/cash", { dir: "out", amount: r.total, category: "Закупівля товару", note: `${r.supplier} · накладна ${r.doc_no}`, receipt_id: r.id }, "POST"); setMsg("Оплату записано в касу"); } catch { setMsg("Не вдалося"); }
  };

  return (
    <AdminShell>
      <Stats items={[[String(onHand.length), "товарів на складі"], [onHand.reduce((s, x) => s + x.qty, 0).toLocaleString("uk-UA"), "одиниць"], [m2(value), "вартість за собівартістю"], [String(data?.receipts.length ?? 0), "прихідних накладних"]]} />
      <div className="mt-3"><Tabs value={tab} onChange={setTab} items={[{ k: "stock", t: "Залишки" }, { k: "in", t: "Прихід" }, { k: "docs", t: "Прихідні накладні", n: data?.receipts.length }]} /></div>
      <div className="mt-3">
        {tab === "in" && <NewReceipt done={reload} say={setMsg} />}
        {tab === "stock" && (!data ? <div className="h-40 animate-pulse rounded-lg bg-white" /> : !data.stock.length ? (
          <Empty>Склад порожній. Оприходуйте першу накладну постачальника на вкладці «Прихід» — товар з'явиться тут, а з видатковою буде списуватися.</Empty>
        ) : (
          <>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук: код або назва" aria-label="Пошук на складі" className={`${inp} mb-3 w-72`} />
            <Table head={<><th className={th}>Код</th><th className={th}>Найменування</th><th className={`${th} text-right`}>Залишок</th><th className={`${th} text-right`}>Собівартість</th><th className={`${th} text-right`}>Вартість</th></>}>
              {list.map((x) => (
                <tr key={x.code}><td className={`${td} text-[#6b7280]`}>{x.code}</td><td className={td}>{x.name}</td>
                  <td className={`${td} text-right font-semibold tabular-nums ${x.qty > 0 ? "text-[#15803d]" : x.qty < 0 ? "text-[#c81e1e]" : "text-[#6b7280]"}`}>{x.qty.toLocaleString("uk-UA")}</td>
                  <td className={`${td} text-right tabular-nums`}>{fmt2(x.cost)}</td><td className={`${td} text-right tabular-nums`}>{fmt2(Math.max(0, x.qty) * x.cost)}</td></tr>
              ))}
            </Table>
            <p className="mt-2 text-[13px] text-[#6b7280]">Мінус у залишку — продано більше, ніж оприходувано: накладну постачальника ще не внесли.</p>
          </>
        ))}
        {tab === "docs" && (!data?.receipts.length ? <Empty>Прихідних накладних ще немає.</Empty> : (
          <div className="space-y-3">
            <Table head={<><th className={th}>Дата</th><th className={th}>Постачальник</th><th className={th}>№</th><th className={`${th} text-right`}>Позицій</th><th className={`${th} text-right`}>Сума</th><th className={th}>Вніс</th><th className={th} /></>}>
              {data.receipts.map((r) => (
                <tr key={r.id} className="cursor-pointer hover:bg-[#f8fafc]" onClick={() => setOpen(open === r.id ? null : r.id)}>
                  <td className={`${td} tabular-nums`}>{r.doc_date ? new Date(r.doc_date).toLocaleDateString("uk-UA") : short(r.at)}</td>
                  <td className={td}>{r.supplier || "—"}</td><td className={td}>{r.doc_no}</td><td className={`${td} text-right`}>{r.lines}</td>
                  <td className={`${td} text-right font-bold tabular-nums`}>{m2(r.total)}</td><td className={`${td} text-[13px]`}>{r.by}</td>
                  <td className={td} onClick={(e) => e.stopPropagation()}><span className="flex justify-end gap-1.5">
                    <button onClick={() => pay(r)} className={btnOut}>Оплачено постачальнику</button>
                    {staff?.role === "owner" && <button onClick={async () => { if (!confirm("Видалити накладну? Її товар зникне зі складу.")) return; await send(`/api/admin/stock/${r.id}`, {}, "DELETE"); await reload(); setMsg("Накладну видалено"); }} className={btnRed}>Видалити</button>}
                  </span></td>
                </tr>
              ))}
            </Table>
            {open && detail.data && (
              <Panel title={`Накладна ${detail.data.receipt.doc_no || ""} · ${detail.data.receipt.supplier || ""}`}>
                <Table head={<><th className={th}>Код</th><th className={th}>Найменування</th><th className={`${th} text-right`}>К-сть</th><th className={`${th} text-right`}>Ціна</th><th className={`${th} text-right`}>Сума</th></>}>
                  {detail.data.lines.map((l, i) => <tr key={i}><td className={`${td} text-[#6b7280]`}>{l.code}</td><td className={td}>{l.name}</td><td className={`${td} text-right`}>{l.qty}</td><td className={`${td} text-right tabular-nums`}>{fmt2(l.cost)}</td><td className={`${td} text-right tabular-nums`}>{fmt2(l.qty * l.cost)}</td></tr>)}
                </Table>
              </Panel>
            )}
          </div>
        ))}
      </div>
      <Toast msg={msg} onDone={() => setMsg("")} />
    </AdminShell>
  );
}
