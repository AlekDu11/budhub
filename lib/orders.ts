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
export type Order = { id: number; at: number; lines: CartLine[]; total: number; name: string; phone: string; delivery: string; city: string; pay: string; note: string; status?: string; ttn?: string };
const KEY = "budhub_orders";
export const readOrders = (): Order[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const saveOrder = (o: Order) => { try { localStorage.setItem(KEY, JSON.stringify([o, ...readOrders()].slice(0, 30))); } catch {} };
/** Order status set by the manager (in the database now, from CRM later) → step on the timeline. */
const STATUS: Record<string, number> = { new: 0, confirmed: 1, invoiced: 2, paid: 3, shipped: 4, done: 5, cancelled: 0 };
export const stepOf = (o: Order, _now?: number) => STATUS[o.status ?? "new"] ?? 0;
export const ttnOf = (o: Order) => o.ttn ?? "";
