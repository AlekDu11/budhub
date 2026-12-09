"use client";
import { useEffect, useRef, useState } from "react";

/** Official Telegram login button. After the user confirms in Telegram, the browser goes to /api/auth/telegram. */
export function TelegramLogin({ onNoBot }: { onNoBot?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [bot, setBot] = useState<string | null>(null);
  useEffect(() => { fetch("/api/auth/config").then((r) => r.json()).then((j) => setBot(j.bot || "")).catch(() => setBot("")); }, []);
  useEffect(() => {
    if (bot === "") onNoBot?.();
    if (!bot || !box.current) return;
    box.current.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.async = true;
    s.setAttribute("data-telegram-login", bot);
    s.setAttribute("data-size", "large");
    s.setAttribute("data-radius", "12");
    s.setAttribute("data-auth-url", "/api/auth/telegram");
    s.setAttribute("data-request-access", "write");
    box.current.appendChild(s);
  }, [bot, onNoBot]);
  if (bot === null) return <div className="h-12 animate-pulse rounded-xl bg-rule-soft" />;
  return <div ref={box} className="flex min-h-12 justify-center" />;
}
