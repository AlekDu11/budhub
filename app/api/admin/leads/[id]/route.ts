import { db } from "@/lib/server/db";
import { guard, denied, actorName } from "@/lib/server/staff";
import { logOrder } from "@/lib/server/orders";
import { catItems } from "@/lib/serverData";
import { techCats, isTechId } from "@/lib/tech";

type P = { params: Promise<{ id: string }> };
const STATUSES = ["new", "work", "done", "hidden"];

/** Lead status (new → in work → done, or hidden) and a note; whoever changes it becomes the one handling it. */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  const st = STATUSES.includes(b.status) ? (b.status as string) : null;
  const note = typeof b.note === "string" ? b.note.slice(0, 1000) : null;
  const q = await db();
  await q`update leads set status = coalesce(${st}, status), note = coalesce(${note}, note), handled_by = ${s.id} where id = ${id}`;
  return Response.json({ ok: true });
}

/** Deletes a lead for good. */
export async function DELETE(_req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const q = await db();
  await q`delete from leads where id = ${id}`;
  return Response.json({ ok: true });
}

type Line = { c: string; name: string; price: number; qty: number; img?: string };

/** The goods a lead is about: the product of «Запитати в Telegram», or the items of an abandoned cart (found by name). */
async function goodsOf(topic: string): Promise<Line[]> {
  const ask = topic.match(/арт\.\s*(\d+)\s*·\s*https?:\/\/\S+\/p\/([a-z]+)\//);
  if (ask && isTechId(ask[2])) {
    const it = ((await catItems(ask[2])) ?? []).find((x) => String(x.c) === ask[1]);
    return it && it.p ? [{ c: `${ask[2]}:${it.c}`, name: it.n, price: it.sp || it.p, qty: 1, img: `/img/p/${it.c}-0.webp` }] : [];
  }
  const cart = topic.match(/^Незавершене замовлення:\s*(.+)$/s);
  if (!cart) return [];
  const want = cart[1].split(/;\s*/).map((p) => p.match(/^(.+?)\s*×(\d+)$/)).filter(Boolean).map((m) => ({ n: m![1].trim(), qty: Number(m![2]) || 1 }));
  const out: Line[] = [];
  for (const c of techCats) {
    if (out.length === want.length) break;
    for (const it of (await catItems(c.id)) ?? []) {
      const w = want.find((x) => x.n === it.n.trim());
      if (w && it.p && !out.some((l) => l.c.endsWith(`:${it.c}`))) out.push({ c: `${c.id}:${it.c}`, name: it.n, price: it.sp || it.p, qty: w.qty, img: `/img/p/${it.c}-0.webp` });
    }
  }
  return out;
}

/** «В замовлення»: a new order with the lead's customer and goods; the lead is marked done. */
export async function POST(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  if (b.action !== "order") return Response.json({ error: "bad" }, { status: 400 });
  const q = await db();
  const l = ((await q`select id, customer_id, name, phone, topic, note from leads where id = ${id}`) as { id: number; customer_id: number | null; name: string; phone: string; topic: string; note: string }[])[0];
  if (!l) return Response.json({ error: "none" }, { status: 404 });
  const lines = await goodsOf(l.topic);
  const total = lines.reduce((t, x) => t + x.price * x.qty, 0);
  const note = [`Зі звернення №${l.id}: ${l.topic.replace(/\s*·\s*https?:\/\/\S+/, "")}`, l.note].filter(Boolean).join("\n").slice(0, 600);
  const r = (await q`insert into orders (customer_id, name, phone, delivery, city, pay, note, lines, total)
    values (${l.customer_id}, ${l.name || "Покупець"}, ${l.phone}, '', '', '', ${note}, ${JSON.stringify(lines)}, ${total}) returning id`) as { id: number }[];
  const oid = r[0].id;
  await logOrder(oid, actorName(s), "created", `Створено зі звернення №${l.id}`, s.id);
  await q`update leads set status = 'done', handled_by = ${s.id}, note = ${[l.note, `→ замовлення №${oid}`].filter(Boolean).join(" · ").slice(0, 1000)} where id = ${id}`;
  return Response.json({ ok: true, order: oid, goods: lines.length });
}
