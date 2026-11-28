export type SiteLead = { id: number; name: string; phone: string; kind: string; note: string; at: number };
const KEY = "budhub_site_leads";

export function saveLead(l: Omit<SiteLead, "id" | "at">) {
  try {
    const xs: SiteLead[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    xs.unshift({ ...l, id: Date.now(), at: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(xs.slice(0, 50)));
  } catch {}
}

export function readLeads(): SiteLead[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}

export const openCallback = (topic = "") => window.dispatchEvent(new CustomEvent("budhub:callback", { detail: topic }));
