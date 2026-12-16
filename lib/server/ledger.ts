// Management accounting (not tax): goods on our own warehouse, their average cost, profit on sales, the cash book.
// Goods come in with a supplier's delivery note (Excel or by hand) and go out with our delivery note (видаткова) to the client.
import { db } from "./db";
import { logOrder } from "./orders";
import { unitWithDisc, type DocLine } from "@/lib/docs";

export type InLine = { code: number; name: string; qty: number; cost: number };
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Stock per product: quantity on hand and the weighted average cost of what came in. */
export async function stock() {
  const q = await db();
  return (await q`
    select code, max(name) as name,
      sum(case when kind = 'in' then qty else -qty end)::float as qty,
      coalesce(sum(qty * cost) filter (where kind = 'in') / nullif(sum(qty) filter (where kind = 'in'), 0), 0)::float as cost,
      max(at) as last
    from stock_moves group by code order by max(name)`) as { code: number; name: string; qty: number; cost: number; last: string }[];
}

async function avgCost(codes: number[]) {
  const q = await db();
  const r = (await q`select code, (sum(qty * cost) / nullif(sum(qty), 0))::float as cost from stock_moves
    where kind = 'in' and code = any(${codes}::int[]) group by code`) as { code: number; cost: number }[];
  return new Map(r.map((x) => [Number(x.code), Number(x.cost) || 0]));
}

/** A supplier's delivery note puts the goods on our warehouse. */
export async function addReceipt(h: { supplier: string; doc_no: string; doc_date: string | null; note: string }, lines: InLine[], by: number) {
  const q = await db();
  const total = r2(lines.reduce((s, l) => s + l.qty * l.cost, 0));
  const r = (await q`insert into receipts (supplier, doc_no, doc_date, total, note, created_by)
    values (${h.supplier}, ${h.doc_no}, ${h.doc_date || null}, ${total}, ${h.note}, ${by}) returning id`) as { id: number }[];
  const id = r[0].id;
  for (const l of lines) await q`insert into stock_moves (kind, receipt_id, code, name, qty, cost) values ('in', ${id}, ${l.code}, ${l.name}, ${l.qty}, ${l.cost})`;
  return { id, total };
}

const codeOf = (c: string) => Number(String(c).split(":").pop()) || 0;

/** Our delivery note: the order's goods leave the warehouse at their average cost. Done once per order. */
export async function writeOff(orderId: number, lines: DocLine[], actor: string, actorId: number) {
  const q = await db();
  const had = (await q`select 1 from stock_moves where kind = 'out' and order_id = ${orderId} limit 1`) as unknown[];
  if (had.length) return;
  const costs = await avgCost(lines.map((l) => codeOf(l.c)));
  for (const l of lines) {
    const code = codeOf(l.c);
    if (!code) continue;
    await q`insert into stock_moves (kind, order_id, code, name, qty, cost, price) values ('out', ${orderId}, ${code}, ${l.name}, ${l.qty}, ${r2(costs.get(code) ?? 0)}, ${unitWithDisc(l)})`;
  }
  await logOrder(orderId, actor, "stock", "Товар списано зі складу (видаткова)", actorId);
}

/** Undo the write-off (the delivery note was cancelled or renumbered from scratch). */
export async function undoWriteOff(orderId: number) {
  const q = await db();
  await q`delete from stock_moves where kind = 'out' and order_id = ${orderId}`;
}

/** «Закупка в постачальника» for an order (the partners keep no stock: every order is bought from the supplier). */
export async function setPurchase(orderId: number, amount: number | null, actor: string, by: number) {
  const q = await db();
  await q`update orders set purchase = ${amount} where id = ${orderId}`;
  await logOrder(orderId, actor, "purchase", amount == null ? "Закупку прибрано" : `Закупка в постачальника: ${amount.toLocaleString("uk-UA")} грн`, by);
}

/** Paid the supplier for this order: the money leaves the cash book. */
export async function paySupplier(orderId: number, amount: number, actor: string, by: number) {
  const q = await db();
  await q`update orders set supplier_paid_at = now() where id = ${orderId}`;
  await cashAdd({ dir: "out", amount, category: "Закупівля товару", note: `Постачальнику за замовлення №${orderId}`, order_id: orderId }, by);
  await logOrder(orderId, actor, "paid", `Оплачено постачальнику ${amount.toLocaleString("uk-UA")} грн`, by);
}

export async function unpaySupplier(orderId: number, actor: string, by: number) {
  const q = await db();
  await q`update orders set supplier_paid_at = null where id = ${orderId}`;
  await q`delete from cash where order_id = ${orderId} and category = 'Закупівля товару'`;
  await logOrder(orderId, actor, "paid", "Оплату постачальнику скасовано", by);
}

/** Cost and profit of one order (once it has left the warehouse). */
export async function orderProfit(orderId: number) {
  const q = await db();
  const r = (await q`select coalesce(sum(qty * cost), 0)::float as cost, coalesce(sum(qty * price), 0)::float as revenue, count(*)::int as n,
    count(*) filter (where cost = 0)::int as nocost from stock_moves where kind = 'out' and order_id = ${orderId}`) as { cost: number; revenue: number; n: number; nocost: number }[];
  const x = r[0];
  return x.n ? { ...x, profit: r2(x.revenue - x.cost) } : null;
}

// ——— cash book ———
export const CASH_IN = ["Оплата від клієнта", "Інший прихід"];
export const CASH_OUT = ["Закупівля товару", "Доставка", "Реклама", "Зарплата", "Оренда", "Податки", "Інші витрати"];

export async function cashAdd(e: { dir: "in" | "out"; amount: number; category: string; note: string; order_id?: number | null; receipt_id?: number | null }, by: number) {
  const q = await db();
  const r = (await q`insert into cash (dir, amount, category, note, order_id, receipt_id, created_by)
    values (${e.dir}, ${r2(e.amount)}, ${e.category}, ${e.note}, ${e.order_id ?? null}, ${e.receipt_id ?? null}, ${by}) returning id`) as { id: number }[];
  return r[0].id;
}

/** «Оплачено» on an order: the money goes into the cash book as the client's payment. */
export async function markPaid(orderId: number, amount: number, actor: string, by: number) {
  const q = await db();
  await q`update orders set paid_at = now() where id = ${orderId}`;
  await cashAdd({ dir: "in", amount, category: "Оплата від клієнта", note: `Замовлення №${orderId}`, order_id: orderId }, by);
  await logOrder(orderId, actor, "paid", `Оплачено ${amount.toLocaleString("uk-UA")} грн`, by);
}

export async function unmarkPaid(orderId: number, actor: string, by: number) {
  const q = await db();
  await q`update orders set paid_at = null where id = ${orderId}`;
  await q`delete from cash where order_id = ${orderId} and category = 'Оплата від клієнта'`;
  await logOrder(orderId, actor, "paid", "Оплату скасовано", by);
}
