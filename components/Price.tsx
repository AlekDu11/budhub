"use client";
import Link from "next/link";
import { fmt, withDiscount } from "@/lib/data";
import { useAuth } from "./auth";

export function Lock({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

/** Guests see the regular price plus a hint; signed-in clients see their price −10% with the old one struck through. */
export function Price({ value, unit, size = "md", from = false, plain = false, hint = true }: { value: number; unit: string; size?: "sm" | "md" | "lg"; from?: boolean; plain?: boolean; hint?: boolean }) {
  const { user } = useAuth();
  const cls = size === "lg" ? "text-[34px]" : size === "sm" ? "text-[16px]" : "text-[22px]";
  const pre = from ? "від " : "";
  if (!user) {
    const h = <span className="whitespace-nowrap rounded-full bg-leaf-soft px-2 py-0.5 text-[12px] font-semibold text-leaf">−10% після реєстрації</span>;
    return (
      <span className="inline-flex flex-col items-start gap-1">
        <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
          <span className={`tnum whitespace-nowrap font-display font-semibold tracking-[-0.02em] ${cls}`}>{pre}{fmt(value)}</span>
          <span className="whitespace-nowrap text-[13px] text-graphite">грн/{unit}</span>
        </span>
        {hint && (plain ? h : <Link href="/register">{h}</Link>)}
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-start gap-0.5">
      <span className="tnum text-[13px] text-graphite line-through">{pre}{fmt(value)} грн</span>
      <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
        <span className={`tnum whitespace-nowrap font-display font-semibold tracking-[-0.02em] text-leaf ${cls}`}>{pre}{fmt(withDiscount(value))}</span>
        <span className="whitespace-nowrap text-[13px] text-graphite">грн/{unit}</span>
      </span>
    </span>
  );
}
