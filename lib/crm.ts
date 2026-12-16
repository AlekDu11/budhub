"use client";
import { useCallback, useEffect, useState } from "react";

/** Order statuses as the team sees them in the CRM (same keys as the Telegram buttons). */
export const ORDER_STATUS: { k: string; t: string; tone: string; hint: string }[] = [
  { k: "new", t: "Нове", tone: "bg-[#fef3c7] text-[#92400e]", hint: "Ще ніхто не обробив" },
  { k: "confirmed", t: "Підтверджено", tone: "bg-[#dcfce7] text-[#15803d]", hint: "Наявність і ціну підтверджено" },
  { k: "work", t: "В роботі", tone: "bg-[#dbeafe] text-[#1d4ed8]", hint: "Збираємо замовлення" },
  { k: "shipped", t: "Відправлено", tone: "bg-[#e0e7ff] text-[#4338ca]", hint: "Посилка в дорозі" },
  { k: "done", t: "Виконано", tone: "bg-[#e5e7eb] text-[#374151]", hint: "Замовлення завершено" },
  { k: "cancelled", t: "Скасовано", tone: "bg-[#fde8e8] text-[#c81e1e]", hint: "Не буде виконано" },
];
// old statuses from before the optbudtorg-style CRM: «рахунок» shows as «Підтверджено», «оплачено» as «В роботі»
export const statusOf = (k: string) => ORDER_STATUS.find((s) => s.k === (k === "invoiced" ? "confirmed" : k === "paid" ? "work" : k)) ?? ORDER_STATUS[0];

export const LEAD_STATUS: { k: string; t: string; tone: string }[] = [
  { k: "new", t: "Нова", tone: "bg-warn-soft text-warn" },
  { k: "work", t: "В роботі", tone: "bg-temper-soft text-temper-deep" },
  { k: "done", t: "Оброблена", tone: "bg-leaf-soft text-leaf" },
];
export const leadOf = (k: string) => LEAD_STATUS.find((s) => s.k === k) ?? LEAD_STATUS[0];

/** Ukrainian plural: plural(5, "замовлення", "замовлення", "замовлень") → «5 замовлень». */
export function plural(n: number, one: string, few: string, many: string) {
  const a = Math.abs(n) % 100, b = a % 10;
  return `${n} ${a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many}`;
}

export const money = (n: unknown) => `${Number(n || 0).toLocaleString("uk-UA").replace(/ /g, " ")} грн`;

/** «щойно», «12 хв тому», «сьогодні о 14:05», «вчора о 09:10», «3 груд. о 18:20». */
export function when(t: unknown) {
  const d = new Date(Number(t));
  if (!Number(t)) return "";
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  const time = d.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
  if (min < 1) return "щойно";
  if (min < 60) return `${min} хв тому`;
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(new Date()) - day(d)) / 86400000);
  if (diff === 0) return `сьогодні о ${time}`;
  if (diff === 1) return `вчора о ${time}`;
  return `${d.toLocaleDateString("uk-UA", { day: "numeric", month: "short", ...(diff > 300 ? { year: "numeric" } : {}) })} о ${time}`;
}

export const telHref = (p: string) => `tel:${String(p).replace(/[^\d+]/g, "")}`;

/** Loads a CRM endpoint and refreshes it every `every` ms while the tab is visible, so new orders show up by themselves. */
/** Last answer per URL: a page opened again shows it at once and refreshes in the background. */
const apiCache = new Map<string, unknown>();

export function useApi<T>(url: string | null, every = 20000) {
  const [data, setData] = useState<T | null>(() => (url ? (apiCache.get(url) as T) ?? null : null));
  const [error, setError] = useState(false);
  useEffect(() => { setData(url ? (apiCache.get(url) as T) ?? null : null); }, [url]);
  const load = useCallback((tries = 2): Promise<void> => {
    if (!url) return Promise.resolve();
    return fetch(url, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => { apiCache.set(url, j); setData(j); setError(false); })
      // a cold server sometimes fails the first request: try again once before showing an error
      .catch((e) => (tries > 1 && e !== 401 && e !== 403 && e !== 404 ? new Promise<void>((ok) => setTimeout(ok, 800)).then(() => load(tries - 1)) : setError(true)));
  }, [url]);
  useEffect(() => {
    load();
    if (!every) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, every);
    return () => clearInterval(t);
  }, [load, every]);
  return { data, error, reload: useCallback(() => load(), [load]) };
}

export const send = (url: string, body: unknown, method = "PATCH") =>
  fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
