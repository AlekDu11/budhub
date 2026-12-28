"use client";
import { useEffect, useState } from "react";

/** Products picked for comparison («section:code»), kept in this browser; at most 4. */
const KEY = "diya_compare";
const MAX = 4;
const read = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, MAX) : []; } catch { return []; } };
const write = (v: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } window.dispatchEvent(new Event(KEY)); };

export function useCompare() {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => { const up = () => setList(read()); up(); window.addEventListener(KEY, up); window.addEventListener("storage", up); return () => { window.removeEventListener(KEY, up); window.removeEventListener("storage", up); }; }, []);
  return {
    list,
    has: (k: string) => list.includes(k),
    /** Adds or removes one product; the oldest drops out when a fifth is added. */
    toggle: (k: string) => { const cur = read(); write(cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k].slice(-MAX)); },
    clear: () => write([]),
  };
}
