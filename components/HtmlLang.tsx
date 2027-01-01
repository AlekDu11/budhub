"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isRuPath } from "@/lib/lang";

/** <html lang> follows the page language when the visitor moves between /ru and Ukrainian pages. */
export function HtmlLang() {
  const p = usePathname();
  useEffect(() => { document.documentElement.lang = isRuPath(p) ? "ru" : "uk"; }, [p]);
  return null;
}
