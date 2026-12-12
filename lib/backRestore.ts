"use client";
import { useEffect, useRef } from "react";

/**
 * Coming back from a product page with the browser «Back» button should land where the visitor was:
 * same filters, same «show more» depth, same scroll position. A fresh visit (a link, the menu) starts clean.
 */
let popAt = 0;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { popAt = Date.now(); });
const cameBack = () => Date.now() - popAt < 3000;

/** Saved list state, only when the visitor came back with «Back». */
export function loadState<T>(key: string): T | null {
  if (typeof window === "undefined" || !cameBack()) return null;
  try { return JSON.parse(sessionStorage.getItem(`st:${key}`) || "null") as T | null; } catch { return null; }
}
export function saveState(key: string, v: unknown) {
  try { sessionStorage.setItem(`st:${key}`, JSON.stringify(v)); } catch {}
}

/** Remembers the scroll position of a list and puts it back after «Back», once the list has loaded (`ready`). */
export function useScrollRestore(key: string, ready: boolean) {
  const back = useRef(typeof window !== "undefined" && cameBack());
  const done = useRef(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const save = () => { clearTimeout(t); t = setTimeout(() => { try { sessionStorage.setItem(`y:${key}`, String(Math.round(window.scrollY))); } catch {} }, 150); };
    window.addEventListener("scroll", save, { passive: true });
    return () => { window.removeEventListener("scroll", save); clearTimeout(t); };
  }, [key]);
  useEffect(() => {
    if (!ready || done.current) return;
    done.current = true;
    if (!back.current) return;
    const y = Number(sessionStorage.getItem(`y:${key}`) || 0);
    // twice: once now, once after images and late rows have laid out
    if (y > 0) { requestAnimationFrame(() => window.scrollTo(0, y)); setTimeout(() => window.scrollTo(0, y), 250); }
  }, [ready, key]);
}
