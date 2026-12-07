import type { CartLine } from "@/components/auth";

/** Order flow: what happens after the client presses "Підтвердити замовлення". */
export const STEPS = [
  { t: "Замовлення прийнято", d: "Заявка потрапила в CRM, менеджеру прийшло сповіщення в Telegram." },
  { t: "Підтверджено менеджером", d: "Менеджер перевірив наявність у постачальника і зафіксував ціну." },
  { t: "Рахунок виставлено", d: "Рахунок з ПДВ або без — у кабінеті і в Telegram. Можна оплатити онлайн." },
  { t: "Оплачено", d: "Оплату отримано, товар замовлено зі складу." },
  { t: "Відправлено", d: "Створено ТТН Нової Пошти, номер — у кабінеті і в Telegram." },
  { t: "Отримано", d: "Видаткова накладна і гарантійний талон — у розділі «Документи»." },
];
export type Order = { id: number; at: number; lines: CartLine[]; total: number; name: string; phone: string; delivery: string; city: string; pay: string; note: string };
const KEY = "budhub_orders";
export const readOrders = (): Order[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const saveOrder = (o: Order) => { try { localStorage.setItem(KEY, JSON.stringify([o, ...readOrders()].slice(0, 30))); } catch {} };
/** Demo: the status moves one step every 2 minutes so the flow can be shown live. In production it is set by the manager in CRM. */
export const stepOf = (o: Order, now = Date.now()) => Math.min(STEPS.length - 1, Math.floor((now - o.at) / 120000));
export const ttnOf = (o: Order) => `2045 ${String(o.id).slice(0, 4)} ${String(o.at).slice(-4)} ${String(o.id).slice(-3)}`;
