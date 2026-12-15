import type { CartLine } from "@/components/auth";

/** Order flow: what happens after the client presses "Підтвердити замовлення". */
export const STEPS = [
  { t: "Нове", d: "Замовлення потрапило до менеджера." },
  { t: "Підтверджено", d: "Менеджер перевірив наявність і зафіксував ціну. Рахунок — у кабінеті." },
  { t: "В роботі", d: "Збираємо замовлення на складі." },
  { t: "Відправлено", d: "Створено ТТН Нової Пошти, номер — у кабінеті і в Telegram." },
  { t: "Виконано", d: "Замовлення отримано. Видаткова накладна — у кабінеті." },
];
export type Order = { id: number; at: number; lines: CartLine[]; total: number; name: string; phone: string; delivery: string; city: string; pay: string; note: string; status?: string; ttn?: string };
const KEY = "budhub_orders";
export const readOrders = (): Order[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const saveOrder = (o: Order) => { try { localStorage.setItem(KEY, JSON.stringify([o, ...readOrders()].slice(0, 30))); } catch {} };
/** Order status set by the manager (in the database now, from CRM later) → step on the timeline. */
const STATUS: Record<string, number> = { new: 0, confirmed: 1, work: 2, invoiced: 2, paid: 2, shipped: 3, done: 4, cancelled: 0 };
export const stepOf = (o: Order, _now?: number) => STATUS[o.status ?? "new"] ?? 0;
export const ttnOf = (o: Order) => o.ttn ?? "";
