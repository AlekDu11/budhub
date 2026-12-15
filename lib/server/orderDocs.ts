// Documents of an order: buyer's details for the papers, numbered invoices and delivery notes, the company stamp.
import { db, setting, setSetting } from "./db";
import { emptyBuyer, linesTotal, type Buyer, type DocLine } from "@/lib/docs";
import { logOrder } from "./orders";

let ready: Promise<void> | null = null;
async function sql() {
  const q = await db();
  ready ??= (async () => {
    await q`alter table orders add column if not exists buyer jsonb not null default '{}'::jsonb`;
    await q`alter table orders add column if not exists inv_no int`;
    await q`alter table orders add column if not exists inv_at timestamptz`;
    await q`alter table orders add column if not exists wb_no int`;
    await q`alter table orders add column if not exists wb_at timestamptz`;
  })().catch((e) => { ready = null; throw e; });
  await ready;
  return q;
}

export type DocOrder = { id: number; lines: DocLine[]; buyer: Buyer; inv_no: number | null; inv_at: string | null; wb_no: number | null; wb_at: string | null; at: string; name: string; phone: string; customer_id: number | null };

export async function docOrder(id: number): Promise<DocOrder | null> {
  const q = await sql();
  const r = (await q`select id, lines, buyer, inv_no, inv_at, wb_no, wb_at, created_at as at, name, phone, customer_id from orders where id = ${id}`) as DocOrder[];
  const o = r[0];
  if (!o) return null;
  let buyer = { ...emptyBuyer, ...(o.buyer ?? {}) };
  // a B2B customer's company fills the buyer by default
  if (!buyer.name && o.customer_id) {
    const c = ((await q`select company, edrpou from customers where id = ${o.customer_id}`) as { company: string; edrpou: string }[])[0];
    if (c?.company) buyer = { ...buyer, name: c.company, code: c.edrpou || "" };
  }
  if (!buyer.name) buyer = { ...buyer, name: o.name, phone: buyer.phone || o.phone };
  return { ...o, buyer };
}

// first numbers continue the team's own paper series (рахунок №40, видаткова №42 — 2026)
const START = { invoice: 41, waybill: 43 };

/** The document's number: kept once given, otherwise the next free one. `peek` only looks, nothing is saved. */
export async function docNumber(id: number, kind: "invoice" | "waybill", peek = false) {
  const q = await sql();
  const col = kind === "invoice" ? "inv" : "wb";
  const cur = ((await q`select inv_no, wb_no from orders where id = ${id}`) as { inv_no: number | null; wb_no: number | null }[])[0];
  const have = kind === "invoice" ? cur?.inv_no : cur?.wb_no;
  if (have) return have;
  const max = ((kind === "invoice" ? await q`select coalesce(max(inv_no), 0) as m from orders` : await q`select coalesce(max(wb_no), 0) as m from orders`) as { m: number }[])[0].m;
  const set = Number(await setting(`${col}_next`)) || START[kind];
  const no = Math.max(set, Number(max) + 1);
  if (peek) return no;
  if (kind === "invoice") await q`update orders set inv_no = ${no}, inv_at = now() where id = ${id}`;
  else await q`update orders set wb_no = ${no}, wb_at = now() where id = ${id}`;
  return no;
}

/** Manual number (e.g. to match the paper series). 0 clears it, so the next print takes a new one. */
export async function setDocNumber(id: number, kind: "invoice" | "waybill", no: number) {
  const q = await sql();
  const v = no > 0 ? no : null;
  if (kind === "invoice") await q`update orders set inv_no = ${v}, inv_at = ${v ? new Date().toISOString() : null} where id = ${id}`;
  else await q`update orders set wb_no = ${v}, wb_at = ${v ? new Date().toISOString() : null} where id = ${id}`;
}

export async function saveBuyer(id: number, b: Partial<Buyer>) {
  const q = await sql();
  const clean: Buyer = { ...emptyBuyer };
  for (const k of Object.keys(emptyBuyer) as (keyof Buyer)[]) clean[k] = String(b[k] ?? "").trim().slice(0, 400);
  await q`update orders set buyer = ${JSON.stringify(clean)}::jsonb, updated_at = now() where id = ${id}`;
  return clean;
}

/** New goods list from the CRM editor: quantities, prices, discounts, removed or added lines. */
export async function saveLines(id: number, raw: unknown, actor: string, actorId: number) {
  if (!Array.isArray(raw) || !raw.length || raw.length > 300) return null;
  const lines: DocLine[] = [];
  for (const x of raw as Record<string, unknown>[]) {
    const qty = Math.round(Number(x.qty)), price = Math.round(Number(x.price) * 100) / 100, disc = Math.min(100, Math.max(0, Number(x.disc) || 0));
    const c = String(x.c ?? "").slice(0, 40), name = String(x.name ?? "").trim().slice(0, 300);
    if (!c || !name || !(qty > 0) || !(price >= 0)) return null;
    lines.push({ c, name, qty, price, ...(disc ? { disc } : {}), ...(typeof x.img === "string" ? { img: x.img.slice(0, 500) } : {}) } as DocLine);
  }
  const q = await sql();
  const total = Math.round(linesTotal(lines));
  await q`update orders set lines = ${JSON.stringify(lines)}::jsonb, total = ${total}, updated_at = now() where id = ${id}`;
  await logOrder(id, actor, "lines", `Товари змінено: ${lines.length} поз., разом ${total.toLocaleString("uk-UA")} грн`, actorId);
  return { lines, total };
}

// ——— the company stamp with the director's signature (kept in the database, never in the public repository) ———
export const stampData = () => setting("doc_stamp");
export async function setStamp(dataUrl: string) {
  if (dataUrl && !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) return false;
  if (dataUrl.length > 1_500_000) return false;
  await setSetting("doc_stamp", dataUrl);
  return true;
}
