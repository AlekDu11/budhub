"use client";
import { openCallback } from "@/lib/leadStore";

export function CallButton({ children, className, topic = "" }: { children: React.ReactNode; className?: string; topic?: string }) {
  return <button type="button" onClick={() => openCallback(topic)} className={className}>{children}</button>;
}
