import { db } from "@/lib/server/db";

export type Msg = { by: "client" | "manager"; who?: string; text: string; at: number };

/**
 * A Telegram question becomes a lead in the CRM. Messages from the same person while their
 * lead is still open are added to that lead's conversation instead of making a new one.
 */
export async function tgLead(o: { tgId: number; tgUser?: string; name: string; phone?: string; customerId?: number | null; topic: string; text?: string; source: string }) {
  const q = await db();
  const msg: Msg[] = o.text ? [{ by: "client", text: o.text.slice(0, 1500), at: Date.now() }] : [];
  const open = ((await q`select id from leads where tg_id = ${o.tgId} and status <> 'done' and created_at > now() - interval '3 days' order by id desc limit 1`) as { id: number }[])[0];
  if (open) {
    await q`update leads set thread = thread || ${JSON.stringify(msg)}::jsonb, status = 'new',
      topic = case when ${o.source} = 'tg_ask' then ${o.topic} else topic end where id = ${open.id}`;
    return open.id;
  }
  const r = (await q`insert into leads (customer_id, name, phone, topic, tg_id, tg_user, source, thread)
    values (${o.customerId ?? null}, ${o.name}, ${o.phone ?? ""}, ${o.topic}, ${o.tgId}, ${o.tgUser ?? null}, ${o.source}, ${JSON.stringify(msg)}::jsonb) returning id`) as { id: number }[];
  return r[0].id;
}

/** Adds a manager's reply (sent from the CRM or the Telegram group) to the open lead of that chat. */
export async function logReply(tgId: number, who: string, text: string) {
  const q = await db();
  const m: Msg[] = [{ by: "manager", who, text: text.slice(0, 1500), at: Date.now() }];
  await q`update leads set thread = thread || ${JSON.stringify(m)}::jsonb, status = case when status = 'new' then 'work' else status end
    where id = (select id from leads where tg_id = ${tgId} order by id desc limit 1)`;
}
