"use client";
import Link from "next/link";
import { fmt, mask } from "@/lib/data";
import { useAuth } from "./auth";

export function Lock({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

/** Shows "від 39 •••" for guests and the exact figure for signed-in clients. */
export function Price({ value, unit, size = "md", from = false, plain = false }: { value: number; unit: string; size?: "sm" | "md" | "lg"; from?: boolean; plain?: boolean }) {
  const { user } = useAuth();
  const cls = size === "lg" ? "text-[34px]" : size === "sm" ? "text-[16px]" : "text-[22px]";
  if (!user) {
    const inner = (
      <>
        <span className={`tnum whitespace-nowrap font-display font-semibold tracking-[-0.02em] ${cls}`}>від {mask(value)}</span>
        <span className="whitespace-nowrap text-[13px] text-graphite">грн/{unit} <Lock className="inline h-3.5 w-3.5 align-[-2px] text-temper" /></span>
      </>
    );
    const c = "group inline-flex flex-wrap items-baseline gap-x-1.5";
    return plain ? <span className={c}>{inner}</span> : <Link href="/register" className={c} title="Зареєструйтесь, щоб бачити точну ціну">{inner}</Link>;
  }
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
      <span className={`tnum whitespace-nowrap font-display font-semibold tracking-[-0.02em] ${cls}`}>{from ? "від " : ""}{fmt(value)}</span>
      <span className="text-[13px] text-graphite">грн/{unit}</span>
    </span>
  );
}
